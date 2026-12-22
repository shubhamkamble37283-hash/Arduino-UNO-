const pitchValue = document.querySelector("#pitchValue");
const rollValue = document.querySelector("#rollValue");
const motionValue = document.querySelector("#motionValue");
const motionState = document.querySelector("#motionState");
const board = document.querySelector("#board");
const statusDot = document.querySelector("#statusDot");
const statusText = document.querySelector("#statusText");
const liveLabel = document.querySelector("#liveLabel");
const connectButton = document.querySelector("#connectButton");
const demoButton = document.querySelector("#demoButton");

let serialPort = null;
let serialReader = null;
let demoTimer = null;
let serialText = "";

function updateValues(pitch, roll, acceleration) {
  pitchValue.textContent = `${pitch.toFixed(1)}°`;
  rollValue.textContent = `${roll.toFixed(1)}°`;
  motionValue.textContent = `${acceleration.toFixed(2)}g`;
  motionState.textContent = acceleration > 0.15 ? "In motion" : "Stable";
  board.style.transform = `rotateX(${54 + pitch * 0.22}deg) rotateZ(${-18 + roll * 0.45}deg)`;
}

function startDemo() {
  if (demoTimer) cancelAnimationFrame(demoTimer);
  let start = performance.now();

  function animate(now) {
    const t = (now - start) / 1000;
    const pitch = Math.sin(t * 0.82) * 38;
    const roll = Math.sin(t * 0.48 + 0.8) * 32;
    const acceleration = 0.02 + Math.abs(Math.sin(t * 1.5)) * 0.09;
    updateValues(pitch, roll, acceleration);
    demoTimer = requestAnimationFrame(animate);
  }
  demoTimer = requestAnimationFrame(animate);
  statusDot.classList.remove("online");
  statusText.textContent = "Demo mode";
  liveLabel.textContent = "LIVE DEMO";
}

async function connectArduino() {
  if (!("serial" in navigator)) {
    statusText.textContent = "Web Serial not supported";
    liveLabel.textContent = "USE CHROME / EDGE";
    alert("Open this app in Chrome or Edge on desktop to use Web Serial.");
    return;
  }

  try {
    serialPort = await navigator.serial.requestPort();
    await serialPort.open({ baudRate: 115200 });
    if (demoTimer) cancelAnimationFrame(demoTimer);
    statusDot.classList.add("online");
    statusText.textContent = "Arduino connected";
    liveLabel.textContent = "LIVE SENSOR";
    connectButton.textContent = "Connected";
    readSerial();
  } catch (error) {
    statusText.textContent = "Connection cancelled";
  }
}

async function readSerial() {
  const decoder = new TextDecoderStream();
  serialPort.readable.pipeTo(decoder.writable);
  serialReader = decoder.readable.getReader();

  try {
    while (true) {
      const { value, done } = await serialReader.read();
      if (done) break;
      serialText += value;
      const lines = serialText.split(/\r?\n/);
      serialText = lines.pop() || "";
      const latest = lines.at(-1);
      if (!latest) continue;

      const numbers = latest.match(/[-+]?\d*\.?\d+/g);
      if (!numbers || numbers.length < 3) continue;
      const pitch = Number(numbers[0]);
      const roll = Number(numbers[1]);
      const acceleration = Number(numbers[2]) || 0;
      updateValues(pitch, roll, acceleration);
    }
  } catch (error) {
    statusDot.classList.remove("online");
    statusText.textContent = "Sensor disconnected";
  }
}

connectButton.addEventListener("click", connectArduino);
demoButton.addEventListener("click", startDemo);
startDemo();
