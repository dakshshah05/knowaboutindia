const SPOKES = Array.from({ length: 24 }, (_, i) => i * 15);

// The 24-spoked Ashoka Chakra from the national flag.
export default function Chakra({ className, spokeClass }) {
  return (
    <svg viewBox="-100 -100 200 200" className={className} aria-hidden="true">
      <circle r="92" fill="none" stroke="currentColor" strokeWidth="9" />
      {SPOKES.map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0-14 3.2-48 0-88-3.2-48Z" fill="currentColor" className={spokeClass} style={{ '--i': i }} />
          <circle cy="-84" r="3.4" fill="currentColor" transform="rotate(7.5)" />
        </g>
      ))}
      <circle r="16" fill="currentColor" />
    </svg>
  );
}
