const snowCanvas = document.getElementById('snowCanvas');
const sCtx = snowCanvas.getContext('2d');
let snowflakes = [];

function resizeSnowCanvas() {
  snowCanvas.width = window.innerWidth;
  snowCanvas.height = window.innerHeight;
}

function initSnow() {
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
}

function openGame(gameId) {
  stopActiveGames();
  homeScreen.classList.remove('active');
  gameSections.forEach((sec) => sec.classList.remove('active'));
  document.getElementById(gameId).classList.add('active');
  arcadeSubtitle.textContent = 'Frosted arcade hub — use Back to Home anytime to switch games.';
}

function goHome() {
  stopActiveGames();
  gameSections.forEach((sec) => sec.classList.remove('active'));
  homeScreen.classList.add('active');
  arcadeSubtitle.textContent = 'Choose a winter mini-game to start playing.';
}

document.querySelectorAll('.launcher-card').forEach((card) => {
  card.addEventListener('click', () => openGame(card.dataset.game));
});

document.querySelectorAll('[data-back-home]').forEach((btn) => {
  btn.addEventListener('click', goHome);
});

//game 1
const catchCanvas = document.getElementById('catchCanvas');
const cCtx = catchCanvas.getContext('2d');
let catchAnim = null;
let catchTimerInterval = null;
let catchRunning = false;
let mugX = 230;
let catchScore = 0;
let catchLives = 3;
let catchTimeLeft = 45;
let items = [];

function drawIdleCatcher() {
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

document.getElementById('startCatcherBtn').addEventListener('click', startCatcher);

catchCanvas.addEventListener('mousemove', (e) => {
  const rect = catchCanvas.getBoundingClientRect();
  const scaleX = catchCanvas.width / rect.width;
  mugX = Math.max(0, Math.min(catchCanvas.width - 55, (e.clientX - rect.left) * scaleX - 25));
});

window.addEventListener('keydown', (e) => {
  if (!catchRunning) return;
  if (e.key === 'ArrowLeft') mugX = Math.max(0, mugX - 28);
  if (e.key === 'ArrowRight') mugX = Math.min(catchCanvas.width - 55, mugX + 28);
});

function loopCatcher() {
  if (!catchRunning) return;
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
const kCtx = cookieCanvas.getContext('2d');
let isDrawing = false;
let frostingColor = '#ffffff';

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

document.getElementById('resetCookieBtn').addEventListener('click', drawBaseCookie);

document.getElementById('downloadCookieBtn').addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'winter-gingerbread.png';
  link.href = cookieCanvas.toDataURL('image/png');
  link.click();
});

cookieCanvas.addEventListener('mousedown', (e) => {
  isDrawing = true;
  pipeFrosting(e);
});
cookieCanvas.addEventListener('mousemove', pipeFrosting);
window.addEventListener('mouseup', () => {
  isDrawing = false;
});

function pipeFrosting(e) {
  if (!isDrawing) return;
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
let snowScore = 0;
let snowTime = 25;
let snowTimer = null;
let popTimer = null;
let activeMound = -1;

for (let i = 0; i < 9; i++) {
  const mound = document.createElement('button');
  mound.type = 'button';
  mound.className = 'snow-mound';
  mound.textContent = '❄️';
  mound.addEventListener('click', () => hitMound(i, mound));
  snowGrid.appendChild(mound);
}

function startSnowball() {
  clearInterval(snowTimer);
  clearInterval(popTimer);
  snowScore = 0;
  snowTime = 25;
  activeMound = -1;
  document.getElementById('snowScore').textContent = snowScore;
  document.getElementById('snowTime').textContent = snowTime;
  document.getElementById('snowEndBanner').classList.add('hidden');

  popTimer = setInterval(() => {
    const mounds = document.querySelectorAll('.snow-mound');
    mounds.forEach((m) => {
      m.textContent = '❄️';
      m.classList.remove('hit-flash');
    });
    activeMound = Math.floor(Math.random() * 9);
    mounds[activeMound].textContent = Math.random() > 0.35 ? '⛄' : '🎁';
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
      document.getElementById('snowEndBanner').classList.remove('hidden');
    }
  }, 1000);
}

document.getElementById('startSnowballBtn').addEventListener('click', startSnowball);
document.getElementById('snowPlayAgainBtn').addEventListener('click', startSnowball);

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


const icons = ['🐧', '🧣', '⛸️', '🎄', '🦌', '🧤', '⛄', '❄️'];
let flippedCards = [];
let matchedPairs = 0;
let moves = 0;
let lockBoard = false;
let memSeconds = 0;
let memTimerInterval = null;
let memStarted = false;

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
  document.getElementById('memEndCard').classList.add('hidden');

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

document.getElementById('shuffleMemoryBtn').addEventListener('click', initMemory);
document.getElementById('memPlayAgainBtn').addEventListener('click', initMemory);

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
        document.getElementById('memEndCard').classList.remove('hidden');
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