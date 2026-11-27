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
  res.status(200).json({ ok: true, service: 'flag-quiz-bee-4d-v3', catalogSize: flagCatalog.length, rooms: rooms.size });
});

// ==========================================
// 1. LIVE FLAG CATALOG + CONTINENT/REGION MAPPING
//    Fetches official country names from FlagCDN API and region classifications from REST Countries API
// ==========================================
let flagCatalog = [];

const FALLBACK_COUNTRIES = [
  // Asia
  { code: 'af', name: 'Afghanistan', region: 'Asia' }, { code: 'am', name: 'Armenia', region: 'Asia' },
  { code: 'az', name: 'Azerbaijan', region: 'Asia' }, { code: 'bh', name: 'Bahrain', region: 'Asia' },
  { code: 'bd', name: 'Bangladesh', region: 'Asia' }, { code: 'bt', name: 'Bhutan', region: 'Asia' },
  { code: 'bn', name: 'Brunei', region: 'Asia' }, { code: 'kh', name: 'Cambodia', region: 'Asia' },
  { code: 'cn', name: 'China', region: 'Asia' }, { code: 'ge', name: 'Georgia', region: 'Asia' },
  { code: 'in', name: 'India', region: 'Asia' }, { code: 'id', name: 'Indonesia', region: 'Asia' },
  { code: 'ir', name: 'Iran', region: 'Asia' }, { code: 'iq', name: 'Iraq', region: 'Asia' },
  { code: 'il', name: 'Israel', region: 'Asia' }, { code: 'jp', name: 'Japan', region: 'Asia' },
  { code: 'jo', name: 'Jordan', region: 'Asia' }, { code: 'kz', name: 'Kazakhstan', region: 'Asia' },
  { code: 'kw', name: 'Kuwait', region: 'Asia' }, { code: 'kg', name: 'Kyrgyzstan', region: 'Asia' },
  { code: 'la', name: 'Laos', region: 'Asia' }, { code: 'lb', name: 'Lebanon', region: 'Asia' },
  { code: 'my', name: 'Malaysia', region: 'Asia' }, { code: 'mv', name: 'Maldives', region: 'Asia' },
  { code: 'mn', name: 'Mongolia', region: 'Asia' }, { code: 'mm', name: 'Myanmar', region: 'Asia' },
  { code: 'np', name: 'Nepal', region: 'Asia' }, { code: 'kp', name: 'North Korea', region: 'Asia' },
  { code: 'om', name: 'Oman', region: 'Asia' }, { code: 'pk', name: 'Pakistan', region: 'Asia' },
  { code: 'ph', name: 'Philippines', region: 'Asia' }, { code: 'qa', name: 'Qatar', region: 'Asia' },
  { code: 'sa', name: 'Saudi Arabia', region: 'Asia' }, { code: 'sg', name: 'Singapore', region: 'Asia' },
  { code: 'kr', name: 'South Korea', region: 'Asia' }, { code: 'lk', name: 'Sri Lanka', region: 'Asia' },
  { code: 'sy', name: 'Syria', region: 'Asia' }, { code: 'tw', name: 'Taiwan', region: 'Asia' },
  { code: 'tj', name: 'Tajikistan', region: 'Asia' }, { code: 'th', name: 'Thailand', region: 'Asia' },
  { code: 'tl', name: 'Timor-Leste', region: 'Asia' }, { code: 'tr', name: 'Turkey', region: 'Asia' },
  { code: 'tm', name: 'Turkmenistan', region: 'Asia' }, { code: 'ae', name: 'United Arab Emirates', region: 'Asia' },
  { code: 'uz', name: 'Uzbekistan', region: 'Asia' }, { code: 'vn', name: 'Vietnam', region: 'Asia' },
  { code: 'ye', name: 'Yemen', region: 'Asia' },

  // Europe
  { code: 'al', name: 'Albania', region: 'Europe' }, { code: 'ad', name: 'Andorra', region: 'Europe' },
  { code: 'at', name: 'Austria', region: 'Europe' }, { code: 'by', name: 'Belarus', region: 'Europe' },
  { code: 'be', name: 'Belgium', region: 'Europe' }, { code: 'ba', name: 'Bosnia and Herzegovina', region: 'Europe' },
  { code: 'bg', name: 'Bulgaria', region: 'Europe' }, { code: 'hr', name: 'Croatia', region: 'Europe' },
  { code: 'cy', name: 'Cyprus', region: 'Europe' }, { code: 'cz', name: 'Czech Republic', region: 'Europe' },
  { code: 'dk', name: 'Denmark', region: 'Europe' }, { code: 'ee', name: 'Estonia', region: 'Europe' },
  { code: 'fi', name: 'Finland', region: 'Europe' }, { code: 'fr', name: 'France', region: 'Europe' },
  { code: 'de', name: 'Germany', region: 'Europe' }, { code: 'gr', name: 'Greece', region: 'Europe' },
  { code: 'hu', name: 'Hungary', region: 'Europe' }, { code: 'is', name: 'Iceland', region: 'Europe' },
  { code: 'ie', name: 'Ireland', region: 'Europe' }, { code: 'it', name: 'Italy', region: 'Europe' },
  { code: 'lv', name: 'Latvia', region: 'Europe' }, { code: 'li', name: 'Liechtenstein', region: 'Europe' },
  { code: 'lt', name: 'Lithuania', region: 'Europe' }, { code: 'lu', name: 'Luxembourg', region: 'Europe' },
  { code: 'mt', name: 'Malta', region: 'Europe' }, { code: 'md', name: 'Moldova', region: 'Europe' },
  { code: 'mc', name: 'Monaco', region: 'Europe' }, { code: 'me', name: 'Montenegro', region: 'Europe' },
  { code: 'nl', name: 'Netherlands', region: 'Europe' }, { code: 'mk', name: 'North Macedonia', region: 'Europe' },
  { code: 'no', name: 'Norway', region: 'Europe' }, { code: 'pl', name: 'Poland', region: 'Europe' },
  { code: 'pt', name: 'Portugal', region: 'Europe' }, { code: 'ro', name: 'Romania', region: 'Europe' },
  { code: 'ru', name: 'Russia', region: 'Europe' }, { code: 'sm', name: 'San Marino', region: 'Europe' },
  { code: 'rs', name: 'Serbia', region: 'Europe' }, { code: 'sk', name: 'Slovakia', region: 'Europe' },
  { code: 'si', name: 'Slovenia', region: 'Europe' }, { code: 'es', name: 'Spain', region: 'Europe' },
  { code: 'se', name: 'Sweden', region: 'Europe' }, { code: 'ch', name: 'Switzerland', region: 'Europe' },
  { code: 'ua', name: 'Ukraine', region: 'Europe' }, { code: 'gb', name: 'United Kingdom', region: 'Europe' },
  { code: 'va', name: 'Vatican City', region: 'Europe' },

  // Africa
  { code: 'dz', name: 'Algeria', region: 'Africa' }, { code: 'ao', name: 'Angola', region: 'Africa' },
  { code: 'bj', name: 'Benin', region: 'Africa' }, { code: 'bw', name: 'Botswana', region: 'Africa' },
  { code: 'bf', name: 'Burkina Faso', region: 'Africa' }, { code: 'bi', name: 'Burundi', region: 'Africa' },
  { code: 'cm', name: 'Cameroon', region: 'Africa' }, { code: 'cv', name: 'Cape Verde', region: 'Africa' },
  { code: 'cf', name: 'Central African Republic', region: 'Africa' }, { code: 'td', name: 'Chad', region: 'Africa' },
  { code: 'km', name: 'Comoros', region: 'Africa' }, { code: 'dj', name: 'Djibouti', region: 'Africa' },
  { code: 'eg', name: 'Egypt', region: 'Africa' }, { code: 'gq', name: 'Equatorial Guinea', region: 'Africa' },
  { code: 'er', name: 'Eritrea', region: 'Africa' }, { code: 'sz', name: 'Eswatini', region: 'Africa' },
  { code: 'et', name: 'Ethiopia', region: 'Africa' }, { code: 'ga', name: 'Gabon', region: 'Africa' },
  { code: 'gm', name: 'Gambia', region: 'Africa' }, { code: 'gh', name: 'Ghana', region: 'Africa' },
  { code: 'gn', name: 'Guinea', region: 'Africa' }, { code: 'ke', name: 'Kenya', region: 'Africa' },
  { code: 'ls', name: 'Lesotho', region: 'Africa' }, { code: 'lr', name: 'Liberia', region: 'Africa' },
  { code: 'ly', name: 'Libya', region: 'Africa' }, { code: 'mg', name: 'Madagascar', region: 'Africa' },
  { code: 'mw', name: 'Malawi', region: 'Africa' }, { code: 'ml', name: 'Mali', region: 'Africa' },
  { code: 'mr', name: 'Mauritania', region: 'Africa' }, { code: 'mu', name: 'Mauritius', region: 'Africa' },
  { code: 'ma', name: 'Morocco', region: 'Africa' }, { code: 'mz', name: 'Mozambique', region: 'Africa' },
  { code: 'na', name: 'Namibia', region: 'Africa' }, { code: 'ne', name: 'Niger', region: 'Africa' },
  { code: 'ng', name: 'Nigeria', region: 'Africa' }, { code: 'rw', name: 'Rwanda', region: 'Africa' },
  { code: 'sn', name: 'Senegal', region: 'Africa' }, { code: 'sc', name: 'Seychelles', region: 'Africa' },
  { code: 'sl', name: 'Sierra Leone', region: 'Africa' }, { code: 'so', name: 'Somalia', region: 'Africa' },
  { code: 'za', name: 'South Africa', region: 'Africa' }, { code: 'ss', name: 'South Sudan', region: 'Africa' },
  { code: 'sd', name: 'Sudan', region: 'Africa' }, { code: 'tz', name: 'Tanzania', region: 'Africa' },
  { code: 'tg', name: 'Togo', region: 'Africa' }, { code: 'tn', name: 'Tunisia', region: 'Africa' },
  { code: 'ug', name: 'Uganda', region: 'Africa' }, { code: 'zm', name: 'Zambia', region: 'Africa' },
  { code: 'zw', name: 'Zimbabwe', region: 'Africa' },

  // Americas
  { code: 'ar', name: 'Argentina', region: 'Americas' }, { code: 'bs', name: 'Bahamas', region: 'Americas' },
  { code: 'bb', name: 'Barbados', region: 'Americas' }, { code: 'bz', name: 'Belize', region: 'Americas' },
  { code: 'bo', name: 'Bolivia', region: 'Americas' }, { code: 'br', name: 'Brazil', region: 'Americas' },
  { code: 'ca', name: 'Canada', region: 'Americas' }, { code: 'cl', name: 'Chile', region: 'Americas' },
  { code: 'co', name: 'Colombia', region: 'Americas' }, { code: 'cr', name: 'Costa Rica', region: 'Americas' },
  { code: 'cu', name: 'Cuba', region: 'Americas' }, { code: 'dm', name: 'Dominica', region: 'Americas' },
  { code: 'do', name: 'Dominican Republic', region: 'Americas' }, { code: 'ec', name: 'Ecuador', region: 'Americas' },
  { code: 'sv', name: 'El Salvador', region: 'Americas' }, { code: 'gd', name: 'Grenada', region: 'Americas' },
  { code: 'gt', name: 'Guatemala', region: 'Americas' }, { code: 'gy', name: 'Guyana', region: 'Americas' },
  { code: 'ht', name: 'Haiti', region: 'Americas' }, { code: 'hn', name: 'Honduras', region: 'Americas' },
  { code: 'jm', name: 'Jamaica', region: 'Americas' }, { code: 'mx', name: 'Mexico', region: 'Americas' },
  { code: 'ni', name: 'Nicaragua', region: 'Americas' }, { code: 'pa', name: 'Panama', region: 'Americas' },
  { code: 'py', name: 'Paraguay', region: 'Americas' }, { code: 'pe', name: 'Peru', region: 'Americas' },
  { code: 'kn', name: 'Saint Kitts and Nevis', region: 'Americas' }, { code: 'lc', name: 'Saint Lucia', region: 'Americas' },
  { code: 'sr', name: 'Suriname', region: 'Americas' }, { code: 'tt', name: 'Trinidad and Tobago', region: 'Americas' },
  { code: 'us', name: 'United States', region: 'Americas' }, { code: 'uy', name: 'Uruguay', region: 'Americas' },
  { code: 've', name: 'Venezuela', region: 'Americas' },

  // Oceania
  { code: 'au', name: 'Australia', region: 'Oceania' }, { code: 'fj', name: 'Fiji', region: 'Oceania' },
  { code: 'ki', name: 'Kiribati', region: 'Oceania' }, { code: 'mh', name: 'Marshall Islands', region: 'Oceania' },
  { code: 'fm', name: 'Micronesia', region: 'Oceania' }, { code: 'nr', name: 'Nauru', region: 'Oceania' },
  { code: 'nz', name: 'New Zealand', region: 'Oceania' }, { code: 'pw', name: 'Palau', region: 'Oceania' },
  { code: 'pg', name: 'Papua New Guinea', region: 'Oceania' }, { code: 'ws', name: 'Samoa', region: 'Oceania' },
  { code: 'sb', name: 'Solomon Islands', region: 'Oceania' }, { code: 'to', name: 'Tonga', region: 'Oceania' },
  { code: 'tv', name: 'Tuvalu', region: 'Oceania' }, { code: 'vu', name: 'Vanuatu', region: 'Oceania' }
];

function buildFlagEntry(code, name, region = 'World') {
  const cleanCode = code.toLowerCase();
  return {
    code: cleanCode,
    name,
    region,
    svgUrl: `https://flagcdn.com/${cleanCode}.svg`,
    pngUrl: `https://flagcdn.com/w640/${cleanCode}.png`
  };
}

async function loadFlagCatalogFromApi() {
  const fallbackRegionMap = new Map(FALLBACK_COUNTRIES.map(c => [c.code, c.region]));
  try {
    const [codesRes, regionsRes] = await Promise.all([
      fetch('https://flagcdn.com/en/codes.json'),
      fetch('https://restcountries.com/v3.1/all?fields=cca2,region').catch(() => null)
    ]);

    const regionLookup = new Map(fallbackRegionMap);
    if (regionsRes && regionsRes.ok) {
      const regData = await regionsRes.json();
      for (const item of regData) {
        if (item.cca2 && item.region) {
          regionLookup.set(item.cca2.toLowerCase(), item.region);
        }
      }
    }

    if (codesRes.ok) {
      const codesData = await codesRes.json();
      const list = [];
      for (const [code, name] of Object.entries(codesData)) {
        const lc = code.toLowerCase();
        if (/^[a-z]{2}$/.test(lc) && name && regionLookup.has(lc)) {
          list.push(buildFlagEntry(lc, name, regionLookup.get(lc)));
        }
      }
      if (list.length >= 180) {
        flagCatalog = list;
        console.log(`[Flag API] Loaded ${flagCatalog.length} flags across all continents!`);
        return;
      }
    }
  } catch (err) {
    console.warn('[Flag API] Using built-in 195-country regional catalog fallback:', err.message);
  }
  flagCatalog = FALLBACK_COUNTRIES.map(c => buildFlagEntry(c.code, c.name, c.region));
}

loadFlagCatalogFromApi();

// ==========================================
// 2. NON-REPEATING CATEGORY DECK GENERATOR
//    Level 1 = 15 Questions (8.0s each)
//    Level 2 = 10 Questions (12.0s each)
// ==========================================
const LEVEL_1_COUNT = 15;
const LEVEL_2_COUNT = 10;
const TOTAL_MATCH_FLAGS = LEVEL_1_COUNT + LEVEL_2_COUNT; // 25 unique flags per game

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getCategoryPool(category) {
  if (!category || category === 'World') return flagCatalog;
  const filtered = flagCatalog.filter(f => f.region.toLowerCase() === category.toLowerCase());
  return filtered.length >= 10 ? filtered : flagCatalog;
}

function drawNewMatchQuestions(room) {
  if (flagCatalog.length === 0) {
    flagCatalog = FALLBACK_COUNTRIES.map(c => buildFlagEntry(c.code, c.name, c.region));
  }

  const categoryPool = getCategoryPool(room.category);
  let unused = categoryPool.filter(f => !room.usedFlagCodes.has(f.code));

  // If fewer than 25 unused flags remain in this category (e.g. Oceania has 14 countries),
  // top up from unused flags in that category + reset category history cleanly
  let picked = [];
  if (unused.length >= TOTAL_MATCH_FLAGS) {
    picked = shuffleArray(unused).slice(0, TOTAL_MATCH_FLAGS);
  } else {
    // Take all remaining unused first, then reset category history and fill the rest without duplicates in the same match
    picked = [...shuffleArray(unused)];
    for (const f of categoryPool) room.usedFlagCodes.delete(f.code);
    const pickedCodes = new Set(picked.map(p => p.code));
    const refillPool = shuffleArray(categoryPool.filter(f => !pickedCodes.has(f.code)));
    while (picked.length < TOTAL_MATCH_FLAGS && refillPool.length > 0) {
      picked.push(refillPool.pop());
    }
    // If a small continent like Oceania has < 25 total countries, pad remaining slots from World pool
    if (picked.length < TOTAL_MATCH_FLAGS) {
      const worldRefill = shuffleArray(flagCatalog.filter(f => !pickedCodes.has(f.code)));
      while (picked.length < TOTAL_MATCH_FLAGS && worldRefill.length > 0) {
        picked.push(worldRefill.pop());
      }
    }
  }

  picked.forEach(f => room.usedFlagCodes.add(f.code));

  // Level 1: 15 Questions with 4 Multiple-Choice Options (preferring same-region distractors!)
  room.l1Questions = picked.slice(0, LEVEL_1_COUNT).map(target => {
    const distractorSource = categoryPool.length >= 8 ? categoryPool : flagCatalog;
    const distractors = shuffleArray(distractorSource.filter(f => f.code !== target.code))
      .slice(0, 3)
      .map(d => d.name);
    const choices = shuffleArray([target.name, ...distractors]);
    return { ...target, choices };
  });

  // Level 2: 10 Questions with No Choices (Exact Country Typing)
  room.l2Questions = picked.slice(LEVEL_1_COUNT, TOTAL_MATCH_FLAGS).map(target => ({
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
    .replace(/[̀-ͯ]/g, '')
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
      avatar: p.avatar || '🦁',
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

  const catPool = getCategoryPool(room.category);

  return {
    code: room.code,
    hostId: room.hostId,
    category: room.category,
    state: room.state,
    level: room.level,
    questionIdx: room.questionIdx,
    totalInLevel: room.level === 1 ? LEVEL_1_COUNT : LEVEL_2_COUNT,
    duration: room.level === 1 ? 8.0 : 12.0,
    usedFlagsCount: room.usedFlagCodes.size,
    totalCatalogCount: catPool.length,
    currentFlag: currentQ ? {
      svgUrl: currentQ.svgUrl,
      pngUrl: currentQ.pngUrl,
      region: currentQ.region,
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
    const maxQ = room.level === 1 ? LEVEL_1_COUNT : LEVEL_2_COUNT;

    if (room.questionIdx < maxQ) {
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

  socket.on('createRoom', ({ name, avatar, category }, cb) => {
    const code = generateCode();
    const validCategories = ['World', 'Asia', 'Europe', 'Africa', 'Americas', 'Oceania'];
    const safeCategory = validCategories.includes(category) ? category : 'World';

    const room = {
      code,
      hostId: socket.id,
      category: safeCategory,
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
      avatar: avatar || '🦁',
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

  socket.on('joinRoom', ({ code, name, avatar }, cb) => {
    const clean = (code || '').trim().toUpperCase();
    const room = rooms.get(clean);
    if (!room) return cb({ ok: false, error: `Room code "${clean}" not found.` });
    if (room.state !== 'lobby') return cb({ ok: false, error: 'Quiz match already in progress!' });
    if (room.players.size >= 16) return cb({ ok: false, error: 'Room is full (Max 16 players).' });

    room.players.set(socket.id, {
      id: socket.id,
      name: (name || `Player_${room.players.size + 1}`).slice(0, 16),
      avatar: avatar || '🦊',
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

  socket.on('changeCategory', (category) => {
    const room = rooms.get(currentCode);
    if (!room || room.hostId !== socket.id || room.state !== 'lobby') return;
    const validCategories = ['World', 'Asia', 'Europe', 'Africa', 'Americas', 'Oceania'];
    if (validCategories.includes(category)) {
      room.category = category;
      room.usedFlagCodes.clear();
      io.to(room.code).emit('roomUpdated', serializeRoom(room));
    }
  });

  socket.on('changeAvatar', (avatar) => {
    const room = rooms.get(currentCode);
    if (!room || room.state !== 'lobby') return;
    const p = room.players.get(socket.id);
    if (p && avatar) {
      p.avatar = avatar;
      io.to(room.code).emit('roomUpdated', serializeRoom(room));
    }
  });

  socket.on('addBot', () => {
    const room = rooms.get(currentCode);
    if (!room || room.hostId !== socket.id || room.state !== 'lobby') return;
    if (room.players.size >= 16) return;
    const botRoster = [
      { name: 'Athena_Atlas', avatar: '🦉' },
      { name: 'MarcoPolo_99', avatar: '🧭' },
      { name: 'Vexillologist', avatar: '🐉' },
      { name: 'TerraNova', avatar: '🦊' },
      { name: 'CartographerX', avatar: '🦅' },
      { name: 'GlobeTrotter', avatar: '🐼' }
    ];
    const pick = botRoster[room.players.size % botRoster.length];
    const botId = 'bot_' + Math.random().toString(36).slice(2, 7);
    room.players.set(botId, {
      id: botId,
      name: pick.name + ' (AI)',
      avatar: pick.avatar,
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
  console.log(`Flag Quiz Bee 4D v3.0 Render Server listening on 0.0.0.0:${PORT}`);
});
