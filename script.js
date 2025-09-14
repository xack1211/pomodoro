// Pomodoro Flip Clock Script

const DEFAULTS = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60
};


let timer = DEFAULTS.pomodoro;
let interval = null;
let currentSession = 'pomodoro';
let isRunning = false;
let pomodoroCount = 0;
const pomodoroCountEl = document.getElementById('pomodoroCount');
const alarmSound = document.getElementById('alarmSound');

const sessionType = document.getElementById('sessionType');

const minTens = document.getElementById('minTens');
const minOnes = document.getElementById('minOnes');
const secTens = document.getElementById('secTens');
const secOnes = document.getElementById('secOnes');

function setFlipCard(card, value) {
  const front = card.querySelector('.flip-card-front');
  const back = card.querySelector('.flip-card-back');
  front.textContent = value;
  back.textContent = value;
}

function flipTo(card, newValue) {
  const front = card.querySelector('.flip-card-front');
  if (front.textContent === newValue) return;
  const back = card.querySelector('.flip-card-back');
  back.textContent = newValue;
  card.classList.add('flipping');
  setTimeout(() => {
    front.textContent = newValue;
    card.classList.remove('flipping');
  }, 700);
}

function pad(num) {
  return num.toString().padStart(2, '0');
}

function getDigits(time) {
  const min = Math.floor(time / 60);
  const sec = time % 60;
  const [mt, mo] = pad(min).split('');
  const [st, so] = pad(sec).split('');
  return { mt, mo, st, so };
}

function flip(card, newNum) {
  const top = card.querySelector('.top');
  const bottom = card.querySelector('.bottom');
  if (top.textContent === newNum) return;
  const oldNum = top.textContent;
  const flipElem = document.createElement('div');
  flipElem.className = 'top flip';
  flipElem.textContent = oldNum;
  card.appendChild(flipElem);
  setTimeout(() => {
    top.textContent = newNum;
    bottom.textContent = newNum;
    flipElem.remove();
  }, 700);
}

function updateClock(time, animate = true) {
  const { mt, mo, st, so } = getDigits(time);
  if (animate) {
    flipTo(minTens, mt);
    flipTo(minOnes, mo);
    flipTo(secTens, st);
    flipTo(secOnes, so);
  } else {
    setFlipCard(minTens, mt);
    setFlipCard(minOnes, mo);
    setFlipCard(secTens, st);
    setFlipCard(secOnes, so);
  }
}

function startTimer() {
  if (isRunning) return;
  isRunning = true;
  interval = setInterval(() => {
    if (timer > 0) {
      timer--;
      updateClock(timer);
    } else {
      clearInterval(interval);
      isRunning = false;
      alarmSound.currentTime = 0;
      alarmSound.play();
      handleSessionEnd();
    }
  }, 1000);
}

function handleSessionEnd() {
  if (currentSession === 'pomodoro') {
    pomodoroCount++;
    pomodoroCountEl.textContent = pomodoroCount;
    setSession('shortBreak', true);
  } else if (currentSession === 'shortBreak') {
    setSession('pomodoro', true);
  } else if (currentSession === 'longBreak') {
    setSession('pomodoro', true);
  }
}

function pauseTimer() {
  isRunning = false;
  clearInterval(interval);
}

function resetTimer() {
  pauseTimer();
  timer = DEFAULTS[currentSession];
  updateClock(timer, false);
}

function setSession(type, autoStart = false) {
  currentSession = type;
  sessionType.textContent =
    type === 'pomodoro' ? 'Pomodoro' : type === 'shortBreak' ? 'Short Break' : 'Long Break';
  timer = DEFAULTS[type];
  updateClock(timer, false);
  if (autoStart) {
    startTimer();
  } else {
    pauseTimer();
  }
}

document.getElementById('startBtn').onclick = startTimer;
document.getElementById('pauseBtn').onclick = pauseTimer;
document.getElementById('resetBtn').onclick = resetTimer;
document.getElementById('pomodoroBtn').onclick = () => setSession('pomodoro');
document.getElementById('shortBreakBtn').onclick = () => setSession('shortBreak');
document.getElementById('longBreakBtn').onclick = () => setSession('longBreak');

// Initialize
updateClock(timer, false);
pomodoroCountEl.textContent = pomodoroCount;
