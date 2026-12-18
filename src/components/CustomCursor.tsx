import { useEffect, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export function CustomCursor() {
  const prefersReduced = usePrefersReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [cursorLabel, setCursorLabel] = useState<string>('');
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);

    let frameId = 0;
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest<HTMLElement>('[data-cursor], a, button, input, textarea, select');
      if (interactive) {
        setIsHovering(true);
        setCursorLabel(interactive.dataset.cursor ?? '');
      } else {
        setIsHovering(false);
        setCursorLabel('');
      }
    };

    const onMouseLeave = () => setVisible(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      setPos({ x: currentX, y: currentY });
      frameId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.cancelAnimationFrame(frameId);
    };
  }, [prefersReduced]);

  if (!enabled || !visible) return null;

  const hasLabel = cursorLabel.length > 0;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 hidden lg:block"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
    >
      <div
        className={`-translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border transition-all duration-200 ${
          hasLabel
            ? 'h-14 w-14 border-[#F2D34F] bg-[#F2D34F]/15 backdrop-blur-xs'
            : isHovering
              ? 'h-10 w-10 border-[#F2D34F]/80 bg-[#F2D34F]/10'
              : 'h-6 w-6 border-[#F5F5F0]/45'
        }`}
      >
        {hasLabel ? (
          <span className="font-mono text-[9px] font-semibold tracking-[0.14em] text-[#F5F5F0]">
            {cursorLabel}
          </span>
        ) : (
          <span
            className={`rounded-full transition-all duration-200 ${
              isHovering ? 'h-1.5 w-1.5 bg-[#F2D34F]' : 'h-1 w-1 bg-[#F2D34F]'
            }`}
          />
        )}
      </div>
    </div>
  );
}
