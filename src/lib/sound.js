import { useSyncExternalStore } from 'react';
import { SOUNDS } from '../data/sounds.js';

// One player for the whole site. A state's recording starts when its page opens.
// Browsers refuse that until the visitor has clicked, tapped or pressed a key somewhere
// on the site, so on a first visit it starts at that moment. Pausing is remembered.
let audio = null;
let wanted = true;
try { wanted = localStorage.getItem('sound') !== 'off'; } catch { /* private browsing */ }
let now = { code: null, state: 'off' }; // off, wait, on, blocked, failed
const heard = new Set();

function set(code, state) {
  now = { code, state };
  heard.forEach((f) => f());
}

function make() {
  audio = new Audio();
  audio.preload = 'none';
  audio.addEventListener('loadedmetadata', () => { audio.currentTime = SOUNDS[now.code].from; });
  audio.addEventListener('playing', () => set(now.code, 'on'));
  audio.addEventListener('waiting', () => now.state === 'on' && set(now.code, 'wait'));
  audio.addEventListener('pause', () => ['on', 'wait'].includes(now.state) && !audio.ended && set(now.code, 'off'));
  audio.addEventListener('ended', () => {
    audio.currentTime = SOUNDS[now.code].from;
    audio.play().catch(() => {});
  });
  audio.addEventListener('error', () => now.state !== 'off' && set(now.code, 'failed'));
}

function want(on) {
  wanted = on;
  try { localStorage.setItem('sound', on ? 'on' : 'off'); } catch { /* not remembered */ }
}

// The sound buttons do their own work, so a press on one of them isn't also a start signal.
const GESTURES = ['click', 'keydown', 'touchend'];
const begin = (e) => now.state === 'blocked' && !e.target.closest?.('.sound-pill, .sound-switch, .listen-play') && play(now.code);
const arm = (on) => GESTURES.forEach((g) => window[on ? 'addEventListener' : 'removeEventListener'](g, begin, true));

export function play(code) {
  if (!audio) make();
  const { file, title } = SOUNDS[code];
  if (now.code !== code || now.state === 'failed') audio.src = file;
  set(code, 'wait');
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: location.hash.startsWith('#/quiz') ? 'Which state is this?' : title, artist: 'Know About India' });
  // A second play() cuts off the first, which is not a failure.
  audio.play().then(() => arm(false), (e) => {
    if (e.name === 'AbortError' || now.code !== code || now.state === 'off') return;
    set(code, e.name === 'NotAllowedError' ? 'blocked' : 'failed');
    if (now.state === 'blocked') arm(true);
  });
}

// `mute` is false when the reader only left the page or opened a film, so the next state still plays.
export function pause(mute = true) {
  if (mute) want(false);
  arm(false);
  if (!audio || now.state === 'off') return;
  set(now.code, 'off');
  audio.pause();
}

export const carryOn = (code) => wanted && play(code);

export function useSound(code) {
  const s = useSyncExternalStore((f) => (heard.add(f), () => heard.delete(f)), () => now);
  const state = s.code === code ? s.state : 'off';
  const toggle = () => {
    if (state === 'on' || state === 'wait') return pause();
    want(true);
    play(code);
  };
  return { state, toggle };
}
