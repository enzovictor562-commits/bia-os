import React from 'react';

interface ChristmasAtmosphereProps {
  active: boolean;
  lightsPaused: boolean;
}

const GARLAND_BULBS = [
  { x: 42, y: 18, dur: '4.6s', delay: '0.0s', tone: 'amber' as const },
  { x: 118, y: 27, dur: '5.4s', delay: '0.9s', tone: 'gold' as const },
  { x: 198, y: 24, dur: '4.9s', delay: '1.7s', tone: 'wine' as const },
  { x: 276, y: 17, dur: '5.8s', delay: '0.4s', tone: 'amber' as const },
  { x: 356, y: 28, dur: '4.4s', delay: '2.1s', tone: 'gold' as const },
  { x: 438, y: 25, dur: '5.2s', delay: '1.1s', tone: 'amber' as const },
  { x: 520, y: 17, dur: '6.0s', delay: '0.6s', tone: 'wine' as const },
  { x: 602, y: 27, dur: '4.8s', delay: '2.4s', tone: 'gold' as const },
  { x: 684, y: 26, dur: '5.5s', delay: '1.4s', tone: 'amber' as const },
  { x: 762, y: 17, dur: '4.7s', delay: '0.3s', tone: 'gold' as const },
  { x: 842, y: 27, dur: '5.3s', delay: '1.9s', tone: 'wine' as const },
  { x: 924, y: 24, dur: '4.5s', delay: '0.8s', tone: 'amber' as const },
  { x: 1004, y: 17, dur: '5.7s', delay: '2.6s', tone: 'gold' as const },
  { x: 1084, y: 27, dur: '4.9s', delay: '1.2s', tone: 'amber' as const },
  { x: 1160, y: 20, dur: '5.1s', delay: '0.5s', tone: 'gold' as const },
];

const BOKEH_MOTES = [
  { left: '8%', top: '18%', size: 6, dur: '15s', delay: '0s', opacity: 0.24 },
  { left: '22%', top: '42%', size: 4, dur: '19s', delay: '2s', opacity: 0.16 },
  { left: '38%', top: '26%', size: 5, dur: '17s', delay: '4s', opacity: 0.2 },
  { left: '61%', top: '16%', size: 4, dur: '21s', delay: '1s', opacity: 0.18 },
  { left: '78%', top: '34%', size: 7, dur: '18s', delay: '3s', opacity: 0.19 },
  { left: '91%', top: '24%', size: 5, dur: '22s', delay: '5s', opacity: 0.16 },
  { left: '14%', top: '76%', size: 5, dur: '20s', delay: '2.5s', opacity: 0.14 },
  { left: '84%', top: '72%', size: 6, dur: '16s', delay: '1.2s', opacity: 0.15 },
];

/**
 * Refined, minimal nocturnal Christmas atmosphere:
 * - Delicate draped wire with warm incandescent micro-bulbs beneath the header
 * - Quiet floating warm bokeh motes (strictly soft light points, zero lines/constellations)
 * - Respects prefers-reduced-motion and the manual pause toggle
 */
export const ChristmasAtmosphere: React.FC<ChristmasAtmosphereProps> = ({
  active,
  lightsPaused,
}) => {
  if (!active) return null;

  return (
    <>
      {/* Quiet floating warm bokeh depth motes */}
      <div
        aria-hidden="true"
        data-paused={lightsPaused ? 'true' : 'false'}
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bia-xmas-motes-layer"
      >
        {BOKEH_MOTES.map((mote, idx) => (
          <span
            key={idx}
            className="bia-xmas-mote absolute rounded-full"
            style={
              {
                left: mote.left,
                top: mote.top,
                width: `${mote.size}px`,
                height: `${mote.size}px`,
                opacity: mote.opacity,
                '--mote-dur': mote.dur,
                '--mote-delay': mote.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Overhead minimal filament garland */}
      <div
        aria-hidden="true"
        data-testid="christmas-garland"
        data-paused={lightsPaused ? 'true' : 'false'}
        className="pointer-events-none relative z-20 w-full max-w-6xl mx-auto px-2 sm:px-6 -mb-3 sm:-mb-5 overflow-hidden"
      >
        <svg
          viewBox="0 0 1200 44"
          fill="none"
          preserveAspectRatio="none"
          className="w-full h-9 sm:h-11 block"
        >
          {/* Fine dark satin wire draped gently in four organic swags */}
          <path
            d="M 0 6 Q 150 38 300 8 Q 450 38 600 8 Q 750 38 900 8 Q 1050 38 1200 6"
            stroke="rgba(218, 178, 114, 0.24)"
            strokeWidth="1.2"
          />
          {GARLAND_BULBS.map((bulb, i) => {
            const haloColor =
              bulb.tone === 'wine'
                ? 'rgba(185, 62, 86, 0.34)'
                : bulb.tone === 'gold'
                  ? 'rgba(244, 214, 152, 0.36)'
                  : 'rgba(229, 169, 86, 0.38)';
            const coreColor =
              bulb.tone === 'wine'
                ? '#e68c9b'
                : bulb.tone === 'gold'
                  ? '#faebd0'
                  : '#f6c87a';

            return (
              <g
                key={i}
                className="bia-garland-bulb"
                style={
                  {
                    '--bulb-dur': bulb.dur,
                    '--bulb-delay': bulb.delay,
                  } as React.CSSProperties
                }
              >
                {/* Tiny brass socket */}
                <rect
                  x={bulb.x - 1.5}
                  y={bulb.y - 4.2}
                  width="3"
                  height="3.2"
                  rx="0.8"
                  fill="rgba(198, 160, 104, 0.55)"
                />
                {/* Soft radial filament halo */}
                <circle cx={bulb.x} cy={bulb.y + 1.5} r="8.5" fill={haloColor} />
                {/* Glass bead core */}
                <circle cx={bulb.x} cy={bulb.y + 1.5} r="2.7" fill={coreColor} />
                <circle cx={bulb.x - 0.8} cy={bulb.y + 0.6} r="0.9" fill="#fffdf8" />
              </g>
            );
          })}
        </svg>
      </div>
    </>
  );
};
