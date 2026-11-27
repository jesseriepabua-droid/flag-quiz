// FLAG QUIZ BEE 4D — High-Precision Procedural Flags, Statistical Scoring Engine & 4D Three.js Background

// ==========================================
// 1. 20 WORLD FLAGS WITH PROCEDURAL VECTOR RENDERERS
//    (10 for Level 1 Multiple Choice, 10 for Level 2 Exact Type-In including 2-3+ word countries)
// ==========================================
const LEVEL_1_FLAGS = [
  {
    country: 'Japan',
    choices: ['Japan', 'South Korea', 'Palau', 'Bangladesh'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#bc002d';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.3, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    country: 'France',
    choices: ['Netherlands', 'France', 'Italy', 'Belgium'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#002395'; ctx.fillRect(0, 0, w / 3, h);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(w / 3, 0, w / 3, h);
      ctx.fillStyle = '#ed2939'; ctx.fillRect((w / 3) * 2, 0, w / 3, h);
    }
  },
  {
    country: 'Germany',
    choices: ['Belgium', 'Germany', 'Austria', 'Hungary'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#000000'; ctx.fillRect(0, 0, w, h / 3);
      ctx.fillStyle = '#dd0000'; ctx.fillRect(0, h / 3, w, h / 3);
      ctx.fillStyle = '#ffce00'; ctx.fillRect(0, (h / 3) * 2, w, h / 3);
    }
  },
  {
    country: 'Sweden',
    choices: ['Finland', 'Norway', 'Sweden', 'Denmark'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#006aa7'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fecc02';
      ctx.fillRect(w * 0.31, 0, w * 0.12, h);
      ctx.fillRect(0, h * 0.4, w, h * 0.2);
    }
  },
  {
    country: 'Switzerland',
    choices: ['Denmark', 'Switzerland', 'Austria', 'Georgia'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#d52b1e'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.44, h * 0.2, w * 0.12, h * 0.6);
      ctx.fillRect(w * 0.31, h * 0.4, w * 0.38, h * 0.2);
    }
  },
  {
    country: 'Brazil',
    choices: ['Colombia', 'Brazil', 'Argentina', 'Bolivia'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#009c3b'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffdf00';
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.12); ctx.lineTo(w * 0.88, h / 2);
      ctx.lineTo(w / 2, h * 0.88); ctx.lineTo(w * 0.12, h / 2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#002776';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.22, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    country: 'Thailand',
    choices: ['Costa Rica', 'Thailand', 'North Korea', 'Laos'],
    draw(ctx, w, h) {
      const stripes = ['#a51931', '#f4f5f8', '#2d2a4a', '#2d2a4a', '#f4f5f8', '#a51931'];
      stripes.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, (h / 6) * i, w, h / 6 + 1);
      });
    }
  },
  {
    country: 'Greece',
    choices: ['Uruguay', 'Greece', 'Israel', 'Argentina'],
    draw(ctx, w, h) {
      for (let i = 0; i < 9; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#0d5eaf' : '#ffffff';
        ctx.fillRect(0, (h / 9) * i, w, h / 9 + 1);
      }
      const cw = w * 0.38, ch = (h / 9) * 5;
      ctx.fillStyle = '#0d5eaf'; ctx.fillRect(0, 0, cw, ch);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(cw * 0.4, 0, cw * 0.2, ch);
      ctx.fillRect(0, ch * 0.4, cw, ch * 0.2);
    }
  },
  {
    country: 'Jamaica',
    choices: ['Jamaica', 'Tanzania', 'South Africa', 'Bahamas'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#009b3a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.42, h / 2); ctx.lineTo(0, h); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(w * 0.58, h / 2); ctx.lineTo(w, h); ctx.fill();
      ctx.strokeStyle = '#fed100'; ctx.lineWidth = h * 0.13;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.moveTo(w, 0); ctx.lineTo(0, h); ctx.stroke();
    }
  },
  {
    country: 'Canada',
    choices: ['Peru', 'Canada', 'Austria', 'Poland'],
    draw(ctx, w, h) {
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(0, 0, w * 0.25, h);
      ctx.fillRect(w * 0.75, 0, w * 0.25, h);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.25, 0, w * 0.5, h);
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.2);
      ctx.lineTo(w * 0.62, h * 0.55);
      ctx.lineTo(w * 0.53, h * 0.55);
      ctx.lineTo(w * 0.53, h * 0.8);
      ctx.lineTo(w * 0.47, h * 0.8);
      ctx.lineTo(w * 0.47, h * 0.55);
      ctx.lineTo(w * 0.38, h * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  }
];

const LEVEL_2_FLAGS = [
  {
    country: 'Dominican Republic',
    draw(ctx, w, h) {
      ctx.fillStyle = '#002d62'; ctx.fillRect(0, 0, w / 2, h / 2);
      ctx.fillStyle = '#ce1126'; ctx.fillRect(w / 2, 0, w / 2, h / 2);
      ctx.fillStyle = '#ce1126'; ctx.fillRect(0, h / 2, w / 2, h / 2);
      ctx.fillStyle = '#002d62'; ctx.fillRect(w / 2, h / 2, w / 2, h / 2);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.43, 0, w * 0.14, h);
      ctx.fillRect(0, h * 0.4, w, h * 0.2);
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, h * 0.08, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    country: 'United Kingdom',
    draw(ctx, w, h) {
      ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.18;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.moveTo(w, 0); ctx.lineTo(0, h); ctx.stroke();
      ctx.strokeStyle = '#c8102e'; ctx.lineWidth = h * 0.08;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.moveTo(w, 0); ctx.lineTo(0, h); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(w * 0.41, 0, w * 0.18, h);
      ctx.fillRect(0, h * 0.36, w, h * 0.28);
      ctx.fillStyle = '#c8102e';
      ctx.fillRect(w * 0.44, 0, w * 0.12, h);
      ctx.fillRect(0, h * 0.41, w, h * 0.18);
    }
  },
  {
    country: 'South Africa',
    draw(ctx, w, h) {
      ctx.fillStyle = '#e03c31'; ctx.fillRect(0, 0, w, h / 2);
      ctx.fillStyle = '#001489'; ctx.fillRect(0, h / 2, w, h / 2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.28;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.45, h / 2); ctx.lineTo(0, h);
      ctx.moveTo(w * 0.45, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      ctx.strokeStyle = '#007749'; ctx.lineWidth = h * 0.18;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.45, h / 2); ctx.lineTo(0, h);
      ctx.moveTo(w * 0.45, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      ctx.fillStyle = '#000000';
      ctx.beginPath(); ctx.moveTo(0, h * 0.18); ctx.lineTo(w * 0.28, h / 2); ctx.lineTo(0, h * 0.82); ctx.fill();
    }
  },
  {
    country: 'United Arab Emirates',
    draw(ctx, w, h) {
      ctx.fillStyle = '#00732f'; ctx.fillRect(0, 0, w, h / 3);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, h / 3, w, h / 3);
      ctx.fillStyle = '#000000'; ctx.fillRect(0, (h / 3) * 2, w, h / 3);
      ctx.fillStyle = '#ff0000'; ctx.fillRect(0, 0, w * 0.26, h);
    }
  },
  {
    country: 'Costa Rica',
    draw(ctx, w, h) {
      const bands = ['#002b7f', '#ffffff', '#ce1126', '#ce1126', '#ffffff', '#002b7f'];
      bands.forEach((c, i) => {
        ctx.fillStyle = c; ctx.fillRect(0, (h / 6) * i, w, h / 6 + 1);
      });
    }
  },
  {
    country: 'New Zealand',
    draw(ctx, w, h) {
      ctx.fillStyle = '#00247d'; ctx.fillRect(0, 0, w, h);
      // Union Jack Canton
      const cw = w * 0.46, ch = h * 0.5;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(cw, ch); ctx.moveTo(cw, 0); ctx.lineTo(0, ch); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.4, 0, cw * 0.2, ch); ctx.fillRect(0, ch * 0.38, cw, ch * 0.24);
      ctx.fillStyle = '#cc142b'; ctx.fillRect(cw * 0.44, 0, cw * 0.12, ch); ctx.fillRect(0, ch * 0.42, cw, ch * 0.16);
      // 4 Red Stars with white borders
      const stars = [[0.75, 0.22], [0.66, 0.45], [0.84, 0.42], [0.75, 0.76]];
      stars.forEach(([sx, sy]) => {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(w * sx, h * sy, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#cc142b'; ctx.beginPath(); ctx.arc(w * sx, h * sy, 7.5, 0, Math.PI * 2); ctx.fill();
      });
    }
  },
  {
    country: 'Trinidad and Tobago',
    draw(ctx, w, h) {
      ctx.fillStyle = '#ce1126'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = h * 0.24;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.stroke();
      ctx.strokeStyle = '#000000'; ctx.lineWidth = h * 0.15;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, h); ctx.stroke();
    }
  },
  {
    country: 'South Korea',
    draw(ctx, w, h) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
      const r = h * 0.25;
      ctx.fillStyle = '#cd2e3a';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, r, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#0047a0';
      ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, Math.PI); ctx.fill();
      ctx.fillStyle = '#cd2e3a';
      ctx.beginPath(); ctx.arc(w / 2 - r / 2, h / 2, r / 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0047a0';
      ctx.beginPath(); ctx.arc(w / 2 + r / 2, h / 2, r / 2, 0, Math.PI * 2); ctx.fill();
    }
  },
  {
    country: 'Czech Republic',
    draw(ctx, w, h) {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h / 2);
      ctx.fillStyle = '#d7141a'; ctx.fillRect(0, h / 2, w, h / 2);
      ctx.fillStyle = '#11457e';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w * 0.48, h / 2); ctx.lineTo(0, h); ctx.closePath(); ctx.fill();
    }
  },
  {
    country: 'United States',
    draw(ctx, w, h) {
      for (let i = 0; i < 13; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#b22234' : '#ffffff';
        ctx.fillRect(0, (h / 13) * i, w, h / 13 + 1);
      }
      ctx.fillStyle = '#3c3b6e';
      ctx.fillRect(0, 0, w * 0.42, (h / 13) * 7);
      ctx.fillStyle = '#ffffff';
      for (let r = 1; r <= 5; r++) {
        for (let c = 1; c <= 6; c++) {
          ctx.beginPath();
          ctx.arc((w * 0.42 / 7) * c, ((h / 13) * 7 / 6) * r, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
];


// ==========================================
// 2. MULTIPLAYER SOCKET.IO CLIENT & UI CONTROLLER
// ==========================================
const socket = io();

let roomData = null;
let questionLocked = false;
let localTimerInterval = null;

const startScreen = document.getElementById('startScreen');
const lobbyScreen = document.getElementById('lobbyScreen');
const quizScreen = document.getElementById('quizScreen');
const intermissionScreen = document.getElementById('intermissionScreen');
const finalScreen = document.getElementById('finalScreen');
const flagCanvas = document.getElementById('flagCanvas');
const flagCtx = flagCanvas.getContext('2d');
const menuError = document.getElementById('menuError');

// Auto-fill Game Code from URL (?join=XXXXX)
window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const code = (params.get('join') || '').trim().toUpperCase();
  if (code.length === 5) {
    document.getElementById('roomCodeInput').value = code;
  }
});

document.getElementById('createRoomBtn').addEventListener('click', () => {
  const name = (document.getElementById('playerNameInput').value.trim() || 'HostGeo').slice(0, 16);
  socket.emit('createRoom', { name }, (res) => {
    if (res && res.ok) {
      roomData = res.room;
      showLobby();
    }
  });
});

document.getElementById('joinRoomBtn').addEventListener('click', () => {
  const name = (document.getElementById('playerNameInput').value.trim() || 'GeoPlayer').slice(0, 16);
  const code = document.getElementById('roomCodeInput').value.trim().toUpperCase();
  if (code.length !== 5) {
    menuError.textContent = 'Enter a valid 5-character Game Code.';
    return;
  }
  socket.emit('joinRoom', { code, name }, (res) => {
    if (!res || !res.ok) {
      menuError.textContent = (res && res.error) || 'Room not found.';
    } else {
      menuError.textContent = '';
      roomData = res.room;
      showLobby();
    }
  });
});

document.getElementById('copyInviteBtn').addEventListener('click', () => {
  if (!roomData) return;
  const shareUrl = `${window.location.origin}${window.location.pathname}?join=${roomData.code}`;
  navigator.clipboard.writeText(shareUrl).then(() => {
    document.getElementById('copyFeedback').textContent = '✓ Invite link copied! Share it so anyone can join!';
  }).catch(() => {
    document.getElementById('copyFeedback').textContent = 'Share URL: ' + shareUrl;
  });
});

document.getElementById('addBotBtn').addEventListener('click', () => socket.emit('addBot'));
document.getElementById('startMatchBtn').addEventListener('click', () => socket.emit('startMatch'));
document.getElementById('startLevel2Btn').addEventListener('click', () => socket.emit('startLevel2'));
document.getElementById('backLobbyBtn').addEventListener('click', () => socket.emit('returnToLobby'));

function showLobby() {
  startScreen.classList.add('hidden');
  quizScreen.classList.add('hidden');
  intermissionScreen.classList.add('hidden');
  finalScreen.classList.add('hidden');
  lobbyScreen.classList.remove('hidden');
  renderLobby();
}

function renderLobby() {
  if (!roomData) return;
  document.getElementById('lobbyCode').textContent = roomData.code;
  document.getElementById('lobbyCount').textContent = `${roomData.players.length} / 16 Players`;

  const isHost = roomData.hostId === socket.id;
  document.getElementById('addBotBtn').classList.toggle('hidden', !isHost);
  document.getElementById('startMatchBtn').classList.toggle('hidden', !isHost);
  document.getElementById('waitingHostMsg').classList.toggle('hidden', isHost);

  document.getElementById('lobbyPlayerList').innerHTML = roomData.players.map((p, i) => `
    <div class="lobby-row">
      <span>#${i + 1} ${p.name} ${p.id === roomData.hostId ? '👑' : ''}</span>
      <span style="color:#38bdf8">READY</span>
    </div>
  `).join('');
}

socket.on('roomUpdated', (room) => {
  roomData = room;
  if (room.state === 'lobby') {
    showLobby();
  } else if (room.state === 'playing') {
    renderLiveStandings();
  }
});

socket.on('newQuestion', (room) => {
  roomData = room;
  questionLocked = false;
  lobbyScreen.classList.add('hidden');
  intermissionScreen.classList.add('hidden');
  finalScreen.classList.add('hidden');
  quizScreen.classList.remove('hidden');

  const isLvl1 = room.level === 1;
  document.getElementById('levelIndicator').textContent =
    isLvl1 ? 'LEVEL 1: MULTIPLE CHOICE (8s)' : 'LEVEL 2: EXACT COUNTRY NAME (12s)';
  document.getElementById('questionCounter').textContent = `QUESTION ${room.questionIdx + 1} / 10`;

  const me = room.players.find(p => p.id === socket.id);
  document.getElementById('liveScoreDisplay').textContent =
    `SCORE: ${me ? me.total : 0} PTS • CODE: ${room.code}`;

  document.getElementById('feedbackBanner').classList.add('hidden');
  document.getElementById('mcContainer').classList.toggle('hidden', !isLvl1);
  document.getElementById('typeContainer').classList.toggle('hidden', isLvl1);

  const flagObj = isLvl1
    ? LEVEL_1_FLAGS[room.questionFlagIndex]
    : LEVEL_2_FLAGS[room.questionFlagIndex];

  flagCtx.clearRect(0, 0, flagCanvas.width, flagCanvas.height);
  flagObj.draw(flagCtx, flagCanvas.width, flagCanvas.height);

  if (isLvl1) {
    const mc = document.getElementById('mcContainer');
    mc.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    flagObj.choices.forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.innerHTML = `<span style="color:#fde047">${letters[idx]}.</span> ${choice}`;
      btn.addEventListener('click', () => submitPlayerAnswer(choice, btn));
      mc.appendChild(btn);
    });
  } else {
    const input = document.getElementById('countryInput');
    input.value = '';
    input.disabled = false;
    setTimeout(() => input.focus(), 50);
  }

  renderLiveStandings();

  // Start client countdown synced to server duration (8.0s or 12.0s)
  const localStart = performance.now();
  const duration = room.duration;
  if (localTimerInterval) clearInterval(localTimerInterval);
  localTimerInterval = setInterval(() => {
    const elapsed = (performance.now() - localStart) / 1000;
    const rem = Math.max(0, duration - elapsed);
    document.getElementById('timerText').textContent = `${rem.toFixed(2)}s`;
    document.getElementById('timerFill').style.width = `${(rem / duration) * 100}%`;

    const ratio = rem / duration;
    const worth = rem <= 0 ? 0 : Math.max(1, Math.min(5, Math.ceil(1 + 4 * ratio - 1e-6)));
    document.getElementById('potentialPointsBadge').textContent = `WORTH: ${worth} PTS`;
    if (rem <= 0) clearInterval(localTimerInterval);
  }, 30);
});

function submitPlayerAnswer(answerRaw, clickedBtn = null) {
  if (questionLocked) return;
  questionLocked = true;

  if (roomData.level === 1) {
    document.querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
  } else {
    document.getElementById('countryInput').disabled = true;
  }

  socket.emit('submitAnswer', { answer: answerRaw }, (res) => {
    if (!res) return;
    const banner = document.getElementById('feedbackBanner');
    banner.classList.remove('hidden', 'correct', 'wrong');
    if (res.isCorrect) {
      banner.classList.add('correct');
      banner.textContent = `✓ CORRECT (${res.correctCountry})! +${res.earned} PTS in ${res.elapsed}s`;
      if (clickedBtn) clickedBtn.classList.add('correct-choice');
      pulseFourDGlobe(0x22c55e);
    } else {
      banner.classList.add('wrong');
      banner.textContent = `✕ WRONG! Correct Answer: ${res.correctCountry} (+0 PTS)`;
      if (clickedBtn) clickedBtn.classList.add('wrong-choice');
      pulseFourDGlobe(0xef4444);
    }
  });
}

document.getElementById('submitAnswerBtn').addEventListener('click', () => {
  if (roomData && roomData.level === 2 && !questionLocked) {
    submitPlayerAnswer(document.getElementById('countryInput').value);
  }
});

document.getElementById('countryInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && roomData && roomData.level === 2 && !questionLocked) {
    e.preventDefault();
    submitPlayerAnswer(e.target.value);
  }
});

socket.on('roundReveal', ({ correctCountry, room }) => {
  roomData = room;
  clearInterval(localTimerInterval);
  renderLiveStandings();

  const me = room.players.find(p => p.id === socket.id);
  if (me) {
    document.getElementById('liveScoreDisplay').textContent =
      `SCORE: ${me.total} PTS • CODE: ${room.code}`;
  }

  const banner = document.getElementById('feedbackBanner');
  if (banner.classList.contains('hidden')) {
    banner.classList.remove('hidden', 'correct', 'wrong');
    banner.classList.add('wrong');
    banner.textContent = `⏰ ROUND OVER! Answer: ${correctCountry}`;
  }
});

function renderLiveStandings() {
  if (!roomData) return;
  const el = document.getElementById('liveStandings');
  el.innerHTML = `<div style="color:#fde047;font-weight:900;margin-bottom:4px;">LIVE STANDINGS</div>` +
    roomData.players.slice(0, 8).map(p => `
      <div class="ls-row">
        <span>#${p.rank} ${p.name} ${p.answeredCurrent ? '✓' : '…'}</span>
        <span style="color:#38bdf8">${p.total}</span>
      </div>
    `).join('');
}

socket.on('level1Complete', (room) => {
  roomData = room;
  quizScreen.classList.add('hidden');
  intermissionScreen.classList.remove('hidden');

  const isHost = room.hostId === socket.id;
  document.getElementById('startLevel2Btn').classList.toggle('hidden', !isHost);
  document.getElementById('waitingLvl2Msg').classList.toggle('hidden', isHost);

  document.getElementById('lvl1Leaderboard').innerHTML = room.players.map(p => `
    <div class="lobby-row">
      <span>#${p.rank} ${p.name}</span>
      <span style="color:#fde047">${p.l1Total} / 50 PTS</span>
    </div>
  `).join('');
});

socket.on('matchFinished', (room) => {
  roomData = room;
  quizScreen.classList.add('hidden');
  intermissionScreen.classList.add('hidden');
  finalScreen.classList.remove('hidden');

  const isHost = room.hostId === socket.id;
  document.getElementById('backLobbyBtn').classList.toggle('hidden', !isHost);

  const champion = room.players[0];
  document.getElementById('finalHeadline').textContent =
    champion ? `🏆 #1 ${champion.name} WINS (${champion.total} PTS)!` : 'FINAL RANKINGS';

  const me = room.players.find(p => p.id === socket.id) || champion;
  document.getElementById('finalStatsGrid').innerHTML = `
    <div class="stat-card"><small>Your Rank</small><strong>#${me ? me.rank : 1} / ${room.players.length}</strong></div>
    <div class="stat-card"><small>Your Total</small><strong>${me ? me.total : 0} / 100 PTS</strong></div>
    <div class="stat-card"><small>Room Mean / SD</small><strong>${room.popMean} ± ${room.popStd}</strong></div>
    <div class="stat-card"><small>Your Mean Speed</small><strong>${me ? me.meanTime.toFixed(2) : '0.00'}s</strong></div>
  `;

  document.getElementById('leaderboardBody').innerHTML = room.players.map(p => {
    const medal = p.rank === 1 ? '🥇 #1' : p.rank === 2 ? '🥈 #2' : p.rank === 3 ? '🥉 #3' : `#${p.rank}`;
    const isMe = p.id === socket.id;
    return `
      <tr class="${isMe ? 'player-highlight-row' : ''}">
        <td>${medal}</td>
        <td>${p.name} ${isMe ? '(YOU)' : ''}</td>
        <td>${p.l1Total} / 50</td>
        <td>${p.l2Total} / 50</td>
        <td style="color:#fde047">${p.total} PTS</td>
        <td>${p.meanTime.toFixed(2)}s</td>
        <td>${p.zScore}</td>
        <td>${p.percentile}th</td>
      </tr>
    `;
  }).join('');
});

// ==========================================
// 3. 4D THREE.JS SPATIAL GLOBE & TEMPORAL WAVE ENVIRONMENT
// ==========================================
let scene, camera, renderer, globeGroup, wireSphere, innerCore, starField;
let pulseColorHex = 0x38bdf8;
let pulseDecay = 0;

function initFourDScene() {
  const container = document.getElementById('fourDViewport');
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050814);

  camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 24;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  globeGroup = new THREE.Group();
  scene.add(globeGroup);

  wireSphere = new THREE.Mesh(
    new THREE.IcosahedronGeometry(9.5, 3),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.24 })
  );
  globeGroup.add(wireSphere);

  innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(5.2, 1),
    new THREE.MeshBasicMaterial({ color: 0x818cf8, wireframe: true, transparent: true, opacity: 0.35 })
  );
  globeGroup.add(innerCore);

  const starGeo = new THREE.BufferGeometry();
  const starCount = 1200;
  const pos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i++) {
    pos[i] = (Math.random() - 0.5) * 180;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe2e8f0, size: 0.35 }));
  scene.add(starField);

  animateFourD();
}

function pulseFourDGlobe(hex) {
  pulseColorHex = hex;
  pulseDecay = 1.0;
}

function animateFourD() {
  requestAnimationFrame(animateFourD);
  const t = performance.now() * 0.001;

  globeGroup.rotation.y = t * 0.18;
  globeGroup.rotation.x = Math.sin(t * 0.3) * 0.25;
  innerCore.rotation.y = -t * 0.45;
  innerCore.rotation.z = t * 0.35;

  const breath = 1 + Math.sin(t * 2.0) * 0.04 + pulseDecay * 0.14;
  globeGroup.scale.set(breath, breath, breath);

  if (pulseDecay > 0) {
    wireSphere.material.color.setHex(pulseColorHex);
    wireSphere.material.opacity = 0.24 + pulseDecay * 0.45;
    pulseDecay = Math.max(0, pulseDecay - 0.03);
  } else {
    wireSphere.material.color.setHex(0x38bdf8);
    wireSphere.material.opacity = 0.24;
  }

  starField.rotation.y = t * 0.03;
  renderer.render(scene, camera);
}

initFourDScene();
