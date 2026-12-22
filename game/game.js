const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreLabel = document.getElementById("score");
const gyroButton = document.getElementById("gyroButton");
const restartButton = document.getElementById("restartButton");
const gameMessage = document.getElementById("gameMessage");

let width = 0;
let height = 0;
let pixelRatio = 1;
let score = 0;
let running = true;
let tiltX = 0;
let tiltY = 0;
const keys = new Set();

const player = { x: 0, y: 0, radius: 22, vx: 0, vy: 0 };
let targets = [];
let obstacles = [];

function resize() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * pixelRatio;
  canvas.height = height * pixelRatio;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  player.x = width / 2;
  player.y = height * 0.68;
}

function randomTarget() {
  return {
    x: 80 + Math.random() * Math.max(100, width - 160),
    y: 150 + Math.random() * Math.max(120, height - 280),
    radius: 12 + Math.random() * 5,
    spin: Math.random() * Math.PI
  };
}

function reset() {
  score = 0;
  running = true;
  player.x = width / 2;
  player.y = height * 0.68;
  player.vx = 0;
  player.vy = 0;
  targets = Array.from({ length: 5 }, randomTarget);
  obstacles = Array.from({ length: 4 }, () => ({
    x: 80 + Math.random() * Math.max(100, width - 160),
    y: 180 + Math.random() * Math.max(150, height - 320),
    radius: 24 + Math.random() * 18,
    spin: Math.random() * 4
  }));
  scoreLabel.textContent = "000";
  gameMessage.textContent = "Tilt or use arrow keys to move";
}

async function enableGyro() {
  try {
    if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      const permission = await DeviceOrientationEvent.requestPermission();
      if (permission !== "granted") throw new Error("Permission denied");
    }
    window.addEventListener("deviceorientation", onOrientation);
    gyroButton.textContent = "Gyro enabled";
  } catch (error) {
    gameMessage.textContent = "Gyroscope unavailable — keyboard active";
  }
}

function onOrientation(event) {
  tiltX = Math.max(-25, Math.min(25, event.gamma || 0)) / 25;
  tiltY = Math.max(-25, Math.min(25, (event.beta || 0) - 20)) / 25;
}

function update() {
  if (running) {
    let ax = tiltX;
    let ay = tiltY;
    if (keys.has("ArrowLeft") || keys.has("a")) ax -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) ax += 1;
    if (keys.has("ArrowUp") || keys.has("w")) ay -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) ay += 1;

    player.vx += ax * 0.38;
    player.vy += ay * 0.38;
    player.vx *= 0.94;
    player.vy *= 0.94;
    player.x += player.vx;
    player.y += player.vy;
    player.x = Math.max(player.radius, Math.min(width - player.radius, player.x));
    player.y = Math.max(100, Math.min(height - player.radius, player.y));

    for (let i = targets.length - 1; i >= 0; i--) {
      const target = targets[i];
      const dx = player.x - target.x;
      const dy = player.y - target.y;
      if (Math.hypot(dx, dy) < player.radius + target.radius) {
        targets.splice(i, 1);
        targets.push(randomTarget());
        score += 10;
        scoreLabel.textContent = String(score).padStart(3, "0");
      }
    }

    for (const obstacle of obstacles) {
      const dx = player.x - obstacle.x;
      const dy = player.y - obstacle.y;
      if (Math.hypot(dx, dy) < player.radius + obstacle.radius) {
        running = false;
        gameMessage.textContent = `Game over — ${score} points`;
      }
    }
  }
}

function drawGrid(time) {
  ctx.fillStyle = "#111219";
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(width / 2, height * 0.78);
  ctx.strokeStyle = "rgba(255,255,255,.07)";
  ctx.lineWidth = 1;
  for (let i = -10; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 70, 0);
    ctx.lineTo(i * 190, -height * 0.7);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const y = -(i * i * 7);
    ctx.beginPath();
    ctx.ellipse(0, y, 120 + i * 72, 18 + i * 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = "#7c67ff";
  ctx.beginPath();
  ctx.arc(width * 0.18, height * 0.22, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function draw(time) {
  drawGrid(time);

  for (const target of targets) {
    const pulse = 1 + Math.sin(time * 0.004 + target.spin) * 0.12;
    ctx.fillStyle = "#c8f04a";
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(200,240,74,.35)";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.radius * 1.8 * pulse, 0, Math.PI * 2);
    ctx.stroke();
  }

  for (const obstacle of obstacles) {
    ctx.save();
    ctx.translate(obstacle.x, obstacle.y);
    ctx.rotate(obstacle.spin + time * 0.00015);
    ctx.fillStyle = "#ff7638";
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = i * Math.PI / 3;
      const x = Math.cos(angle) * obstacle.radius;
      const y = Math.sin(angle) * obstacle.radius;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.vx * 0.04);
  ctx.fillStyle = "#f7f7f3";
  ctx.beginPath();
  ctx.arc(0, 0, player.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#17171a";
  ctx.beginPath();
  ctx.arc(-7, -3, 3, 0, Math.PI * 2);
  ctx.arc(7, -3, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function loop(time) {
  update();
  draw(time);
  requestAnimationFrame(loop);
}

window.addEventListener("resize", resize);
window.addEventListener("keydown", event => keys.add(event.key));
window.addEventListener("keyup", event => keys.delete(event.key));
gyroButton.addEventListener("click", enableGyro);
restartButton.addEventListener("click", reset);

resize();
reset();
requestAnimationFrame(loop);
