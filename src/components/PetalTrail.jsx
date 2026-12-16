import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

const COLOURS = ['#e0245e', '#ff7a1a', '#fff3c4', '#d4500c'];
const rand = (n) => (Math.random() - 0.5) * n;

// Marigold petals shaken loose by the pointer. Mouse only, and off for reduced motion.
export default function PetalTrail() {
  const ref = useRef(null);
  const still = useReducedMotion();
  useEffect(() => {
    if (still || !matchMedia('(pointer: fine)').matches) return;
    const canvas = ref.current;
    const host = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    let petals = [];
    let frame = 0;
    let last = null;
    const size = () => {
      const d = Math.min(devicePixelRatio, 2);
      canvas.width = host.clientWidth * d;
      canvas.height = host.clientHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      petals = petals.filter((p) => (p.life -= 0.013) > 0);
      for (const p of petals) {
        p.vy += 0.035;
        p.x += p.vx + Math.sin(p.life * 9) * 0.5;
        p.y += p.vy;
        p.a += p.spin;
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.a);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r, p.r * 0.5, 0, 0, 7);
        ctx.fill();
        ctx.restore();
      }
      frame = petals.length ? requestAnimationFrame(draw) : 0;
    };
    const move = (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = host.getBoundingClientRect();
      const [x, y] = [e.clientX - b.left, e.clientY - b.top];
      if (last && Math.hypot(x - last[0], y - last[1]) < 26) return;
      last = [x, y];
      petals.push({ x, y, vx: rand(1.4), vy: Math.random() * 0.5, r: 4 + Math.random() * 5, a: rand(6), spin: rand(0.1), life: 1, c: COLOURS[Math.floor(Math.random() * COLOURS.length)] });
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const watch = new ResizeObserver(size);
    watch.observe(host);
    host.addEventListener('pointermove', move);
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
      host.removeEventListener('pointermove', move);
    };
  }, [still]);
  return <canvas ref={ref} className="petals" aria-hidden="true" />;
}
