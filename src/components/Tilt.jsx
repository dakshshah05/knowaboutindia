import { useRef } from 'react';

// Leans towards the pointer and moves a highlight across the surface.
export default function Tilt({ as: Tag = 'div', max = 9, className = '', children, ...rest }) {
  const ref = useRef(null);
  const set = (rx, ry) => {
    ref.current.style.setProperty('--rx', `${rx}deg`);
    ref.current.style.setProperty('--ry', `${ry}deg`);
  };
  const move = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = ref.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    set((0.5 - y) * max, (x - 0.5) * max);
    ref.current.style.setProperty('--gx', `${x * 100}%`);
    ref.current.style.setProperty('--gy', `${y * 100}%`);
  };
  return (
    <Tag ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={() => set(0, 0)} {...rest}>
      {children}
    </Tag>
  );
}
