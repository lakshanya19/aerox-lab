import React, { useEffect, useState } from 'react';

export const CustomCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [active, setActive] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || reduced) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      setPos({ x: e.clientX, y: e.clientY });
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(target?.closest('button, a, input, select, [role="button"]'));
      setActive(interactive);
    };

    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 z-[9999] hidden lg:block transition-transform duration-75 ease-out"
      style={{
        transform: `translate3d(${pos.x - (active ? 14 : 8)}px, ${pos.y - (active ? 14 : 8)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-150 ${
          active ? 'w-7 h-7 border-[#0B0B0B]' : 'w-4 h-4 border-[#0B0B0B]/40'
        }`}
      />
    </div>
  );
};
