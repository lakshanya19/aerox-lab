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
        transform: `translate3d(${pos.x - (active ? 18 : 10)}px, ${pos.y - (active ? 18 : 10)}px, 0)`,
      }}
    >
      <div
        className={`rounded-full border transition-all duration-200 ${
          active
            ? 'w-9 h-9 border-[#FF5500] bg-[#FF5500]/15 scale-110'
            : 'w-5 h-5 border-white/40 bg-transparent'
        }`}
      />
    </div>
  );
};
