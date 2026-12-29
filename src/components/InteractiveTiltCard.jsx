import React, { useRef, useState } from 'react';

export function InteractiveTiltCard({ children, className = '', maxTilt = 6 }) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});
  const handleMove = (e) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches) return;
    const el = cardRef.current; if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setStyle({ transform: `perspective(1100px) rotateX(${((0.5 - py) * maxTilt * 2).toFixed(2)}deg) rotateY(${((px - 0.5) * maxTilt * 2).toFixed(2)}deg)`, '--mx': `${(px * 100).toFixed(1)}%`, '--my': `${(py * 100).toFixed(1)}%` });
  };
  return (
    <div ref={cardRef} onPointerMove={handleMove} onPointerLeave={() => setStyle({ transform: 'perspective(1100px) rotateX(0deg) rotateY(0deg)' })} style={{ ...style, transition: 'transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)', transformStyle: 'preserve-3d' }} className={`relative overflow-hidden ${className}`}>
      {children}
    </div>
  );
}
