import { CONFIG, DAY_NAMES, LOGICAL_W, LOGICAL_H, MAX_LOVE_TOTAL } from './config.js';
import { freshState, loadState, saveState, resetSave, addLove, levelFor, endingFor, gradeFor } from './state.js';
import { scene, showHUD, hideHUD, toast } from './ui.js';
import { playScene } from './dialog.js';
import { showTitle } from './scenes/title.js';
import { showCharacterSelect } from './scenes/characterSelect.js';
import { showTutorial } from './scenes/story.js';
import { showWork } from './scenes/work.js';
import { showSaturday } from './scenes/saturday.js';
import { showSunday } from './scenes/sunday.js';
import { showCredits } from './scenes/ending.js';
import { startRunning } from './minigames/running.js';
import { startEating } from './minigames/eating.js';
import { getAudioSettings, setMuted, setVoiceVolume, unlockAudio, voice, playSfx } from './audio.js';

const host = scene();
const game = document.querySelector('#game');
const rotateOverlay = document.querySelector('#rotate-overlay');
const debugOn = new URLSearchParams(location.search).get('debug') === '1';
let state = loadState() || freshState();
let vars = null;
let phaseFrame = 0;
let miniCleanup = null;
let manualPaused = false;
let portrait = false;
let pageHidden = document.hidden;

window.__phipiwPaused = false;

const charName = id => id === 'phi' ? 'Phi' : 'Piw';
function makeVars() {
  const target = state.character === 'phi' ? 'piw' : 'phi';
  return {
    PLAYER: charName(state.character), TARGET: charName(target),
    PLAYER_ID: state.character, TARGET_ID: target,
  };
}
function persist() { saveState(state); }

function refreshScale() {
  const widthScale = window.innerWidth / LOGICAL_W;
  const heightScale = window.innerHeight / LOGICAL_H;
  const fit = Math.min(widthScale, heightScale);
  const integer = Math.floor(fit);
  const unused = fit > 0 ? (fit - integer) / fit : 0;
  const scale = unused < 0.12 && integer >= 1 ? integer : fit;
  document.documentElement.style.setProperty('--logical-scale', String(scale));
}

function syncPause() {
  const next = manualPaused || portrait || pageHidden;
  if (next === window.__phipiwPaused) return;
  window.__phipiwPaused = next;
  if (next) voice.stop();
  window.dispatchEvent(new CustomEvent('phipiw-pausechange', { detail: { paused: next } }));
}

function updateOrientation() {
  refreshScale();
  portrait = window.matchMedia('(orientation: portrait)').matches;
  rotateOverlay.classList.toggle('hidden', !portrait);
  syncPause();
}

window.addEventListener('resize', updateOrientation);
window.addEventListener('orientationchange', updateOrientation);
document.addEventListener('visibilitychange', () => {
  pageHidden = document.hidden;
  syncPause();
});
updateOrientation();

async function toggleFullscreen(event) {
  event?.stopPropagation();
  try {
    if (!document.fullscreenElement) await game.requestFullscreen();
    else await document.exitFullscreen();
    try { await screen.orientation?.lock?.('landscape'); } catch {}
  } catch {}
}
document.querySelector('#fullscreen-button').addEventListener('click', toggleFullscreen);
document.querySelector('#title-fullscreen-button').addEventListener('click', toggleFullscreen);

function updateMuteButtons() {
  const muted = getAudioSettings().muted;
  for (const button of [document.querySelector('#mute-button'), document.querySelector('#title-mute-button')]) {
    button.textContent = muted ? '🔇' : '🔊';
    button.setAttribute('aria-label', muted ? 'Suara mati, aktifkan suara' : 'Matikan suara');
  }
}
function toggleMute(event) {
  event.stopPropagation();
  setMuted(!getAudioSettings().muted);
  updateMuteButtons();
  unlockAudio();
}
document.querySelector('#mute-button').addEventListener('click', toggleMute);
document.querySelector('#title-mute-button').addEventListener('click', toggleMute);
updateMuteButtons();

function openPauseMenu() {
  if (host.querySelector('.pause-menu')) return;
  manualPaused = true;
  state.paused = true;
  persist();
  syncPause();
  const settings = getAudioSettings();
  const pause = document.createElement('div');
  pause.className = 'pause-menu';
  pause.innerHTML = `<div class="panel"><h2>PENGATURAN</h2><label for="voice-volume">Suara Bicara · ${Math.round(settings.voiceVolume * 100)}%</label><input id="voice-volume" type="range" min="0" max="100" value="${Math.round(settings.voiceVolume * 100)}"><div class="button-row"><button class="resume green">LANJUTKAN</button><button class="pause-mute secondary">${settings.muted ? 'AKTIFKAN SUARA' : 'MATIKAN SUARA'}</button><button class="reset-game red">ULANG DARI AWAL</button></div></div>`;
  game.append(pause);
  const range = pause.querySelector('#voice-volume');
  range.oninput = () => {
    setVoiceVolume(Number(range.value) / 100);
    pause.querySelector('label').textContent = `Suara Bicara · ${range.value}%`;
  };
  pause.querySelector('.resume').onclick = () => {
    pause.remove();
    manualPaused = false;
    state.paused = false;
    persist();
    syncPause();
    unlockAudio();
  };
  pause.querySelector('.pause-mute').onclick = () => {
    setMuted(!getAudioSettings().muted);
    updateMuteButtons();
    pause.querySelector('.pause-mute').textContent = getAudioSettings().muted ? 'AKTIFKAN SUARA' : 'MATIKAN SUARA';
  };
  pause.querySelector('.reset-game').onclick = () => {
    if (!confirm('Hapus progres dan mulai cerita dari awal?')) return;
    pause.remove();
    manualPaused = false;
    startNew();
  };
}
document.querySelector('#pause-button').addEventListener('click', openPauseMenu);

function randomDailyPay() {
  const steps = Math.floor((CONFIG.SALARY_MAX - CONFIG.SALARY_MIN) / CONFIG.SALARY_STEP);
  return CONFIG.SALARY_MIN + Math.floor(Math.random() * (steps + 1)) * CONFIG.SALARY_STEP;
}

function setupHud() { state.character ? showHUD(state) : hideHUD(); }
function stopTimers() {
  cancelAnimationFrame(phaseFrame);
  phaseFrame = 0;
  if (miniCleanup) { miniCleanup(); miniCleanup = null; }
}

function startNew() {
  stopTimers();
  resetSave();
  state = freshState();
  persist();
  renderSelect();
}

function boot() {
  state.paused = false;
  if (state.invalid) {
    state = freshState();
    showTitle(host, renderSelect, () => alert('Data simpanan tidak terbaca. Mulai permainan baru untuk melanjutkan.'));
    return;
  }
  if (state.character) {
    vars = makeVars();
    setupHud();
    if (state.phase === 'ending' && state.ending) { showEnding(state.ending); return; }
    if (state.phase === 'work') { startWork(); return; }
    if (state.phase === 'saturday') { renderSaturday(); return; }
    if (state.phase === 'sunday') { renderSunday(); return; }
    if (state.phase === 'minigame') { renderSaturday(); return; }
    if (state.phase === 'story' && state.storyId) {
      const prologs = ['prolog_p1', 'prolog_p2', 'prolog_p3', 'prolog_p4'];
      if (prologs.includes(state.storyId)) { playProlog(prologs.indexOf(state.storyId)); return; }
      playScene(state.storyId, { vars, onComplete: routeAfterStory });
      return;
    }
    beginWeek();
    return;
  }
  hideHUD();
  showTitle(host, renderSelect, state.history?.length ? () => { unlockAudio(); vars = makeVars(); routeResume(); } : null);
}

function routeResume() {
  setupHud();
  if (state.phase === 'work') startWork();
  else if (state.phase === 'saturday' || state.phase === 'minigame') renderSaturday();
  else if (state.phase === 'sunday') renderSunday();
  else if (state.phase === 'ending') showEnding(state.ending);
  else beginWeek();
}

function renderSelect() {
  hideHUD();
  showCharacterSelect(host, id => {
    unlockAudio();
    state = freshState();
    state.character = id;
    vars = makeVars();
    state.phase = 'story';
    persist();
    playProlog(0);
  });
}

function playProlog(index) {
  const ids = ['prolog_p1', 'prolog_p2', 'prolog_p3', 'prolog_p4'];
  if (index >= ids.length) {
    showTutorial(host, () => { state.phase = 'work'; state.workDay = 0; state.workPaidToday = false; persist(); beginWeek(); });
    return;
  }
  state.phase = 'story';
  state.storyId = ids[index];
  persist();
  playScene(ids[index], { vars, onComplete: () => playProlog(index + 1) });
}

function routeAfterStory() {
  const id = state.storyId;
  state.storyId = null;
  if (id === `ending_${state.ending}`) { showEnding(state.ending); return; }
  if (id?.startsWith('result_')) { state.phase = 'sunday'; persist(); renderSunday(); return; }
  if (id?.startsWith('sunday_')) { afterSunday(); return; }
  if (id?.startsWith('levelup_')) { beginWeek(); return; }
  if (id?.startsWith('month_')) { state.phase = 'work'; state.workDay = 0; state.workPaidToday = false; persist(); startWork(); return; }
  beginWeek();
}

function beginWeek() {
  if (state.month > CONFIG.TOTAL_MONTHS) { finishGame(); return; }
  state.phase = 'work';
  state.day = 'senin';
  state.workDay = 0;
  state.workPaidToday = false;
  state.weekDone = false;
  persist();
  if (state.week === 1) {
    state.storyId = `month_${state.month}`;
    state.phase = 'story';
    persist();
    playScene(state.storyId, { vars, onComplete: () => { state.storyId = null; state.phase = 'work'; persist(); startWork(); } });
  } else startWork();
}

function startWork() {
  stopTimers();
  state.phase = 'work';
  state.day = DAY_NAMES[state.workDay || 0].toLowerCase();
  let workScreen = showWork(host, state.character, state.workDay, openPauseMenu);
  setupHud();
  let elapsed = state.workDay * CONFIG.WORK_DAY_DURATION_MS;
  let holdElapsed = 0;
  let moneyElapsed = state.workPaidToday ? CONFIG.MONEY_COUNTUP_MS : 0;
  const fromMoney = state.workPaidToday ? state.money : state.money;
  let last = performance.now();
  let phase = state.workPaidToday ? 'payout' : 'work';

  if (state.workPaidToday) workScreen.label('Gaji pekan ini sudah dibayar.');
  else workScreen.label('Bekerja Senin sampai Jumat...');

  function paidToday() {
    if (state.workPaidToday) return;
    const oldMoney = state.money;
    const salary = randomDailyPay();
    state.money += salary;
    state.lifetimeMoney += salary;
    state.workPaidToday = true;
    moneyElapsed = 0;
    workScreen.label(`Jumat · Gaji pekan ini +Rp${salary.toLocaleString('id-ID')}`);
    workScreen.coin();
    toast(`GAJIAN JUMAT · +Rp${salary.toLocaleString('id-ID')}`);
    playSfx('coin');
    persist();
    workScreen.oldMoney = oldMoney;
    state.workDay = CONFIG.WORK_DAYS - 1;
    state.day = 'jumat';
    persist();
    showHUD(state);
    phase = 'payout';
  }

  function nextDay() {
    if (state.workDay >= CONFIG.WORK_DAYS - 1) {
      state.day = 'sabtu';
      state.workDay = 0;
      state.workPaidToday = false;
      state.phase = 'saturday';
      persist();
      phase = 'weekend';
      holdElapsed = 0;
      workScreen.label('Akhir pekan!');
      return;
    }
    state.workDay++;
    state.day = DAY_NAMES[state.workDay].toLowerCase();
    state.workPaidToday = false;
    elapsed = 0;
    holdElapsed = 0;
    moneyElapsed = 0;
    phase = 'work';
    persist();
    showHUD(state);
    workScreen = showWork(host, state.character, state.workDay, openPauseMenu);
    workScreen.label('Bekerja...');
  }

  function tick(now) {
    if (state.phase !== 'work' && phase !== 'weekend') return;
    const delta = Math.min(100, Math.max(0, now - last));
    last = now;
    if (!window.__phipiwPaused && !document.hidden) {
      if (phase === 'work') {
        const weekDuration = CONFIG.WORK_DAY_DURATION_MS * CONFIG.WORK_DAYS;
        elapsed = Math.min(weekDuration, elapsed + delta);
        state.workDay = Math.min(CONFIG.WORK_DAYS - 1, Math.floor(elapsed / CONFIG.WORK_DAY_DURATION_MS));
        state.day = DAY_NAMES[state.workDay].toLowerCase();
        workScreen.progress(elapsed / weekDuration);
        showHUD(state);
        if (elapsed >= weekDuration) paidToday();
      } else if (phase === 'payout') {
        holdElapsed += delta;
        moneyElapsed = Math.min(CONFIG.MONEY_COUNTUP_MS, moneyElapsed + delta);
        const start = workScreen.oldMoney ?? fromMoney;
        const ratio = Math.min(1, moneyElapsed / CONFIG.MONEY_COUNTUP_MS);
        document.querySelector('#money').textContent = `Rp ${Math.round(start + (state.money - start) * ratio).toLocaleString('id-ID')}`;
        if (holdElapsed >= CONFIG.SALARY_PAYOUT_HOLD_MS) nextDay();
      } else if (phase === 'weekend') {
        holdElapsed += delta;
        if (holdElapsed >= 850) { renderSaturday(); return; }
      }
    }
    phaseFrame = requestAnimationFrame(tick);
  }
  phaseFrame = requestAnimationFrame(tick);
}

function renderSaturday() {
  stopTimers();
  state.phase = 'saturday';
  state.day = 'sabtu';
  persist();
  setupHud();
  showSaturday(host, runGame, state.history.filter(entry => entry.month === state.month && entry.week === state.week && entry.game).length);
}

function runGame(gameName) {
  const gamesPlayed = state.history.filter(entry => entry.month === state.month && entry.week === state.week && entry.game).length;
  if (gamesPlayed >= CONFIG.SATURDAY_GAMES_PER_DAY || state.phase === 'minigame' || (gameName === 'running' && state.history.some(entry => entry.month === state.month && entry.week === state.week && entry.game === 'running')) || (gameName === 'eating' && state.history.some(entry => entry.month === state.month && entry.week === state.week && entry.game === 'eating'))) return;
  unlockAudio();
  state.phase = 'minigame';
  persist();
  showCountdown(gameName, () => {
    const onExit = () => { stopTimers(); state.phase = 'saturday'; persist(); renderSaturday(); };
    if (gameName === 'running') miniCleanup = startRunning(host, { character: state.character, month: state.month, onFinish: amount => onMiniResult(gameName, amount), onExit });
    else miniCleanup = startEating(host, { character: state.character, month: state.month, onFinish: amount => onMiniResult(gameName, amount), onExit });
  });
}

function showCountdown(gameName, done) {
  let count = CONFIG.COUNTDOWN.START;
  let last = performance.now();
  let elapsed = 0;
  const names = { running: 'RUNNING GAME', eating: 'EATING GAME' };
  function paint() {
    host.innerHTML = `<div class="screen-content"><small>SABTU · ${names[gameName]}</small><div class="panel"><h2>${count > 0 ? count : 'MULAI!'}</h2><p>${gameName === 'running' ? 'Tap layar atau tekan Space untuk lompat.' : 'Tap atau tekan Space saat item berada di zona hijau.'}</p></div></div>`;
  }
  paint();
  function tick(now) {
    if (window.__phipiwPaused || document.hidden) { last = now; phaseFrame = requestAnimationFrame(tick); return; }
    elapsed += Math.min(100, now - last);
    last = now;
    if (elapsed >= CONFIG.COUNTDOWN.STEP_MS) {
      elapsed = 0;
      count--;
      if (count < 0) { phaseFrame = 0; setTimeout(done, CONFIG.COUNTDOWN.GO_DELAY_MS); return; }
      paint();
    }
    phaseFrame = requestAnimationFrame(tick);
  }
  phaseFrame = requestAnimationFrame(tick);
}

function onMiniResult(gameName, raw) {
  miniCleanup = null;
  const gamesPlayed = state.history.filter(entry => entry.month === state.month && entry.week === state.week && entry.game).length;
  if (gamesPlayed >= CONFIG.SATURDAY_GAMES_PER_DAY) return;
  const earned = Math.min(CONFIG.SATURDAY_MAX_LOVE, Math.max(0, raw));
  const oldLevel = levelFor(state);
  addLove(state, earned);
  const newLevel = levelFor(state);
  state.history.push({ month: state.month, week: state.week, game: gameName, earned, grade: gradeFor(earned), pack: null });
  state.phase = 'story';
  state.storyId = `result_${gameName}_${gradeFor(earned)}`;
  persist();
  showHUD(state);
  playScene(state.storyId, { vars, onComplete: () => {
    state.storyId = null;
    state.phase = 'saturday';
    state.levelPending = newLevel > oldLevel ? newLevel : 0;
    persist();
    const totalGames = state.history.filter(entry => entry.month === state.month && entry.week === state.week && entry.game).length;
    if (totalGames >= CONFIG.SATURDAY_GAMES_PER_DAY) renderSunday();
    else renderSaturday();
  } });
}

function renderSunday() {
  stopTimers();
  state.phase = 'sunday';
  state.day = 'minggu';
  persist();
  setupHud();
  showSunday(host, state, choosePack);
}

function choosePack(id) {
  const lastEntry = [...state.history].reverse().find(entry => entry.month === state.month && entry.week === state.week && entry.game === null);
  if (lastEntry) return;
  const oldLevel = levelFor(state);
  let love = 0;
  let packId = null;
  if (!id || id === 'none') return;
  {
    const pack = CONFIG.SUNDAY_PACKS.find(item => item.id === id);
    if (!pack || state.money < pack.price) return;
    state.money -= pack.price;
    love = pack.love;
    packId = id;
  }
  addLove(state, love);
  const current = [...state.history].reverse().find(entry => entry.month === state.month && entry.week === state.week);
  if (current) current.pack = packId;
  else state.history.push({ month: state.month, week: state.week, game: null, earned: love, grade: null, pack: packId });
  state.day = 'senin';
  state.phase = 'story';
  state.weekDone = true;
  state.pendingLevel = levelFor(state) > oldLevel ? levelFor(state) : state.levelPending || 0;
  state.levelPending = 0;
  state.storyId = `sunday_${packId || 'none'}`;
  persist();
  showHUD(state);
  playScene(state.storyId, { vars, onComplete: () => {
    if (state.pendingLevel > 0) {
      const level = state.pendingLevel;
      state.pendingLevel = 0;
      state.phase = 'story';
      state.storyId = `levelup_${level}`;
      persist();
      playScene(state.storyId, { vars, onComplete: afterSunday });
    } else afterSunday();
  } });
}

function afterSunday() {
  state.storyId = null;
  const level = state.pendingLevel || 0;
  state.pendingLevel = 0;
  if (state.month >= CONFIG.TOTAL_MONTHS && state.week >= CONFIG.WEEKS_PER_MONTH) { finishGame(); return; }
  advanceWeek();
  persist();
  if (level > 0) {
    state.phase = 'story';
    state.storyId = `levelup_${level}`;
    persist();
    playScene(state.storyId, { vars, onComplete: () => { state.storyId = null; beginWeek(); } });
  } else beginWeek();
}

function advanceWeek() {
  state.week++;
  if (state.week > CONFIG.WEEKS_PER_MONTH) { state.week = 1; state.month++; }
  state.day = 'senin';
  state.workDay = 0;
  state.workPaidToday = false;
  state.weekDone = false;
}

function finishGame() {
  const ending = endingFor(state);
  state.ending = ending;
  state.finalLevel = levelFor(state);
  state.endingsUnlocked = [...new Set([...state.endingsUnlocked, ending])];
  state.phase = 'story';
  state.storyId = `ending_${ending}`;
  persist();
  playScene(state.storyId, { vars, onComplete: () => showEnding(ending) });
}

function showEnding(ending) {
  state.phase = 'ending';
  state.ending = ending;
  persist();
  setupHud();
  showCredits(host, ending, state, startNew, () => {
    const available = state.endingsUnlocked.filter(item => item !== ending);
    alert(available.length ? `Ending yang sudah terbuka: ${available.join(', ')}` : 'Selesaikan cerita lagi dengan pilihan berbeda untuk membuka ending lain.');
  });
}

function openForcedEnding(ending) {
  state.ending = ending;
  state.phase = 'story';
  state.storyId = `ending_${ending}`;
  persist();
  playScene(state.storyId, { vars, onComplete: () => showEnding(ending) });
}

function setupDebug() {
  const box = document.querySelector('#debug');
  if (!debugOn) return;
  box.classList.remove('hidden');
  function paint() {
    box.innerHTML = `<b>DEBUG · MAX ${MAX_LOVE_TOTAL} · AMBANG ${Math.round(MAX_LOVE_TOTAL * CONFIG.ENDING_THRESHOLDS.teman)} / ${Math.round(MAX_LOVE_TOTAL * CONFIG.ENDING_THRESHOLDS.gebetan)} / ${Math.round(MAX_LOVE_TOTAL * CONFIG.ENDING_THRESHOLDS.happy)} · ${(state.love / MAX_LOVE_TOTAL).toFixed(3)}</b><div><button data-do="skip">SKIP</button><button data-do="week">MINGGU</button><button data-do="love">LOVE</button><button data-do="money">UANG</button></div><div>${['happy', 'gebetan', 'teman', 'kenalan'].map(ending => `<button data-ending="${ending}">${ending}</button>`).join('')}</div>`;
    box.querySelector('[data-do="skip"]').onclick = () => {
      if (state.phase === 'work') { state.workDay = CONFIG.WORK_DAYS - 1; state.workPaidToday = true; state.money += CONFIG.SALARY_MIN; state.lifetimeMoney += CONFIG.SALARY_MIN; persist(); beginWeek(); }
      else if (state.phase === 'saturday') runGame('eating');
      else if (state.phase === 'sunday') choosePack('none');
      else beginWeek();
    };
    box.querySelector('[data-do="week"]').onclick = () => {
      const total = CONFIG.TOTAL_MONTHS * CONFIG.WEEKS_PER_MONTH;
      const week = Number(prompt(`Lompat ke minggu (1–${total}):`, '1'));
      if (Number.isFinite(week) && week >= 1 && week <= total) {
        state.month = Math.ceil(week / CONFIG.WEEKS_PER_MONTH);
        state.week = ((week - 1) % CONFIG.WEEKS_PER_MONTH) + 1;
        state.phase = 'work'; state.weekDone = false; state.workDay = 0; state.workPaidToday = false; beginWeek();
      }
    };
    box.querySelector('[data-do="love"]').onclick = () => { state.love = Math.max(0, Math.min(MAX_LOVE_TOTAL, Number(prompt('Jumlah love:', state.love)) || 0)); persist(); showHUD(state); paint(); };
    box.querySelector('[data-do="money"]').onclick = () => { state.money = Math.max(0, Number(prompt('Jumlah uang:', state.money)) || 0); persist(); showHUD(state); paint(); };
    box.querySelectorAll('[data-ending]').forEach(button => { button.onclick = () => openForcedEnding(button.dataset.ending); });
  }
  paint();
}

setupDebug();
boot();
