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
  res.status(200).json({ ok: true, service: 'flag-quiz-bee-4d-api', catalogSize: flagCatalog.length, rooms: rooms.size });
});

// ==========================================
// 1. LIVE FLAG CATALOG FROM FLAGCDN.COM API
//    Loads all ~250 world countries + SVG/PNG CDN URLs with fallback list
// ==========================================
let flagCatalog = [];

// Comprehensive fallback dataset in case outbound API fetch is temporarily offline
const FALLBACK_COUNTRIES = [
  { code: 'af', name: 'Afghanistan' }, { code: 'al', name: 'Albania' }, { code: 'dz', name: 'Algeria' },
  { code: 'ad', name: 'Andorra' }, { code: 'ao', name: 'Angola' }, { code: 'ar', name: 'Argentina' },
  { code: 'am', name: 'Armenia' }, { code: 'au', name: 'Australia' }, { code: 'at', name: 'Austria' },
  { code: 'az', name: 'Azerbaijan' }, { code: 'bs', name: 'Bahamas' }, { code: 'bh', name: 'Bahrain' },
  { code: 'bd', name: 'Bangladesh' }, { code: 'bb', name: 'Barbados' }, { code: 'by', name: 'Belarus' },
  { code: 'be', name: 'Belgium' }, { code: 'bz', name: 'Belize' }, { code: 'bj', name: 'Benin' },
  { code: 'bt', name: 'Bhutan' }, { code: 'bo', name: 'Bolivia' }, { code: 'ba', name: 'Bosnia and Herzegovina' },
  { code: 'bw', name: 'Botswana' }, { code: 'br', name: 'Brazil' }, { code: 'bn', name: 'Brunei' },
  { code: 'bg', name: 'Bulgaria' }, { code: 'bf', name: 'Burkina Faso' }, { code: 'bi', name: 'Burundi' },
  { code: 'kh', name: 'Cambodia' }, { code: 'cm', name: 'Cameroon' }, { code: 'ca', name: 'Canada' },
  { code: 'cv', name: 'Cape Verde' }, { code: 'cf', name: 'Central African Republic' }, { code: 'td', name: 'Chad' },
  { code: 'cl', name: 'Chile' }, { code: 'cn', name: 'China' }, { code: 'co', name: 'Colombia' },
  { code: 'km', name: 'Comoros' }, { code: 'cr', name: 'Costa Rica' }, { code: 'hr', name: 'Croatia' },
  { code: 'cu', name: 'Cuba' }, { code: 'cy', name: 'Cyprus' }, { code: 'cz', name: 'Czech Republic' },
  { code: 'dk', name: 'Denmark' }, { code: 'dj', name: 'Djibouti' }, { code: 'dm', name: 'Dominica' },
  { code: 'do', name: 'Dominican Republic' }, { code: 'ec', name: 'Ecuador' }, { code: 'eg', name: 'Egypt' },
  { code: 'sv', name: 'El Salvador' }, { code: 'gq', name: 'Equatorial Guinea' }, { code: 'er', name: 'Eritrea' },
  { code: 'ee', name: 'Estonia' }, { code: 'sz', name: 'Eswatini' }, { code: 'et', name: 'Ethiopia' },
  { code: 'fj', name: 'Fiji' }, { code: 'fi', name: 'Finland' }, { code: 'fr', name: 'France' },
  { code: 'ga', name: 'Gabon' }, { code: 'gm', name: 'Gambia' }, { code: 'ge', name: 'Georgia' },
  { code: 'de', name: 'Germany' }, { code: 'gh', name: 'Ghana' }, { code: 'gr', name: 'Greece' },
  { code: 'gd', name: 'Grenada' }, { code: 'gt', name: 'Guatemala' }, { code: 'gn', name: 'Guinea' },
  { code: 'gy', name: 'Guyana' }, { code: 'ht', name: 'Haiti' }, { code: 'hn', name: 'Honduras' },
  { code: 'hu', name: 'Hungary' }, { code: 'is', name: 'Iceland' }, { code: 'in', name: 'India' },
  { code: 'id', name: 'Indonesia' }, { code: 'ir', name: 'Iran' }, { code: 'iq', name: 'Iraq' },
  { code: 'ie', name: 'Ireland' }, { code: 'il', name: 'Israel' }, { code: 'it', name: 'Italy' },
  { code: 'jm', name: 'Jamaica' }, { code: 'jp', name: 'Japan' }, { code: 'jo', name: 'Jordan' },
  { code: 'kz', name: 'Kazakhstan' }, { code: 'ke', name: 'Kenya' }, { code: 'ki', name: 'Kiribati' },
  { code: 'kw', name: 'Kuwait' }, { code: 'kg', name: 'Kyrgyzstan' }, { code: 'la', name: 'Laos' },
  { code: 'lv', name: 'Latvia' }, { code: 'lb', name: 'Lebanon' }, { code: 'ls', name: 'Lesotho' },
  { code: 'lr', name: 'Liberia' }, { code: 'ly', name: 'Libya' }, { code: 'li', name: 'Liechtenstein' },
  { code: 'lt', name: 'Lithuania' }, { code: 'lu', name: 'Luxembourg' }, { code: 'mg', name: 'Madagascar' },
  { code: 'mw', name: 'Malawi' }, { code: 'my', name: 'Malaysia' }, { code: 'mv', name: 'Maldives' },
  { code: 'ml', name: 'Mali' }, { code: 'mt', name: 'Malta' }, { code: 'mh', name: 'Marshall Islands' },
  { code: 'mr', name: 'Mauritania' }, { code: 'mu', name: 'Mauritius' }, { code: 'mx', name: 'Mexico' },
  { code: 'fm', name: 'Micronesia' }, { code: 'md', name: 'Moldova' }, { code: 'mc', name: 'Monaco' },
  { code: 'mn', name: 'Mongolia' }, { code: 'me', name: 'Montenegro' }, { code: 'ma', name: 'Morocco' },
  { code: 'mz', name: 'Mozambique' }, { code: 'mm', name: 'Myanmar' }, { code: 'na', name: 'Namibia' },
  { code: 'nr', name: 'Nauru' }, { code: 'np', name: 'Nepal' }, { code: 'nl', name: 'Netherlands' },
  { code: 'nz', name: 'New Zealand' }, { code: 'ni', name: 'Nicaragua' }, { code: 'ne', name: 'Niger' },
  { code: 'ng', name: 'Nigeria' }, { code: 'kp', name: 'North Korea' }, { code: 'mk', name: 'North Macedonia' },
  { code: 'no', name: 'Norway' }, { code: 'om', name: 'Oman' }, { code: 'pk', name: 'Pakistan' },
  { code: 'pw', name: 'Palau' }, { code: 'pa', name: 'Panama' }, { code: 'pg', name: 'Papua New Guinea' },
  { code: 'py', name: 'Paraguay' }, { code: 'pe', name: 'Peru' }, { code: 'ph', name: 'Philippines' },
  { code: 'pl', name: 'Poland' }, { code: 'pt', name: 'Portugal' }, { code: 'qa', name: 'Qatar' },
  { code: 'ro', name: 'Romania' }, { code: 'ru', name: 'Russia' }, { code: 'rw', name: 'Rwanda' },
  { code: 'kn', name: 'Saint Kitts and Nevis' }, { code: 'lc', name: 'Saint Lucia' },
  { code: 'ws', name: 'Samoa' }, { code: 'sm', name: 'San Marino' }, { code: 'sa', name: 'Saudi Arabia' },
  { code: 'sn', name: 'Senegal' }, { code: 'rs', name: 'Serbia' }, { code: 'sc', name: 'Seychelles' },
  { code: 'sl', name: 'Sierra Leone' }, { code: 'sg', name: 'Singapore' }, { code: 'sk', name: 'Slovakia' },
  { code: 'si', name: 'Slovenia' }, { code: 'sb', name: 'Solomon Islands' }, { code: 'so', name: 'Somalia' },
  { code: 'za', name: 'South Africa' }, { code: 'kr', name: 'South Korea' }, { code: 'ss', name: 'South Sudan' },
  { code: 'es', name: 'Spain' }, { code: 'lk', name: 'Sri Lanka' }, { code: 'sd', name: 'Sudan' },
  { code: 'sr', name: 'Suriname' }, { code: 'se', name: 'Sweden' }, { code: 'ch', name: 'Switzerland' },
  { code: 'sy', name: 'Syria' }, { code: 'tw', name: 'Taiwan' }, { code: 'tj', name: 'Tajikistan' },
  { code: 'tz', name: 'Tanzania' }, { code: 'th', name: 'Thailand' }, { code: 'tl', name: 'Timor-Leste' },
  { code: 'tg', name: 'Togo' }, { code: 'to', name: 'Tonga' }, { code: 'tt', name: 'Trinidad and Tobago' },
  { code: 'tn', name: 'Tunisia' }, { code: 'tr', name: 'Turkey' }, { code: 'tm', name: 'Turkmenistan' },
  { code: 'tv', name: 'Tuvalu' }, { code: 'ug', name: 'Uganda' }, { code: 'ua', name: 'Ukraine' },
  { code: 'ae', name: 'United Arab Emirates' }, { code: 'gb', name: 'United Kingdom' },
  { code: 'us', name: 'United States' }, { code: 'uy', name: 'Uruguay' }, { code: 'uz', name: 'Uzbekistan' },
  { code: 'vu', name: 'Vanuatu' }, { code: 'va', name: 'Vatican City' }, { code: 've', name: 'Venezuela' },
  { code: 'vn', name: 'Vietnam' }, { code: 'ye', name: 'Yemen' }, { code: 'zm', name: 'Zambia' },
  { code: 'zw', name: 'Zimbabwe' }
];

function buildFlagEntry(code, name) {
  const cleanCode = code.toLowerCase();
  return {
    code: cleanCode,
    name,
    // High-res FlagCDN SVG & PNG endpoints
    svgUrl: `https://flagcdn.com/${cleanCode}.svg`,
    pngUrl: `https://flagcdn.com/w640/${cleanCode}.png`
  };
}

async function loadFlagCatalogFromApi() {
  try {
    const res = await fetch('https://flagcdn.com/en/codes.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const list = [];
    for (const [code, name] of Object.entries(data)) {
      // Exclude US state codes (us-*) and non-sovereign territories if desired, keeping all 2-letter sovereign ISO codes
      if (/^[a-z]{2}$/i.test(code) && name) {
        list.push(buildFlagEntry(code, name));
      }
    }
    if (list.length >= 150) {
      flagCatalog = list;
      console.log(`[FlagCDN API] Loaded ${flagCatalog.length} official world flags!`);
      return;
    }
  } catch (err) {
    console.warn('[FlagCDN API] Using built-in 195-country FlagCDN catalog fallback:', err.message);
  }
  flagCatalog = FALLBACK_COUNTRIES.map(c => buildFlagEntry(c.code, c.name));
}

loadFlagCatalogFromApi();

// ==========================================
// 2. NON-REPEATING QUESTION DECK GENERATOR
//    Tracks room.usedFlagCodes across consecutive matches so every new game serves brand-new flags!
// ==========================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function drawNewMatchQuestions(room) {
  if (flagCatalog.length === 0) {
    flagCatalog = FALLBACK_COUNTRIES.map(c => buildFlagEntry(c.code, c.name));
  }

  // Filter out flags already played in previous games inside this room
  let unused = flagCatalog.filter(f => !room.usedFlagCodes.has(f.code));

  // Only reset history once the room has cycled through almost all ~250 world flags!
  if (unused.length < 20) {
    room.usedFlagCodes.clear();
    unused = [...flagCatalog];
  }

  const picked = shuffleArray(unused).slice(0, 20);
  picked.forEach(f => room.usedFlagCodes.add(f.code));

  // Level 1: 10 questions with 4 unique multiple-choice options each
  room.l1Questions = picked.slice(0, 10).map(target => {
    const distractors = shuffleArray(flagCatalog.filter(f => f.code !== target.code))
      .slice(0, 3)
      .map(d => d.name);
    const choices = shuffleArray([target.name, ...distractors]);
    return {
      ...target,
      choices
    };
  });

  // Level 2: 10 completely different questions (no choices—player types exact country name)
  room.l2Questions = picked.slice(10, 20).map(target => ({
    ...target,
    choices: []
  }));
}

// ==========================================
// 3. STATISTICAL SCORING & MULTIPLAYER ROOMS
// ==========================================
const rooms = new Map();

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 5; i++) c += chars[Math.floor(Math.random() * chars.length)];
  return rooms.has(c) ? generateCode() : c;
}

function normalizeCountryAnswer(str) {
  return (str || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // accept unaccented typing e.g. Cote d'Ivoire / Sao Tome
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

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
      meanTime: Math.round(meanTime * 100) / 100
    };
  });

  playersArr.sort((a, b) => (b.total - a.total) || (a.meanTime - b.meanTime));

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

  const currentQ = room.state === 'playing'
    ? (room.level === 1 ? room.l1Questions[room.questionIdx] : room.l2Questions[room.questionIdx])
    : null;

  return {
    code: room.code,
    hostId: room.hostId,
    state: room.state,
    level: room.level,
    questionIdx: room.questionIdx,
    duration: room.level === 1 ? 8.0 : 12.0,
    usedFlagsCount: room.usedFlagCodes.size,
    totalCatalogCount: flagCatalog.length,
    currentFlag: currentQ ? {
      svgUrl: currentQ.svgUrl,
      pngUrl: currentQ.pngUrl,
      choices: room.level === 1 ? currentQ.choices : []
    } : null,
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

  const currentQ = room.level === 1 ? room.l1Questions[room.questionIdx] : room.l2Questions[room.questionIdx];
  const correctCountry = currentQ ? currentQ.name : '';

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

  for (const p of room.players.values()) {
    if (!p.isBot) continue;
    const delayMs = (1.4 + Math.random() * (duration - 2.4)) * 1000;
    setTimeout(() => {
      if (!rooms.has(room.code) || room.state !== 'playing' || p.answeredCurrent) return;
      const elapsed = (Date.now() - room.questionStartTime) / 1000;
      const isCorrect = Math.random() < (room.level === 1 ? 0.78 : 0.62);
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
      usedFlagCodes: new Set(),
      l1Questions: [],
      l2Questions: [],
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
    // Draw 20 brand-new flags not seen in previous matches!
    drawNewMatchQuestions(room);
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
    const currentQ = room.level === 1 ? room.l1Questions[room.questionIdx] : room.l2Questions[room.questionIdx];
    const correctCountry = currentQ.name;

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
  console.log(`Flag Quiz Bee 4D API-Powered Render Server listening on 0.0.0.0:${PORT}`);
});
