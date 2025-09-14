import './style.css';

const DEFAULTS = {
  pomodoro: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60
};

let timer: number = DEFAULTS.pomodoro;
let interval: number | null = null;
let currentSession: 'pomodoro' | 'shortBreak' | 'longBreak' = 'pomodoro';
let isRunning = false;
let pomodoroCount = 0;

const sessionType = document.getElementById('sessionType')!;
const minTens = document.getElementById('minTens')!;
const minOnes = document.getElementById('minOnes')!;
const secTens = document.getElementById('secTens')!;
const secOnes = document.getElementById('secOnes')!;
const pomodoroCountEl = document.getElementById('pomodoroCount')!;
const alarmSound = document.getElementById('alarmSound') as HTMLAudioElement;

function pad(num: number): string {
  return num.toString().padStart(2, '0');
}

function getDigits(time: number) {
  const min = Math.floor(time / 60);
  const sec = time % 60;
  const [mt, mo] = pad(min).split('');
  const [st, so] = pad(sec).split('');
  return { mt, mo, st, so };
}

function setFlipCard(card: HTMLElement, value: string) {
  const front = card.querySelector('.flip-card-front')! as HTMLElement;
  const back = card.querySelector('.flip-card-back')! as HTMLElement;
  front.textContent = value;
  back.textContent = value;
}

function flipTo(card: HTMLElement, newValue: string) {
  const front = card.querySelector('.flip-card-front')! as HTMLElement;
  if (front.textContent === newValue) return;
  const back = card.querySelector('.flip-card-back')! as HTMLElement;
  back.textContent = newValue;
  card.classList.add('flipping');
  setTimeout(() => {
    front.textContent = newValue;
    card.classList.remove('flipping');
  }, 700);
}

function updateClock(time: number, animate = true) {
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
  interval = window.setInterval(() => {
    if (timer > 0) {
      timer--;
      updateClock(timer);
    } else {
      if (interval) clearInterval(interval);
      isRunning = false;
      alarmSound.currentTime = 0;
      alarmSound.play();
      handleSessionEnd();
    }
  }, 1000);
}

function pauseTimer() {
  isRunning = false;
  if (interval) clearInterval(interval);
}

function resetTimer() {
  pauseTimer();
  timer = DEFAULTS[currentSession];
  updateClock(timer, false);
}

function handleSessionEnd() {
  if (currentSession === 'pomodoro') {
    pomodoroCount++;
    pomodoroCountEl.textContent = pomodoroCount.toString();
    setSession('shortBreak', true);
  } else if (currentSession === 'shortBreak') {
    setSession('pomodoro', true);
  } else if (currentSession === 'longBreak') {
    setSession('pomodoro', true);
  }
}

function setSession(type: 'pomodoro' | 'shortBreak' | 'longBreak', autoStart = false) {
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

(document.getElementById('startBtn') as HTMLButtonElement).onclick = startTimer;
(document.getElementById('pauseBtn') as HTMLButtonElement).onclick = pauseTimer;
(document.getElementById('resetBtn') as HTMLButtonElement).onclick = resetTimer;
(document.getElementById('pomodoroBtn') as HTMLButtonElement).onclick = () => setSession('pomodoro');
(document.getElementById('shortBreakBtn') as HTMLButtonElement).onclick = () => setSession('shortBreak');
(document.getElementById('longBreakBtn') as HTMLButtonElement).onclick = () => setSession('longBreak');

// Initialize
updateClock(timer, false);
pomodoroCountEl.textContent = pomodoroCount.toString();
