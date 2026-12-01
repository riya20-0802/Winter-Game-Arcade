const snowCanvas = document.getElementById('snowCanvas');
const sCtx = snowCanvas ? snowCanvas.getContext('2d') : null;
let snowflakes = [];

function resizeSnowCanvas() {
  if (!snowCanvas) return;
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
}

function initSnow() {
  if (!snowCanvas || !sCtx) return;
  resizeSnowCanvas();
  const count = Math.min(90, Math.floor(window.innerWidth / 16));
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * snowCanvas.width,
    y: Math.random() * snowCanvas.height,
    r: Math.random() * 3.2 + 1.5,
    speedY: Math.random() * 1.4 + 0.7,
    drift: Math.random() * 0.8 - 0.4,
    alpha: Math.random() * 0.65 + 0.3
  }));
}

function renderSnow() {
  if (!snowCanvas || !sCtx) return;
  sCtx.clearRect(0, 0, snowCanvas.width, snowCanvas.height);
  for (const flake of snowflakes) {
    flake.y += flake.speedY;
    flake.x += flake.drift + Math.sin(flake.y * 0.015) * 0.35;

    if (flake.y > snowCanvas.height + 10) {
      flake.y = -10;
      flake.x = Math.random() * snowCanvas.width;
    }
    if (flake.x > snowCanvas.width + 10) flake.x = -10;
    if (flake.x < -10) flake.x = snowCanvas.width + 10;

    sCtx.beginPath();
    sCtx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    sCtx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
    sCtx.fill();
  }
  requestAnimationFrame(renderSnow);
}

window.addEventListener('resize', resizeSnowCanvas);
initSnow();
renderSnow();

//var
let catchAnim = null;
let catchTimerInterval = null;
let catchRunning = false;
let mugX = 230;
let catchScore = 0;
let catchLives = 3;
let catchTimeLeft = 45;
let items = [];

let isDrawing = false;
let frostingColor = '#ffffff';

let snowScore = 0;
let snowTime = 25;
let snowTimer = null;
let popTimer = null;
let activeMound = -1;

const icons = ['🐧', '🧣', '⛸️', '🎄', '🦌', '🧤', '⛄', '❄️'];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let lockBoard = false;
let memSeconds = 0;
let memTimerInterval = null;
let memStarted = false;

let flakeDrawing = false;
let flakeColor = '#ffffff';
let lastFlakePos = null;

let penguinAnim = null;
let penguinRunning = false;
let penguinY = 235;
let penguinVy = 0;
let penguinScore = 0;
let penguinBest = 0;
let penguinSpeed = 4.5;
let penguinObstacles = [];
let penguinFrame = 0;

let scrambleScore = 0;
let scrambleTime = 45;
let scrambleTimer = null;
let scrambleRunning = false;
let currentWordObj = null;

let rhythmAnim = null;
let rhythmTimerInterval = null;
let rhythmRunning = false;
let rhythmScore = 0;
let rhythmStreak = 0;
let rhythmTimeLeft = 30;
let rhythmTargets = [];
let rhythmPopups = [];
let rhythmSpawnTimer = 0;

//nav
const homeScreen = document.getElementById('homeScreen');
const arcadeSubtitle = document.getElementById('arcadeSubtitle');
const gameSections = document.querySelectorAll('.game-section');

function stopActiveGames() {
  catchRunning = false;
  cancelAnimationFrame(catchAnim);
  clearInterval(catchTimerInterval);

  clearInterval(snowTimer);
  clearInterval(popTimer);
  activeMound = -1;

  clearInterval(memTimerInterval);

  penguinRunning = false;
  cancelAnimationFrame(penguinAnim);

  scrambleRunning = false;
  clearInterval(scrambleTimer);

  rhythmRunning = false;
  cancelAnimationFrame(rhythmAnim);
  clearInterval(rhythmTimerInterval);
}

function openGame(gameId) {
  const targetSection = document.getElementById(gameId);
  if (!targetSection) return;
  stopActiveGames();
  if (homeScreen) homeScreen.classList.remove('active');
  gameSections.forEach((sec) => sec.classList.remove('active'));
  targetSection.classList.add('active');
  if (arcadeSubtitle) {
    arcadeSubtitle.textContent = 'Cozy winter arcade — use Back to Home anytime to switch games.';
  }
}

function goHome() {
  stopActiveGames();
  gameSections.forEach((sec) => sec.classList.remove('active'));
  if (homeScreen) homeScreen.classList.add('active');
  if (arcadeSubtitle) {
    arcadeSubtitle.textContent = 'Select a mini-game to play!';
  }
}

document.addEventListener('click', (e) => {
  const launcher = e.target.closest('.cozy-game-btn');
  if (launcher && launcher.dataset.game) {
    openGame(launcher.dataset.game);
    return;
  }

  const backBtn = e.target.closest('[data-back-home]');
  if (backBtn) {
    goHome();
  }
});

//Game 1
const catchCanvas = document.getElementById('catchCanvas');
const cCtx = catchCanvas ? catchCanvas.getContext('2d') : null;

function drawIdleCatcher() {
  if (!catchCanvas || !cCtx) return;
  cCtx.clearRect(0, 0, catchCanvas.width, catchCanvas.height);
  cCtx.font = '42px serif';
  cCtx.fillText('☕', mugX, catchCanvas.height - 16);
  cCtx.fillStyle = '#0c4a6e';
  cCtx.font = '600 18px sans-serif';
  cCtx.textAlign = 'center';
  cCtx.fillText('Press "Start / Restart" for a 45s round', catchCanvas.width / 2, catchCanvas.height / 2 - 10);
  cCtx.textAlign = 'left';
}

function updateCatchUI() {
  document.getElementById('catchScore').textContent = catchScore;
  document.getElementById('catchLives').textContent = Math.max(0, catchLives);
  document.getElementById('catchTime').textContent = Math.max(0, catchTimeLeft);
}

function endCatcherRound(reasonText) {
  if (!catchCanvas || !cCtx) return;
  catchRunning = false;
  cancelAnimationFrame(catchAnim);
  clearInterval(catchTimerInterval);
  cCtx.clearRect(0, 0, catchCanvas.width, catchCanvas.height);
  cCtx.font = '42px serif';
  cCtx.fillText('☕', mugX, catchCanvas.height - 16);

  cCtx.fillStyle = '#0c4a6e';
  cCtx.font = 'bold 24px sans-serif';
  cCtx.textAlign = 'center';
  cCtx.fillText(reasonText, catchCanvas.width / 2, catchCanvas.height / 2 - 16);
  cCtx.font = '600 19px sans-serif';
  cCtx.fillText(`Final Score: ${catchScore}`, catchCanvas.width / 2, catchCanvas.height / 2 + 18);
  cCtx.textAlign = 'left';
}

function startCatcher() {
  if (!catchCanvas || !cCtx) return;
  catchScore = 0;
  catchLives = 3;
  catchTimeLeft = 45;
  items = [];
  mugX = (catchCanvas.width - 50) / 2;
  catchRunning = true;
  updateCatchUI();

  cancelAnimationFrame(catchAnim);
  clearInterval(catchTimerInterval);

  catchTimerInterval = setInterval(() => {
    if (!catchRunning) return;
    catchTimeLeft--;
    updateCatchUI();
    if (catchTimeLeft <= 0) {
      endCatcherRound("Time's Up!");
    }
  }, 1000);

  loopCatcher();
}

document.getElementById('startCatcherBtn')?.addEventListener('click', startCatcher);

catchCanvas?.addEventListener('mousemove', (e) => {
  const rect = catchCanvas.getBoundingClientRect();
  const scaleX = catchCanvas.width / rect.width;
  mugX = Math.max(0, Math.min(catchCanvas.width - 55, (e.clientX - rect.left) * scaleX - 25));
});

window.addEventListener('keydown', (e) => {
  if (!catchRunning || !catchCanvas) return;
  if (e.key === 'ArrowLeft') mugX = Math.max(0, mugX - 28);
  if (e.key === 'ArrowRight') mugX = Math.min(catchCanvas.width - 55, mugX + 28);
});

function loopCatcher() {
  if (!catchRunning || !catchCanvas || !cCtx) return;
  cCtx.clearRect(0, 0, catchCanvas.width, catchCanvas.height);

  if (Math.random() < 0.032) {
    const types = [
      { icon: '🤍', points: 10, bad: false },
      { icon: '🤍', points: 10, bad: false },
      { icon: '⭐', points: 25, bad: false },
      { icon: '🧊', points: 0, bad: true }
    ];
    const pick = types[Math.floor(Math.random() * types.length)];
    items.push({
      x: Math.random() * (catchCanvas.width - 36) + 8,
      y: -16,
      speed: 2.2 + Math.random() * 1.8,
      ...pick
    });
  }

  cCtx.font = '42px serif';
  cCtx.fillText('☕', mugX, catchCanvas.height - 16);

  cCtx.font = '28px serif';
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.y += it.speed;
    cCtx.fillText(it.icon, it.x, it.y);

    const hitMug =
      it.y > catchCanvas.height - 56 &&
      it.y < catchCanvas.height - 10 &&
      it.x > mugX - 16 &&
      it.x < mugX + 48;

    if (hitMug) {
      if (it.bad) {
        catchLives--;
      } else {
        catchScore += it.points;
      }
      updateCatchUI();
      items.splice(i, 1);

      if (catchLives <= 0) {
        endCatcherRound('Out of Lives!');
        return;
      }
      continue;
    }

    if (it.y > catchCanvas.height + 24) {
      items.splice(i, 1);
    }
  }

  catchAnim = requestAnimationFrame(loopCatcher);
}

drawIdleCatcher();

//game 2
const cookieCanvas = document.getElementById('cookieCanvas');
const kCtx = cookieCanvas ? cookieCanvas.getContext('2d') : null;

function drawGingerbreadPath(ctx) {
  const cx = 210;
  ctx.beginPath();
  ctx.arc(cx, 88, 46, Math.PI * 0.72, Math.PI * 0.28, false);
  ctx.quadraticCurveTo(cx + 42, 134, cx + 106, 134);
  ctx.arc(cx + 106, 155, 21, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineTo(cx + 46, 176);
  ctx.lineTo(cx + 48, 314);
  ctx.arc(cx + 27, 314, 21, 0, Math.PI, false);
  ctx.lineTo(cx + 6, 246);
  ctx.quadraticCurveTo(cx, 238, cx - 6, 246);
  ctx.lineTo(cx - 6, 314);
  ctx.arc(cx - 27, 314, 21, 0, Math.PI, false);
  ctx.lineTo(cx - 46, 176);
  ctx.lineTo(cx - 106, 176);
  ctx.arc(cx - 106, 155, 21, Math.PI / 2, -Math.PI / 2, false);
  ctx.quadraticCurveTo(cx - 42, 134, cx - 29, 123);
  ctx.closePath();
}

function drawBaseCookie() {
  if (!cookieCanvas || !kCtx) return;
  kCtx.clearRect(0, 0, cookieCanvas.width, cookieCanvas.height);

  kCtx.save();
  kCtx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  kCtx.shadowBlur = 12;
  kCtx.shadowOffsetY = 6;
  kCtx.fillStyle = '#c87d44';
  drawGingerbreadPath(kCtx);
  kCtx.fill();
  kCtx.restore();

  kCtx.strokeStyle = '#8c4f24';
  kCtx.lineWidth = 5;
  kCtx.lineJoin = 'round';
  drawGingerbreadPath(kCtx);
  kCtx.stroke();

  kCtx.fillStyle = '#1e293b';
  kCtx.beginPath();
  kCtx.arc(193, 80, 5, 0, Math.PI * 2);
  kCtx.arc(227, 80, 5, 0, Math.PI * 2);
  kCtx.fill();

  kCtx.fillStyle = 'rgba(244, 63, 94, 0.35)';
  kCtx.beginPath();
  kCtx.arc(182, 92, 6, 0, Math.PI * 2);
  kCtx.arc(238, 92, 6, 0, Math.PI * 2);
  kCtx.fill();

  kCtx.strokeStyle = '#ffffff';
  kCtx.lineWidth = 3.5;
  kCtx.lineCap = 'round';
  kCtx.beginPath();
  kCtx.arc(210, 96, 13, 0.18 * Math.PI, 0.82 * Math.PI);
  kCtx.stroke();
}

document.querySelectorAll('.color-dot').forEach((dot) => {
  dot.addEventListener('click', () => {
    frostingColor = dot.dataset.color;
    document.querySelectorAll('.color-dot').forEach((d) => d.classList.remove('selected'));
    dot.classList.add('selected');
  });
});

document.getElementById('resetCookieBtn')?.addEventListener('click', drawBaseCookie);

document.getElementById('downloadCookieBtn')?.addEventListener('click', () => {
  if (!cookieCanvas) return;
  const link = document.createElement('a');
  link.download = 'winter-gingerbread.png';
  link.href = cookieCanvas.toDataURL('image/png');
  link.click();
});

cookieCanvas?.addEventListener('mousedown', (e) => {
  isDrawing = true;
  pipeFrosting(e);
});
cookieCanvas?.addEventListener('mousemove', pipeFrosting);
window.addEventListener('mouseup', () => {
  isDrawing = false;
});

function pipeFrosting(e) {
  if (!isDrawing || !cookieCanvas || !kCtx) return;
  const rect = cookieCanvas.getBoundingClientRect();
  const x = (e.clientX - rect.left) * (cookieCanvas.width / rect.width);
  const y = (e.clientY - rect.top) * (cookieCanvas.height / rect.height);
  kCtx.fillStyle = frostingColor;
  kCtx.beginPath();
  kCtx.arc(x, y, 6, 0, Math.PI * 2);
  kCtx.fill();
}

drawBaseCookie();

//game 3
const snowGrid = document.getElementById('snowGrid');

if (snowGrid) {
  for (let i = 0; i < 9; i++) {
    const mound = document.createElement('button');
    mound.type = 'button';
    mound.className = 'snow-mound';
    mound.textContent = '❄️';
    mound.addEventListener('click', () => hitMound(i, mound));
    snowGrid.appendChild(mound);
  }
}

function startSnowball() {
  clearInterval(snowTimer);
  clearInterval(popTimer);
  snowScore = 0;
  snowTime = 25;
  activeMound = -1;
  document.getElementById('snowScore').textContent = snowScore;
  document.getElementById('snowTime').textContent = snowTime;
  document.getElementById('snowEndBanner')?.classList.add('hidden');

  popTimer = setInterval(() => {
    const mounds = document.querySelectorAll('.snow-mound');
    mounds.forEach((m) => {
      m.textContent = '❄️';
      m.classList.remove('hit-flash');
    });
    activeMound = Math.floor(Math.random() * 9);
    if (mounds[activeMound]) {
      mounds[activeMound].textContent = Math.random() > 0.35 ? '⛄' : '🎁';
    }
  }, 750);

  snowTimer = setInterval(() => {
    snowTime--;
    document.getElementById('snowTime').textContent = snowTime;
    if (snowTime <= 0) {
      clearInterval(snowTimer);
      clearInterval(popTimer);
      activeMound = -1;
      document.querySelectorAll('.snow-mound').forEach((m) => {
        m.textContent = '❄️';
        m.classList.remove('hit-flash');
      });
      document.getElementById('snowFinalScore').textContent = snowScore;
      document.getElementById('snowEndBanner')?.classList.remove('hidden');
    }
  }, 1000);
}

document.getElementById('startSnowballBtn')?.addEventListener('click', startSnowball);
document.getElementById('snowPlayAgainBtn')?.addEventListener('click', startSnowball);

function hitMound(index, el) {
  if (index === activeMound) {
    const points = el.textContent === '🎁' ? 20 : 10;
    snowScore += points;
    document.getElementById('snowScore').textContent = snowScore;
    el.textContent = `+${points}`;
    el.classList.add('hit-flash');
    activeMound = -1;
  }
}

//game 4
function startMemTimer() {
  if (memStarted) return;
  memStarted = true;
  memTimerInterval = setInterval(() => {
    memSeconds++;
    document.getElementById('memTime').textContent = memSeconds;
  }, 1000);
}

function initMemory() {
  clearInterval(memTimerInterval);
  const grid = document.getElementById('memoryGrid');
  if (!grid) return;
  grid.innerHTML = '';
  flippedCards = [];
  matchedPairs = 0;
  moves = 0;
  memSeconds = 0;
  memStarted = false;
  lockBoard = false;

  document.getElementById('memMoves').textContent = moves;
  document.getElementById('memTime').textContent = memSeconds;
  document.getElementById('memPairs').textContent = matchedPairs;
  document.getElementById('memEndCard')?.classList.add('hidden');

  const deck = [...icons, ...icons].sort(() => Math.random() - 0.5);
  deck.forEach((icon) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'mem-card';
    card.dataset.icon = icon;
    card.textContent = '❄';
    card.addEventListener('click', () => flipCard(card));
    grid.appendChild(card);
  });
}

document.getElementById('shuffleMemoryBtn')?.addEventListener('click', initMemory);
document.getElementById('memPlayAgainBtn')?.addEventListener('click', initMemory);

function flipCard(card) {
  if (lockBoard || card.classList.contains('flipped') || card.classList.contains('matched')) return;

  startMemTimer();
  card.classList.add('flipped');
  card.textContent = card.dataset.icon;
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    document.getElementById('memMoves').textContent = moves;
    lockBoard = true;

    const [c1, c2] = flippedCards;
    if (c1.dataset.icon === c2.dataset.icon) {
      c1.classList.add('matched');
      c2.classList.add('matched');
      matchedPairs++;
      document.getElementById('memPairs').textContent = matchedPairs;
      flippedCards = [];
      lockBoard = false;

      if (matchedPairs === icons.length) {
        clearInterval(memTimerInterval);
        document.getElementById('memFinalMoves').textContent = moves;
        document.getElementById('memFinalTime').textContent = memSeconds;
        document.getElementById('memEndCard')?.classList.remove('hidden');
      }
    } else {
      setTimeout(() => {
        c1.classList.remove('flipped');
        c2.classList.remove('flipped');
        c1.textContent = '❄';
        c2.textContent = '❄';
        flippedCards = [];
        lockBoard = false;
      }, 750);
    }
  }
}

initMemory();

// game 5
const flakeCanvas = document.getElementById('flakeCanvas');
const fCtx = flakeCanvas ? flakeCanvas.getContext('2d') : null;

function initFlakeCanvas() {
  if (!flakeCanvas || !fCtx) return;
  fCtx.clearRect(0, 0, flakeCanvas.width, flakeCanvas.height);

  const cx = flakeCanvas.width / 2;
  const cy = flakeCanvas.height / 2;
  fCtx.save();
  fCtx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
  fCtx.lineWidth = 1;
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    fCtx.beginPath();
    fCtx.moveTo(cx, cy);
    fCtx.lineTo(cx + Math.cos(angle) * 185, cy + Math.sin(angle) * 185);
    fCtx.stroke();
  }
  fCtx.restore();
}

function getFlakeCoords(e) {
  const rect = flakeCanvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (flakeCanvas.width / rect.width),
    y: (e.clientY - rect.top) * (flakeCanvas.height / rect.height)
  };
}

function drawMirroredSnowflake(p1, p2) {
  if (!flakeCanvas || !fCtx) return;
  const cx = flakeCanvas.width / 2;
  const cy = flakeCanvas.height / 2;

  const dx1 = p1.x - cx;
  const dy1 = p1.y - cy;
  const dx2 = p2.x - cx;
  const dy2 = p2.y - cy;

  fCtx.save();
  fCtx.strokeStyle = flakeColor;
  fCtx.lineWidth = 3.5;
  fCtx.lineCap = 'round';
  fCtx.shadowColor = flakeColor;
  fCtx.shadowBlur = 6;

  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    const rx1 = cx + (dx1 * cos - dy1 * sin);
    const ry1 = cy + (dx1 * sin + dy1 * cos);
    const rx2 = cx + (dx2 * cos - dy2 * sin);
    const ry2 = cy + (dx2 * sin + dy2 * cos);

    fCtx.beginPath();
    fCtx.moveTo(rx1, ry1);
    fCtx.lineTo(rx2, ry2);
    fCtx.stroke();

    const mx1 = cx + (dx1 * cos + dy1 * sin);
    const my1 = cy + (dx1 * sin - dy1 * cos);
    const mx2 = cx + (dx2 * cos + dy2 * sin);
    const my2 = cy + (dx2 * sin - dy2 * cos);

    fCtx.beginPath();
    fCtx.moveTo(mx1, my1);
    fCtx.lineTo(mx2, my2);
    fCtx.stroke();
  }
  fCtx.restore();
}

flakeCanvas?.addEventListener('mousedown', (e) => {
  flakeDrawing = true;
  lastFlakePos = getFlakeCoords(e);
  drawMirroredSnowflake(lastFlakePos, lastFlakePos);
});

flakeCanvas?.addEventListener('mousemove', (e) => {
  if (!flakeDrawing || !lastFlakePos) return;
  const currentPos = getFlakeCoords(e);
  drawMirroredSnowflake(lastFlakePos, currentPos);
  lastFlakePos = currentPos;
});

window.addEventListener('mouseup', () => {
  flakeDrawing = false;
  lastFlakePos = null;
});

document.querySelectorAll('.flake-color').forEach((dot) => {
  dot.addEventListener('click', () => {
    flakeColor = dot.dataset.color;
    document.querySelectorAll('.flake-color').forEach((d) => d.classList.remove('selected'));
    dot.classList.add('selected');
  });
});

document.getElementById('clearFlakeBtn')?.addEventListener('click', initFlakeCanvas);

document.getElementById('saveFlakeBtn')?.addEventListener('click', () => {
  if (!flakeCanvas) return;
  const link = document.createElement('a');
  link.download = 'my-snowflake.png';
  link.href = flakeCanvas.toDataURL('image/png');
  link.click();
});

initFlakeCanvas();
//game 6
const penguinCanvas = document.getElementById('penguinCanvas');
const pCtx = penguinCanvas ? penguinCanvas.getContext('2d') : null;
const GROUND_Y = 235;

function drawIdlePenguin() {
  if (!penguinCanvas || !pCtx) return;
  pCtx.clearRect(0, 0, penguinCanvas.width, penguinCanvas.height);

  pCtx.fillStyle = '#bae6fd';
  pCtx.fillRect(0, GROUND_Y + 18, penguinCanvas.width, penguinCanvas.height - (GROUND_Y + 18));

  pCtx.font = '40px serif';
  pCtx.fillText('🐧', 65, GROUND_Y + 12);

  pCtx.fillStyle = '#0c4a6e';
  pCtx.font = '600 18px sans-serif';
  pCtx.textAlign = 'center';
  pCtx.fillText('Press "Start / Restart" to slide!', penguinCanvas.width / 2, 120);
  pCtx.textAlign = 'left';
}

function jumpPenguin() {
  if (!penguinRunning) return;
  if (penguinY >= GROUND_Y - 2) {
    penguinVy = -12.5;
  }
}

function startPenguin() {
  if (!penguinCanvas || !pCtx) return;
  penguinScore = 0;
  penguinSpeed = 4.5;
  penguinY = GROUND_Y;
  penguinVy = 0;
  penguinObstacles = [];
  penguinFrame = 0;
  penguinRunning = true;

  document.getElementById('penguinScore').textContent = penguinScore;
  cancelAnimationFrame(penguinAnim);
  loopPenguin();
}

document.getElementById('startPenguinBtn')?.addEventListener('click', startPenguin);
penguinCanvas?.addEventListener('mousedown', jumpPenguin);

window.addEventListener('keydown', (e) => {
  if (!penguinRunning) return;
  if (e.code === 'Space' || e.key === 'ArrowUp') {
    e.preventDefault();
    jumpPenguin();
  }
});

function loopPenguin() {
  if (!penguinRunning || !penguinCanvas || !pCtx) return;
  pCtx.clearRect(0, 0, penguinCanvas.width, penguinCanvas.height);
  penguinFrame++;

  pCtx.fillStyle = '#bae6fd';
  pCtx.fillRect(0, GROUND_Y + 18, penguinCanvas.width, penguinCanvas.height - (GROUND_Y + 18));
  pCtx.strokeStyle = '#38bdf8';
  pCtx.lineWidth = 3;
  pCtx.beginPath();
  pCtx.moveTo(0, GROUND_Y + 18);
  pCtx.lineTo(penguinCanvas.width, GROUND_Y + 18);
  pCtx.stroke();

  penguinVy += 0.65;
  penguinY += penguinVy;
  if (penguinY > GROUND_Y) {
    penguinY = GROUND_Y;
    penguinVy = 0;
  }

  pCtx.font = '40px serif';
  pCtx.fillText('🐧', 65, penguinY + 12);

  if (penguinFrame % 85 === 0) {
    const isFish = Math.random() < 0.35;
    penguinObstacles.push({
      x: penguinCanvas.width + 20,
      y: isFish ? GROUND_Y - 48 : GROUND_Y + 8,
      type: isFish ? 'fish' : 'ice',
      icon: isFish ? '🐟' : '🧊'
    });
  }

  pCtx.font = '30px serif';
  for (let i = penguinObstacles.length - 1; i >= 0; i--) {
    const obs = penguinObstacles[i];
    obs.x -= penguinSpeed;
    pCtx.fillText(obs.icon, obs.x, obs.y);

    const hit =
      obs.x < 98 &&
      obs.x > 52 &&
      Math.abs(penguinY - obs.y) < 34;

    if (hit) {
      if (obs.type === 'fish') {
        penguinScore += 15;
        document.getElementById('penguinScore').textContent = penguinScore;
        penguinObstacles.splice(i, 1);
        continue;
      } else {
        penguinRunning = false;
        if (penguinScore > penguinBest) {
          penguinBest = penguinScore;
          document.getElementById('penguinBest').textContent = penguinBest;
        }
        pCtx.fillStyle = '#0c4a6e';
        pCtx.font = 'bold 22px sans-serif';
        pCtx.textAlign = 'center';
        pCtx.fillText(`Bonked on Ice! Score: ${penguinScore}`, penguinCanvas.width / 2, 115);
        pCtx.textAlign = 'left';
        return;
      }
    }

    if (obs.x < -30) {
      if (obs.type === 'ice') {
        penguinScore += 5;
        document.getElementById('penguinScore').textContent = penguinScore;
        penguinSpeed = Math.min(9, penguinSpeed + 0.12);
      }
      penguinObstacles.splice(i, 1);
    }
  }

  penguinAnim = requestAnimationFrame(loopPenguin);
}

drawIdlePenguin();

//game 7
const winterWords = [
  { word: 'MITTENS', clue: 'Cozy knitwear that keeps your hands warm' },
  { word: 'BLIZZARD', clue: 'A heavy snowstorm with strong winds' },
  { word: 'GLACIER', clue: 'A massive slow-moving river of ice' },
  { word: 'SNOWMAN', clue: 'Built from three stacked snowballs with a carrot nose' },
  { word: 'ICICLE', clue: 'A hanging spike of frozen dripping water' },
  { word: 'HOTCOCOA', clue: 'Warm chocolate drink topped with marshmallows' },
  { word: 'SLED', clue: 'Used for sliding down snowy hills' },
  { word: 'PENGUIN', clue: 'A tuxedoed bird that loves icy waters' },
  { word: 'FROST', clue: 'Feathery ice crystals on a chilly morning window' },
  { word: 'FIREPLACE', clue: 'Crackling indoor spot to warm up after snow play' }
];

let usedWordIndices = [];

function scrambleString(str) {
  const arr = str.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const result = arr.join('');
  return result === str ? scrambleString(str) : result;
}

function nextScrambleWord() {
  if (usedWordIndices.length === winterWords.length) {
    usedWordIndices = [];
  }
  let idx;
  do {
    idx = Math.floor(Math.random() * winterWords.length);
  } while (usedWordIndices.includes(idx));

  usedWordIndices.push(idx);
  currentWordObj = winterWords[idx];
  document.getElementById('scrambledWord').textContent = scrambleString(currentWordObj.word);
  document.getElementById('scrambleClue').textContent = `Clue: ${currentWordObj.clue}`;
  document.getElementById('scrambleInput').value = '';
  document.getElementById('scrambleInput').focus();
}

function startScramble() {
  clearInterval(scrambleTimer);
  scrambleScore = 0;
  scrambleTime = 45;
  usedWordIndices = [];
  scrambleRunning = true;

  document.getElementById('scrambleScore').textContent = scrambleScore;
  document.getElementById('scrambleTime').textContent = scrambleTime;
  document.getElementById('scrambleFeedback').textContent = '';
  document.getElementById('scrambleEndCard')?.classList.add('hidden');

  const input = document.getElementById('scrambleInput');
  const submitBtn = document.getElementById('scrambleSubmitBtn');
  const skipBtn = document.getElementById('scrambleSkipBtn');
  input.disabled = false;
  submitBtn.disabled = false;
  skipBtn.disabled = false;

  nextScrambleWord();

  scrambleTimer = setInterval(() => {
    scrambleTime--;
    document.getElementById('scrambleTime').textContent = scrambleTime;
    if (scrambleTime <= 0) {
      clearInterval(scrambleTimer);
      scrambleRunning = false;
      input.disabled = true;
      submitBtn.disabled = true;
      skipBtn.disabled = true;
      document.getElementById('scrambleFinalScore').textContent = scrambleScore;
      document.getElementById('scrambleEndCard')?.classList.remove('hidden');
    }
  }, 1000);
}

document.getElementById('startScrambleBtn')?.addEventListener('click', startScramble);
document.getElementById('scramblePlayAgainBtn')?.addEventListener('click', startScramble);

document.getElementById('scrambleSkipBtn')?.addEventListener('click', () => {
  if (!scrambleRunning || !currentWordObj) return;
  document.getElementById('scrambleFeedback').textContent = `Skipped! The word was ${currentWordObj.word}.`;
  nextScrambleWord();
});

document.getElementById('scrambleForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!scrambleRunning || !currentWordObj) return;
  const input = document.getElementById('scrambleInput');
  const guess = input.value.trim().toUpperCase();

  if (guess === currentWordObj.word) {
    scrambleScore++;
    document.getElementById('scrambleScore').textContent = scrambleScore;
    document.getElementById('scrambleFeedback').textContent = `Nice! "${currentWordObj.word}" is right!`;
    nextScrambleWord();
  } else {
    document.getElementById('scrambleFeedback').textContent = 'Not quite — try again!';
    input.select();
  }
});

//game8
const rhythmCanvas = document.getElementById('rhythmCanvas');
const rCtx = rhythmCanvas ? rhythmCanvas.getContext('2d') : null;
const RHYTHM_INNER_RADIUS = 24;
const RHYTHM_START_RADIUS = 64;
const RHYTHM_EMOJIS = ['⛸️', '❄️', '⭐', '💠'];

function updateRhythmUI() {
  document.getElementById('rhythmScore').textContent = rhythmScore;
  document.getElementById('rhythmStreak').textContent = rhythmStreak;
  document.getElementById('rhythmTime').textContent = Math.max(0, rhythmTimeLeft);
}

function drawIdleRhythm() {
  if (!rhythmCanvas || !rCtx) return;
  rCtx.clearRect(0, 0, rhythmCanvas.width, rhythmCanvas.height);

  rCtx.save();
  rCtx.strokeStyle = 'rgba(2, 132, 199, 0.25)';
  rCtx.lineWidth = 2;
  rCtx.beginPath();
  rCtx.arc(rhythmCanvas.width / 2, rhythmCanvas.height / 2, 75, 0, Math.PI * 2);
  rCtx.stroke();
  rCtx.restore();

  rCtx.fillStyle = '#0c4a6e';
  rCtx.font = 'bold 20px sans-serif';
  rCtx.textAlign = 'center';
  rCtx.fillText('Press "Start Round" to skate to the beat!', rhythmCanvas.width / 2, rhythmCanvas.height / 2 - 8);
  rCtx.font = '600 15px sans-serif';
  rCtx.fillStyle = '#0369a1';
  rCtx.fillText('Tap targets when the ring meets the inner circle', rhythmCanvas.width / 2, rhythmCanvas.height / 2 + 20);
  rCtx.textAlign = 'left';
}

function spawnRhythmTarget() {
  if (!rhythmCanvas) return;
  const pad = 82;
  let x = 0;
  let y = 0;
  let tries = 0;

  do {
    x = pad + Math.random() * (rhythmCanvas.width - pad * 2);
    y = pad + Math.random() * (rhythmCanvas.height - pad * 2);
    tries++;
  } while (
    tries < 12 &&
    rhythmTargets.some((t) => Math.hypot(t.x - x, t.y - y) < 92)
  );

  rhythmTargets.push({
    x,
    y,
    ringRadius: RHYTHM_START_RADIUS,
    shrinkSpeed: 0.72 + Math.random() * 0.28,
    icon: RHYTHM_EMOJIS[Math.floor(Math.random() * RHYTHM_EMOJIS.length)]
  });
}

function endRhythmRound() {
  if (!rhythmCanvas || !rCtx) return;
  rhythmRunning = false;
  cancelAnimationFrame(rhythmAnim);
  clearInterval(rhythmTimerInterval);
  rhythmTargets = [];

  rCtx.clearRect(0, 0, rhythmCanvas.width, rhythmCanvas.height);
  rCtx.fillStyle = '#0c4a6e';
  rCtx.font = 'bold 24px sans-serif';
  rCtx.textAlign = 'center';
  rCtx.fillText("Time's Up!", rhythmCanvas.width / 2, rhythmCanvas.height / 2 - 14);
  rCtx.font = '600 18px sans-serif';
  rCtx.fillText(`Final Score: ${rhythmScore} · Best Streak: ${rhythmStreak}x`, rhythmCanvas.width / 2, rhythmCanvas.height / 2 + 18);
  rCtx.textAlign = 'left';
}

function startRhythm() {
  if (!rhythmCanvas || !rCtx) return;
  rhythmScore = 0;
  rhythmStreak = 0;
  rhythmTimeLeft = 30;
  rhythmTargets = [];
  rhythmPopups = [];
  rhythmSpawnTimer = 0;
  rhythmRunning = true;

  updateRhythmUI();
  spawnRhythmTarget();

  cancelAnimationFrame(rhythmAnim);
  clearInterval(rhythmTimerInterval);

  rhythmTimerInterval = setInterval(() => {
    if (!rhythmRunning) return;
    rhythmTimeLeft--;
    updateRhythmUI();
    if (rhythmTimeLeft <= 0) {
      endRhythmRound();
    }
  }, 1000);

  loopRhythm();
}

document.getElementById('startRhythmBtn')?.addEventListener('click', startRhythm);

rhythmCanvas?.addEventListener('mousedown', (e) => {
  if (!rhythmRunning || !rhythmCanvas) return;
  const rect = rhythmCanvas.getBoundingClientRect();
  const clickX = (e.clientX - rect.left) * (rhythmCanvas.width / rect.width);
  const clickY = (e.clientY - rect.top) * (rhythmCanvas.height / rect.height);

  for (let i = rhythmTargets.length - 1; i >= 0; i--) {
    const t = rhythmTargets[i];
    const dist = Math.hypot(clickX - t.x, clickY - t.y);
    if (dist <= t.ringRadius + 14) {
      const diff = Math.abs(t.ringRadius - RHYTHM_INNER_RADIUS);
      let label = 'Good +10';
      let pts = 10;
      let color = '#0284c7';

      if (diff <= 9) {
        label = 'Perfect! +25';
        pts = 25;
        color = '#0369a1';
      }

      rhythmStreak++;
      rhythmScore += pts;
      updateRhythmUI();

      rhythmPopups.push({
        x: t.x,
        y: t.y - 12,
        text: label,
        color,
        life: 32
      });

      rhythmTargets.splice(i, 1);
      return;
    }
  }
});

function loopRhythm() {
  if (!rhythmRunning || !rhythmCanvas || !rCtx) return;
  rCtx.clearRect(0, 0, rhythmCanvas.width, rhythmCanvas.height);

  // Subtle rink line
  rCtx.save();
  rCtx.strokeStyle = 'rgba(2, 132, 199, 0.22)';
  rCtx.lineWidth = 2;
  rCtx.beginPath();
  rCtx.arc(rhythmCanvas.width / 2, rhythmCanvas.height / 2, 75, 0, Math.PI * 2);
  rCtx.stroke();
  rCtx.restore();

  rhythmSpawnTimer++;
  if (rhythmSpawnTimer >= 44) {
    rhythmSpawnTimer = 0;
    spawnRhythmTarget();
  }

  for (let i = rhythmTargets.length - 1; i >= 0; i--) {
    const t = rhythmTargets[i];
    t.ringRadius -= t.shrinkSpeed;

    if (t.ringRadius < RHYTHM_INNER_RADIUS - 12) {
      rhythmStreak = 0;
      updateRhythmUI();
      rhythmPopups.push({
        x: t.x,
        y: t.y - 10,
        text: 'Miss!',
        color: '#be123c',
        life: 28
      });
      rhythmTargets.splice(i, 1);
      continue;
    }

    rCtx.beginPath();
    rCtx.arc(t.x, t.y, RHYTHM_INNER_RADIUS, 0, Math.PI * 2);
    rCtx.fillStyle = '#ffffff';
    rCtx.fill();
    rCtx.lineWidth = 3;
    rCtx.strokeStyle = '#0284c7';
    rCtx.stroke();

    const isSweetSpot = Math.abs(t.ringRadius - RHYTHM_INNER_RADIUS) <= 9;
    rCtx.beginPath();
    rCtx.arc(t.x, t.y, t.ringRadius, 0, Math.PI * 2);
    rCtx.lineWidth = 3;
    rCtx.strokeStyle = isSweetSpot ? '#0ea5e9' : '#38bdf8';
    rCtx.stroke();

    rCtx.font = '20px serif';
    rCtx.textAlign = 'center';
    rCtx.textBaseline = 'middle';
    rCtx.fillText(t.icon, t.x, t.y + 1);
  }

  for (let i = rhythmPopups.length - 1; i >= 0; i--) {
    const p = rhythmPopups[i];
    p.y -= 0.9;
    p.life--;
    rCtx.save();
    rCtx.globalAlpha = Math.max(0, p.life / 30);
    rCtx.fillStyle = p.color;
    rCtx.font = 'bold 14px sans-serif';
    rCtx.textAlign = 'center';
    rCtx.fillText(p.text, p.x, p.y);
    rCtx.restore();

    if (p.life <= 0) {
      rhythmPopups.splice(i, 1);
    }
  }

  rCtx.textAlign = 'left';
  rCtx.textBaseline = 'alphabetic';
  rhythmAnim = requestAnimationFrame(loopRhythm);
}

drawIdleRhythm();