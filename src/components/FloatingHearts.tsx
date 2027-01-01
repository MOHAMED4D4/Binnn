import {type CSSProperties, useMemo} from 'react';

interface FloatingHeartsProps {
  intensity?: 'intro' | 'subtle' | 'warm';
}

interface SketchPattern {
  viewBox: string;
  paths: string[];
}

interface SketchSlot {
  id: number;
  patternIndex: number;
  topPct: number;
  leftPct: number;
  sizePx: number;
  rotateDeg: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  strokeWidth: number;
  color: string;
}

const SKETCH_PATTERNS: SketchPattern[] = [
  // Continuous classic single-stroke heart
  {
    viewBox: '0 0 120 110',
    paths: [
      'M60 94 C40 78 16 61 16 39 C16 24 27 14 40 14 C49 14 56 19 60 28 C64 19 71 14 80 14 C93 14 104 24 104 39 C104 61 80 78 60 94 Z',
    ],
  },
  // Heart with graceful sweeping ribbon tail
  {
    viewBox: '0 0 150 115',
    paths: [
      'M10 88 C28 92 44 76 56 54 C64 38 72 22 86 22 C96 22 103 29 103 39 C103 55 82 70 67 84 C52 70 34 55 34 39 C34 29 42 22 52 22 C62 22 69 29 73 38',
      'M70 86 C86 96 112 94 138 76',
    ],
  },
  // Double intertwined outline hearts
  {
    viewBox: '0 0 140 110',
    paths: [
      'M52 84 C36 72 18 57 18 39 C18 27 27 19 37 19 C44 19 49 23 52 30 C55 23 60 19 67 19 C77 19 86 27 86 39 C86 57 68 72 52 84 Z',
      'M88 92 C72 80 54 65 54 47 C54 35 63 27 73 27 C80 27 85 31 88 38 C91 31 96 27 103 27 C113 27 122 35 122 47 C122 65 104 80 88 92 Z',
    ],
  },
  // Open minimalist cursive heart loop
  {
    viewBox: '0 0 130 110',
    paths: [
      'M24 22 C14 34 16 54 34 70 C47 81 60 90 67 95 C79 84 108 61 108 38 C108 24 96 15 84 15 C74 15 66 22 64 31 C60 22 52 16 42 18',
    ],
  },
  // Heart nestled inside a soft broken orbit arc
  {
    viewBox: '0 0 130 120',
    paths: [
      'M65 86 C49 74 33 60 33 44 C33 33 41 25 51 25 C57 25 62 29 65 35 C68 29 73 25 79 25 C89 25 97 33 97 44 C97 60 81 74 65 86 Z',
      'M18 68 C16 39 36 14 66 13 C95 12 116 34 114 63 C112 88 92 106 67 107',
    ],
  },
  // Twin small linked hearts on a gentle thread
  {
    viewBox: '0 0 160 100',
    paths: [
      'M12 64 C24 46 38 42 46 54 C52 44 64 46 62 58 C60 70 46 78 36 84 C26 76 22 66 26 56',
      'M62 58 C78 68 92 66 106 50 C114 36 128 38 134 48 C142 36 152 40 150 52 C148 64 134 72 122 80 C110 72 102 62 106 50',
    ],
  },
];

const STROKE_COLORS = ['#E79DB5', '#B9A7FF', '#F2C6D6', '#CFC3FF', '#DDA5C2'];

const BASE_LAYOUTS: Array<{
  topPct: number;
  leftPct: number;
  sizePx: number;
  rotateDeg: number;
  patternIndex: number;
}> = [
  {topPct: 6, leftPct: 8, sizePx: 148, rotateDeg: -12, patternIndex: 0},
  {topPct: 10, leftPct: 72, sizePx: 175, rotateDeg: 10, patternIndex: 1},
  {topPct: 62, leftPct: 6, sizePx: 168, rotateDeg: 8, patternIndex: 2},
  {topPct: 66, leftPct: 74, sizePx: 156, rotateDeg: -10, patternIndex: 3},
  {topPct: 36, leftPct: 3, sizePx: 122, rotateDeg: -6, patternIndex: 4},
  {topPct: 34, leftPct: 80, sizePx: 138, rotateDeg: 7, patternIndex: 5},
  {topPct: 80, leftPct: 38, sizePx: 144, rotateDeg: -5, patternIndex: 0},
  {topPct: 4, leftPct: 42, sizePx: 118, rotateDeg: 9, patternIndex: 3},
  {topPct: 24, leftPct: 22, sizePx: 134, rotateDeg: -14, patternIndex: 5},
  {topPct: 50, leftPct: 62, sizePx: 130, rotateDeg: 12, patternIndex: 4},
  {topPct: 76, leftPct: 18, sizePx: 120, rotateDeg: -9, patternIndex: 1},
  {topPct: 20, leftPct: 58, sizePx: 126, rotateDeg: 6, patternIndex: 2},
];

export default function FloatingHearts({
  intensity = 'subtle',
}: FloatingHeartsProps) {
  const count = intensity === 'intro' ? 12 : intensity === 'warm' ? 10 : 8;
  const baseOpacity =
    intensity === 'intro' ? 0.42 : intensity === 'warm' ? 0.36 : 0.24;

  const sketches = useMemo<SketchSlot[]>(() => {
    return BASE_LAYOUTS.slice(0, count).map((slot, idx) => {
      const durationSec = 8.5 + (idx % 4) * 2.2;
      const delaySec = -((idx * 2.3) % durationSec);

      return {
        id: idx,
        patternIndex: slot.patternIndex,
        topPct: slot.topPct,
        leftPct: slot.leftPct,
        sizePx: slot.sizePx,
        rotateDeg: slot.rotateDeg,
        durationSec,
        delaySec,
        opacity: Number(
          (baseOpacity * (0.78 + ((idx * 13) % 5) * 0.1)).toFixed(2),
        ),
        strokeWidth: idx % 3 === 0 ? 1.5 : 1.25,
        color: STROKE_COLORS[idx % STROKE_COLORS.length],
      };
    });
  }, [count, baseOpacity]);

  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {sketches.map((s) => {
        const pattern = SKETCH_PATTERNS[s.patternIndex];
        const wrapperStyle: CSSProperties = {
          top: `${s.topPct}%`,
          left: `${s.leftPct}%`,
          width: `${s.sizePx}px`,
          transform: `rotate(${s.rotateDeg}deg)`,
          color: s.color,
        };

        return (
          <svg
            key={s.id}
            viewBox={pattern.viewBox}
            className="absolute h-auto overflow-visible drop-shadow-[0_0_12px_rgba(231,157,181,0.18)]"
            style={wrapperStyle}
            fill="none"
          >
            {pattern.paths.map((d, pIdx) => {
              const pathStyle = {
                '--h-len': '100',
                '--h-dur': `${s.durationSec}s`,
                '--h-delay': `${s.delaySec + pIdx * 0.45}s`,
                '--h-opacity': `${s.opacity}`,
              } as CSSProperties;

              return (
                <path
                  key={pIdx}
                  d={d}
                  pathLength={100}
                  stroke="currentColor"
                  strokeWidth={s.strokeWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-heart-sketch"
                  style={pathStyle}
                />
              );
            })}
          </svg>
        );
      })}
    </div>
  );
}
