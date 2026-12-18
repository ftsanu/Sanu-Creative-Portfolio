import { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  caption?: string;
}

export function BeforeAfterSlider({
  beforeImage,
  afterImage,
  beforeLabel,
  afterLabel,
  caption,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState(52);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(98, Math.max(2, pct)));
  };

  return (
    <div className="border border-white/12 bg-[#141414] p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 bg-[#F2D34F]" />
          <span className="font-mono text-[11px] tracking-[0.2em] text-[#F5F5F0]">
            POST-PRODUCTION BREAKDOWN / COLOR &amp; GRADE PASS
          </span>
        </div>
        <span className="font-mono text-[11px] tracking-[0.16em] text-[#929292]">
          DRAG SLIDER OR USE ARROW KEYS
        </span>
      </div>

      <div
        ref={containerRef}
        data-cursor="DRAG"
        onPointerDown={(e) => {
          draggingRef.current = true;
          (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            updateFromClientX(e.clientX);
          }
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        className="relative aspect-video w-full overflow-hidden border border-white/10 select-none touch-none cursor-ew-resize"
      >
        {/* After image (bottom layer) */}
        <img
          src={afterImage}
          alt={afterLabel}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Before image (clipped top layer) */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={beforeImage}
            alt={beforeLabel}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>

        {/* Labels */}
        <div className="pointer-events-none absolute top-3 left-3 bg-[#0B0B0B]/85 border border-white/15 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F5F5F0]">
          {beforeLabel}
        </div>
        <div className="pointer-events-none absolute top-3 right-3 bg-[#0B0B0B]/85 border border-[#F2D34F]/45 px-2.5 py-1 font-mono text-[10px] tracking-[0.16em] text-[#F2D34F]">
          {afterLabel}
        </div>

        {/* Divider line & handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#F2D34F]"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-[#F2D34F] bg-[#0B0B0B] text-[#F5F5F0] shadow-lg">
            <MoveHorizontal className="h-4 w-4 text-[#F2D34F]" />
          </div>
        </div>

        {/* Accessible keyboard range overlay */}
        <input
          type="range"
          min={2}
          max={98}
          value={Math.round(position)}
          aria-label="Compare raw footage and final color grade"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="peer sr-only"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 ring-inset peer-focus-visible:ring-2 peer-focus-visible:ring-[#F2D34F]"
        />
      </div>

      {caption && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] text-[#929292]">{caption}</p>
          <span className="font-mono text-[11px] text-[#F2D34F]">
            SPLIT {Math.round(position)}% / {100 - Math.round(position)}%
          </span>
        </div>
      )}
    </div>
  );
}
