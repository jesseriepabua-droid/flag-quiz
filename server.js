const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  transports: ['websocket', 'polling'],
  pingInterval: 10000,
  pingTimeout: 20000
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
  res.status(200).json({ ok: true, service: 'flag-quiz-bee-4d', rooms: rooms.size });
});

const rooms = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 5; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return rooms.has(c) ? generateCode() : c;
}

function shuffleIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeCountryAnswer(str) {
  return (str || '').trim().replace(/\s+/g, ' ').toLowerCase();
}

// Statistical Speed Scoring (1-5 Points based on remaining time ratio)
function computeSpeedPoints(elapsedSec, isCorrect, durationSec) {
  if (!isCorrect || elapsedSec > durationSec) return 0;
  const remaining = Math.max(0, durationSec - elapsedSec);
  const ratio = remaining / durationSec;
  const rawScore = 1 + 4 * ratio;
  return Math.max(1, Math.min(5, Math.ceil(rawScore - 1e-6)));
}

function normalCDF(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  if (z > 0) prob = 1 - prob;
  return prob;
}

// Country answer keys matching LEVEL_1_FLAGS and LEVEL_2_FLAGS indices
const LEVEL_1_COUNTRIES = [
  'Japan', 'France', 'Germany', 'Sweden', 'Switzerland',
  'Brazil', 'Thailand', 'Greece', 'Jamaica', 'Canada'
];

const LEVEL_2_COUNTRIES = [
  'Dominican Republic', 'United Kingdom', 'South Africa', 'United Arab Emirates', 'Costa Rica',
  'New Zealand', 'Trinidad and Tobago', 'South Korea', 'Czech Republic', 'United States'
];

function serializeRoom(room) {
  const playersArr = Array.from(room.players.values()).map(p => {
    const l1Total = p.l1Points.reduce((a, b) => a + b, 0);
    const l2Total = p.l2Points.reduce((a, b) => a + b, 0);
    const validTimes = [...p.l1Times, ...p.l2Times].filter(t => t !== null);
    const meanTime = validTimes.length > 0
      ? validTimes.reduce((a, b) => a + b, 0) / validTimes.length
      : 8.0;
    return {
      id: p.id,
      name: p.name,
      isBot: p.isBot,
      l1Total,
      l2Total,
      total: l1Total + l2Total,
      answeredCurrent: p.answeredCurrent,
      lastEarned: p.lastEarned,
      lastCorrect: p.lastCorrect,
      meanTime: Math.round(meanTime * 100) / 100,
      l1Points: p.l1Points,
      l2Points: p.l2Points
    };
  });

  // Sort by Total Points descending (tie-breaker: faster mean response time)
  playersArr.sort((a, b) => (b.total - a.total) || (a.meanTime - b.meanTime));

  // Population Mean & Standard Deviation across all room contestants for Z-Score & Percentile
  const n = playersArr.length || 1;
  const popMean = playersArr.reduce((s, c) => s + c.total, 0) / n;
  const popStd = Math.sqrt(
    playersArr.reduce((s, c) => s + Math.pow(c.total - popMean, 2), 0) / n
  ) || 1;

  const rankedPlayers = playersArr.map((p, idx) => {
    const z = playersArr.length > 1 ? (p.total - popMean) / popStd : 0;
    const pct = Math.min(99, Math.max(1, Math.round(normalCDF(z) * 100)));
    return {
      ...p,
      rank: idx + 1,
      zScore: (z >= 0 ? '+' : '') + z.toFixed(2),
      percentile: pct
    };
  });

  return {
    code: room.code,
    hostId: room.hostId,
    state: room.state, // 'lobby' | 'playing' | 'intermission' | 'finished'
    level: room.level,
    questionIdx: room.questionIdx,
    questionFlagIndex: room.level === 1
      ? room.l1Order[room.questionIdx]
      : room.l2Order[room.questionIdx],
    duration: room.level === 1 ? 8.0 : 12.0,
    questionStartTime: room.questionStartTime,
    players: rankedPlayers,
    popMean: Math.round(popMean * 100) / 100,
    popStd: Math.round(popStd * 100) / 100
  };
}

function advanceQuestionOrStage(room) {
  if (room.roundTimer) {
    clearTimeout(room.roundTimer);
    room.roundTimer = null;
  }

  // Reveal answer briefly for 1.8s before advancing
  const flagIdx = room.level === 1 ? room.l1Order[room.questionIdx] : room.l2Order[room.questionIdx];
  const correctCountry = room.level === 1 ? LEVEL_1_COUNTRIES[flagIdx] : LEVEL_2_COUNTRIES[flagIdx];
  io.to(room.code).emit('roundReveal', {
    correctCountry,
    room: serializeRoom(room)
  });

  setTimeout(() => {
    if (!rooms.has(room.code)) return;
    room.questionIdx += 1;

    if (room.questionIdx < 10) {
      startQuestionRound(room);
    } else if (room.level === 1) {
      room.state = 'intermission';
      io.to(room.code).emit('level1Complete', serializeRoom(room));
    } else {
      room.state = 'finished';
      io.to(room.code).emit('matchFinished', serializeRoom(room));
    }
  }, 2000);
}

function startQuestionRound(room) {
  room.state = 'playing';
  room.questionStartTime = Date.now();
  const duration = room.level === 1 ? 8.0 : 12.0;

  for (const p of room.players.values()) {
    p.answeredCurrent = false;
    p.lastEarned = 0;
    p.lastCorrect = false;
  }

  io.to(room.code).emit('newQuestion', serializeRoom(room));

  // Schedule AI bots if host added any
  for (const p of room.players.values()) {
    if (!p.isBot) continue;
    const delayMs = (1.3 + Math.random() * (duration - 2.2)) * 1000;
    setTimeout(() => {
      if (!rooms.has(room.code) || room.state !== 'playing' || p.answeredCurrent) return;
      const elapsed = (Date.now() - room.questionStartTime) / 1000;
      const isCorrect = Math.random() < (room.level === 1 ? 0.82 : 0.68);
      const pts = computeSpeedPoints(elapsed, isCorrect, duration);
      p.answeredCurrent = true;
      p.lastEarned = pts;
      p.lastCorrect = isCorrect;
      if (room.level === 1) {
        p.l1Points.push(pts);
        p.l1Times.push(isCorrect ? elapsed : null);
      } else {
        p.l2Points.push(pts);
        p.l2Times.push(isCorrect ? elapsed : null);
      }
      io.to(room.code).emit('roomUpdated', serializeRoom(room));
      checkAllAnswered(room);
    }, delayMs);
  }

  // Hard timeout at end of 8s (Level 1) or 12s (Level 2)
  room.roundTimer = setTimeout(() => {
    if (!rooms.has(room.code) || room.state !== 'playing') return;
    for (const p of room.players.values()) {
      if (!p.answeredCurrent) {
        p.answeredCurrent = true;
        p.lastEarned = 0;
        p.lastCorrect = false;
        if (room.level === 1) {
          p.l1Points.push(0);
          p.l1Times.push(null);
        } else {
          p.l2Points.push(0);
          p.l2Times.push(null);
        }
      }
    }
    advanceQuestionOrStage(room);
  }, duration * 1000 + 150);
}

function checkAllAnswered(room) {
  if (room.state !== 'playing') return;
  const allDone = Array.from(room.players.values()).every(p => p.answeredCurrent);
  if (allDone) {
    advanceQuestionOrStage(room);
  }
}

io.on('connection', (socket) => {
  let currentCode = null;

  socket.on('createRoom', ({ name }, cb) => {
    const code = generateCode();
    const room = {
      code,
      hostId: socket.id,
      state: 'lobby',
      level: 1,
      questionIdx: 0,
      l1Order: shuffleIndices(LEVEL_1_COUNTRIES.length),
      l2Order: shuffleIndices(LEVEL_2_COUNTRIES.length),
      questionStartTime: 0,
      roundTimer: null,
      players: new Map()
    };

    room.players.set(socket.id, {
      id: socket.id,
      name: (name || 'HostGeo').slice(0, 16),
      isBot: false,
      l1Points: [],
      l1Times: [],
      l2Points: [],
      l2Times: [],
      answeredCurrent: false,
      lastEarned: 0,
      lastCorrect: false
    });

    rooms.set(code, room);
    socket.join(code);
    currentCode = code;
    cb({ ok: true, room: serializeRoom(room) });
  });

  socket.on('joinRoom', ({ code, name }, cb) => {
    const clean = (code || '').trim().toUpperCase();
    const room = rooms.get(clean);
    if (!room) return cb({ ok: false, error: `Room code "${clean}" not found.` });
    if (room.state !== 'lobby') return cb({ ok: false, error: 'Quiz match already in progress!' });
    if (room.players.size >= 16) return cb({ ok: false, error: 'Room is full (Max 16 players).' });

    room.players.set(socket.id, {
      id: socket.id,
      name: (name || `Player_${room.players.size + 1}`).slice(0, 16),
      isBot: false,
      l1Points: [],
      l1Times: [],
      l2Points: [],
      l2Times: [],
      answeredCurrent: false,
      lastEarned: 0,
      lastCorrect: false
    });

    socket.join(clean);
    currentCode = clean;
    io.to(clean).emit('roomUpdated', serializeRoom(room));
    cb({ ok: true, room: serializeRoom(room) });
  });

  socket.on('addBot', () => {
    const room = rooms.get(currentCode);
    if (!room || room.hostId !== socket.id || room.state !== 'lobby') return;
    if (room.players.size >= 16) return;
    const botNames = ['Athena_Atlas', 'MarcoPolo_99', 'Vexillologist', 'TerraNova', 'CartographerX', 'GlobeTrotter'];
    const botId = 'bot_' + Math.random().toString(36).slice(2, 7);
    room.players.set(botId, {
      id: botId,
      name: botNames[room.players.size % botNames.length] + ' (AI)',
      isBot: true,
      l1Points: [],
      l1Times: [],
      l2Points: [],
      l2Times: [],
      answeredCurrent: false,
      lastEarned: 0,
      lastCorrect: false
    });
    io.to(room.code).emit('roomUpdated', serializeRoom(room));
  });

  socket.on('startMatch', () => {
    const room = rooms.get(currentCode);
    if (!room || room.hostId !== socket.id) return;
    room.level = 1;
    room.questionIdx = 0;
    room.l1Order = shuffleIndices(LEVEL_1_COUNTRIES.length);
    room.l2Order = shuffleIndices(LEVEL_2_COUNTRIES.length);
    for (const p of room.players.values()) {
      p.l1Points = []; p.l1Times = [];
      p.l2Points = []; p.l2Times = [];
    }
    startQuestionRound(room);
  });

  socket.on('startLevel2', () => {
    const room = rooms.get(currentCode);
    if (!room || room.hostId !== socket.id || room.state !== 'intermission') return;
    room.level = 2;
    room.questionIdx = 0;
    startQuestionRound(room);
  });

  socket.on('returnToLobby', () => {
    const room = rooms.get(currentCode);
    if (!room || room.hostId !== socket.id) return;
    if (room.roundTimer) clearTimeout(room.roundTimer);
    room.state = 'lobby';
    room.level = 1;
    room.questionIdx = 0;
    for (const p of room.players.values()) {
      p.l1Points = []; p.l1Times = [];
      p.l2Points = []; p.l2Times = [];
    }
    io.to(room.code).emit('roomUpdated', serializeRoom(room));
  });

  socket.on('submitAnswer', ({ answer }, cb) => {
    const room = rooms.get(currentCode);
    if (!room || room.state !== 'playing') return;
    const p = room.players.get(socket.id);
    if (!p || p.answeredCurrent) return;

    const duration = room.level === 1 ? 8.0 : 12.0;
    const elapsed = Math.min(duration, (Date.now() - room.questionStartTime) / 1000);
    const flagIdx = room.level === 1 ? room.l1Order[room.questionIdx] : room.l2Order[room.questionIdx];
    const correctCountry = room.level === 1 ? LEVEL_1_COUNTRIES[flagIdx] : LEVEL_2_COUNTRIES[flagIdx];

    const isCorrect = room.level === 1
      ? answer === correctCountry
      : normalizeCountryAnswer(answer) === normalizeCountryAnswer(correctCountry);

    const pts = computeSpeedPoints(elapsed, isCorrect, duration);
    p.answeredCurrent = true;
    p.lastEarned = pts;
    p.lastCorrect = isCorrect;

    if (room.level === 1) {
      p.l1Points.push(pts);
      p.l1Times.push(isCorrect ? elapsed : null);
    } else {
      p.l2Points.push(pts);
      p.l2Times.push(isCorrect ? elapsed : null);
    }

    if (cb) cb({ ok: true, isCorrect, earned: pts, elapsed: elapsed.toFixed(2), correctCountry });
    io.to(room.code).emit('roomUpdated', serializeRoom(room));
    checkAllAnswered(room);
  });

  socket.on('disconnect', () => {
    if (!currentCode) return;
    const room = rooms.get(currentCode);
    if (!room) return;
    room.players.delete(socket.id);
    const humans = Array.from(room.players.values()).filter(p => !p.isBot);
    if (humans.length === 0) {
      if (room.roundTimer) clearTimeout(room.roundTimer);
      rooms.delete(currentCode);
    } else {
      if (room.hostId === socket.id) room.hostId = humans[0].id;
      io.to(currentCode).emit('roomUpdated', serializeRoom(room));
    }
  });
});

const PORT = process.env.PORT || 10000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Flag Quiz Bee 4D Multiplayer Render Server listening on 0.0.0.0:${PORT}`);
});
