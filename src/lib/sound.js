import { useSyncExternalStore } from 'react';
import { SOUNDS } from '../data/sounds.js';

// One player for the whole site. Nothing plays until someone asks for it. After that,
// each state they visit plays its own recording until they press pause.
let audio = null;
let wanted = false;
let now = { code: null, state: 'off' }; // off, wait, on, failed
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

export function play(code) {
  if (!audio) make();
  wanted = true;
  const { file, title } = SOUNDS[code];
  if (now.code !== code || now.state === 'failed') audio.src = file;
  set(code, 'wait');
  if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title, artist: 'Know About India' });
  // A second play() cuts off the first, which is not a failure.
  audio.play().catch((e) => e.name !== 'AbortError' && now.code === code && set(code, e.name === 'NotAllowedError' ? 'off' : 'failed'));
}

// `forget` is false when the reader only left the page, so the next state picks the music up again.
export function pause(forget = true) {
  if (forget) wanted = false;
  if (!audio || now.state === 'off') return;
  set(now.code, 'off');
  audio.pause();
}

export const carryOn = (code) => wanted && play(code);

export function useSound(code) {
  const s = useSyncExternalStore((f) => (heard.add(f), () => heard.delete(f)), () => now);
  const state = s.code === code ? s.state : 'off';
  return { state, toggle: () => (state === 'on' || state === 'wait' ? pause() : play(code)) };
}
