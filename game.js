// FLAG QUIZ BEE 4D v3.0 — Region Categories, Player Avatars, Web Audio Synth Music & 15-Question Level 1

const socket = io();

// ==========================================
// 1. PROCEDURAL WEB AUDIO SYNTHESIZER (BACKGROUND MUSIC & SOUND EFFECTS)
//    Zero external MP3 files required — works offline & on Render immediately!
// ==========================================
let audioCtx = null;
let musicEnabled = true;
let bgmTimer = null;
let bgmStep = 0;

function ensureAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioCtx = new AudioContextClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
}

function playSynthNote(freq, durationSec, type = 'triangle', volume = 0.06, delaySec = 0) {
  if (!musicEnabled || !audioCtx) return;
  const now = audioCtx.currentTime + delaySec;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.03);
}

function startBackgroundMusic() {
  ensureAudioContext();
  if (bgmTimer) return;

  // Upbeat Quiz-Show Arpeggio Loop (C Major / A Minor / F Major / G Major)
  const chords = [
    [261.63, 329.63, 392.00, 523.25], // C4, E4, G4, C5
    [220.00, 261.63, 329.63, 440.00], // A3, C4, E4, A4
    [174.61, 220.00, 261.63, 349.23], // F3, A3, C4, F4
    [196.00, 246.94, 293.66, 392.00]  // G3, B3, D4, G4
  ];

  bgmTimer = setInterval(() => {
    if (!musicEnabled) return;
    ensureAudioContext();
    const chord = chords[Math.floor(bgmStep / 4) % chords.length];
    const note = chord[bgmStep % 4];
    playSynthNote(note, 0.24, 'triangle', 0.045, 0);
    if (bgmStep % 4 === 0) {
      // Soft bass pulse on downbeat
      playSynthNote(chord[0] / 2, 0.36, 'sine', 0.065, 0);
    }
    bgmStep++;
  }, 260);
}

function playSfxCorrect() {
  ensureAudioContext();
  playSynthNote(523.25, 0.14, 'sine', 0.11, 0);     // C5
  playSynthNote(659.25, 0.14, 'sine', 0.11, 0.09);  // E5
  playSynthNote(783.99, 0.28, 'triangle', 0.13, 0.18); // G5
}

function playSfxWrong() {
  ensureAudioContext();
  playSynthNote(220.00, 0.20, 'sawtooth', 0.08, 0);
  playSynthNote(174.61, 0.32, 'sawtooth', 0.08, 0.16);
}

function playSfxFanfare() {
  ensureAudioContext();
  const fanfare = [523.25, 659.25, 783.99, 1046.50];
  fanfare.forEach((f, idx) => playSynthNote(f, 0.35, 'triangle', 0.12, idx * 0.12));
}

const musicToggleBtn = document.getElementById('musicToggleBtn');
musicToggleBtn.addEventListener('click', () => {
  musicEnabled = !musicEnabled;
  musicToggleBtn.textContent = musicEnabled ? '🎵 MUSIC: ON' : '🔇 MUSIC: OFF';
  musicToggleBtn.classList.toggle('muted', !musicEnabled);
  if (musicEnabled) startBackgroundMusic();
});

// ==========================================
// 2. AVATAR & CATEGORY SELECTION
// ==========================================
let selectedAvatar = '🦁';
let roomData = null;
let questionLocked = false;
let localTimerInterval = null;

const startScreen = document.getElementById('startScreen');
const lobbyScreen = document.getElementById('lobbyScreen');
const quizScreen = document.getElementById('quizScreen');
const intermissionScreen = document.getElementById('intermissionScreen');
const finalScreen = document.getElementById('finalScreen');
const flagImage = document.getElementById('flagImage');
const menuError = document.getElementById('menuError');

document.querySelectorAll('.avatar-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.avatar-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedAvatar = btn.dataset.avatar;
    startBackgroundMusic();
  });
});

window.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const code = (params.get('join') || '').trim().toUpperCase();
  if (code.length === 5) {
    document.getElementById('roomCodeInput').value = code;
  }
});

document.getElementById('createRoomBtn').addEventListener('click', () => {
  startBackgroundMusic();
  const name = (document.getElementById('playerNameInput').value.trim() || 'HostGeo').slice(0, 16);
  const category = document.getElementById('categorySelect').value;
  socket.emit('createRoom', { name, avatar: selectedAvatar, category }, (res) => {
    if (res && res.ok) {
      roomData = res.room;
      showLobby();
    }
  });
});

document.getElementById('joinRoomBtn').addEventListener('click', () => {
  startBackgroundMusic();
  const name = (document.getElementById('playerNameInput').value.trim() || 'GeoPlayer').slice(0, 16);
  const code = document.getElementById('roomCodeInput').value.trim().toUpperCase();
  if (code.length !== 5) {
    menuError.textContent = 'Enter a valid 5-character Game Code.';
    return;
  }
  socket.emit('joinRoom', { code, name, avatar: selectedAvatar }, (res) => {
    if (!res || !res.ok) {
      menuError.textContent = (res && res.error) || 'Room not found.';
    } else {
      menuError.textContent = '';
      roomData = res.room;
      showLobby();
    }
  });
});

document.getElementById('lobbyCategorySelect').addEventListener('change', (e) => {
  socket.emit('changeCategory', e.target.value);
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
document.getElementById('startMatchBtn').addEventListener('click', () => {
  startBackgroundMusic();
  socket.emit('startMatch');
});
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
  document.getElementById('lobbyCategoryBadge').textContent = `CATEGORY: ${roomData.category.toUpperCase()}`;
  document.getElementById('lobbyCatalogStatus').textContent =
    `Flags Played in ${roomData.category}: ${roomData.usedFlagsCount || 0} / ${roomData.totalCatalogCount || 250}`;

  const isHost = roomData.hostId === socket.id;
  document.getElementById('hostCategoryBar').classList.toggle('hidden', !isHost);
  document.getElementById('lobbyCategorySelect').value = roomData.category;
  document.getElementById('addBotBtn').classList.toggle('hidden', !isHost);
  document.getElementById('startMatchBtn').classList.toggle('hidden', !isHost);
  document.getElementById('waitingHostMsg').classList.toggle('hidden', isHost);

  document.getElementById('lobbyPlayerList').innerHTML = roomData.players.map((p, i) => `
    <div class="lobby-row">
      <span><span style="font-size:20px;margin-right:6px;">${p.avatar || '🦁'}</span> #${i + 1} ${p.name} ${p.id === roomData.hostId ? '👑' : ''}</span>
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
  const totalInLvl = room.totalInLevel || (isLvl1 ? 15 : 10);
  document.getElementById('levelIndicator').textContent =
    `LEVEL ${room.level} • ${room.category.toUpperCase()} (${isLvl1 ? '8s' : '12s'})`;
  document.getElementById('questionCounter').textContent = `QUESTION ${room.questionIdx + 1} / ${totalInLvl}`;

  const me = room.players.find(p => p.id === socket.id);
  document.getElementById('liveScoreDisplay').textContent =
    `${me ? me.avatar : '🦁'} SCORE: ${me ? me.total : 0} PTS • CODE: ${room.code}`;

  document.getElementById('feedbackBanner').classList.add('hidden');
  document.getElementById('mcContainer').classList.toggle('hidden', !isLvl1);
  document.getElementById('typeContainer').classList.toggle('hidden', isLvl1);

  const flag = room.currentFlag;
  if (flag) {
    flagImage.onerror = () => {
      if (flagImage.src !== flag.pngUrl) flagImage.src = flag.pngUrl;
    };
    flagImage.src = flag.svgUrl;
  }

  if (isLvl1 && flag) {
    const mc = document.getElementById('mcContainer');
    mc.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    flag.choices.forEach((choice, idx) => {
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
      playSfxCorrect();
    } else {
      banner.classList.add('wrong');
      banner.textContent = `✕ WRONG! Correct Answer: ${res.correctCountry} (+0 PTS)`;
      if (clickedBtn) clickedBtn.classList.add('wrong-choice');
      pulseFourDGlobe(0xef4444);
      playSfxWrong();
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
      `${me.avatar} SCORE: ${me.total} PTS • CODE: ${room.code}`;
  }

  if (room.level === 1) {
    document.querySelectorAll('.choice-btn').forEach(b => {
      if (b.textContent.slice(3).trim() === correctCountry) {
        b.classList.add('correct-choice');
      }
    });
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
        <span>#${p.rank} ${p.avatar || '🦁'} ${p.name} ${p.answeredCurrent ? '✓' : '…'}</span>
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
      <span>#${p.rank} ${p.avatar || '🦁'} ${p.name}</span>
      <span style="color:#fde047">${p.l1Total} / 75 PTS</span>
    </div>
  `).join('');
});

socket.on('matchFinished', (room) => {
  roomData = room;
  playSfxFanfare();
  quizScreen.classList.add('hidden');
  intermissionScreen.classList.add('hidden');
  finalScreen.classList.remove('hidden');

  const isHost = room.hostId === socket.id;
  document.getElementById('backLobbyBtn').classList.toggle('hidden', !isHost);

  const champion = room.players[0];
  document.getElementById('finalHeadline').textContent =
    champion ? `🏆 #1 ${champion.avatar || '👑'} ${champion.name} WINS (${champion.total} PTS)!` : 'FINAL RANKINGS';

  const me = room.players.find(p => p.id === socket.id) || champion;
  document.getElementById('finalStatsGrid').innerHTML = `
    <div class="stat-card"><small>Your Rank</small><strong>#${me ? me.rank : 1} / ${room.players.length}</strong></div>
    <div class="stat-card"><small>Your Total</small><strong>${me ? me.total : 0} / 125 PTS</strong></div>
    <div class="stat-card"><small>Room Mean / SD</small><strong>${room.popMean} ± ${room.popStd}</strong></div>
    <div class="stat-card"><small>Your Mean Speed</small><strong>${me ? me.meanTime.toFixed(2) : '0.00'}s</strong></div>
  `;

  document.getElementById('leaderboardBody').innerHTML = room.players.map(p => {
    const medal = p.rank === 1 ? '🥇 #1' : p.rank === 2 ? '🥈 #2' : p.rank === 3 ? '🥉 #3' : `#${p.rank}`;
    const isMe = p.id === socket.id;
    return `
      <tr class="${isMe ? 'player-highlight-row' : ''}">
        <td>${medal}</td>
        <td>${p.avatar || '🦁'} ${p.name} ${isMe ? '(YOU)' : ''}</td>
        <td>${p.l1Total} / 75</td>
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
