import React, { useCallback, useRef } from 'react';

interface DepthSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  /** Maximum tilt in degrees (kept very restrained for mature editorial feel). */
  maxTiltDeg?: number;
  disabled?: boolean;
}

/**
 * Restrained physical 3D surface wrapper using CSS perspective, subtle pointer tilt,
 * and a soft moving filament light sheen via CSS custom properties (no re-renders).
 */
export const DepthSurface: React.FC<DepthSurfaceProps> = ({
  children,
  className = '',
  maxTiltDeg = 2.1,
  disabled = false,
  onPointerMove,
  onPointerLeave,
  ...rest
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerMove?.(e);
      if (disabled || e.pointerType === 'touch') return;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const relY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      const rotY = (relX - 0.5) * 2 * maxTiltDeg;
      const rotX = (0.5 - relY) * 2 * maxTiltDeg;

      el.style.setProperty('--tilt-rx', `${rotX.toFixed(2)}deg`);
      el.style.setProperty('--tilt-ry', `${rotY.toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(relX * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(relY * 100).toFixed(1)}%`);
      el.setAttribute('data-tilting', 'true');
    },
    [disabled, maxTiltDeg, onPointerMove]
  );

  const handleLeave = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      onPointerLeave?.(e);
      const el = ref.current;
      if (!el) return;
      el.style.setProperty('--tilt-rx', '0deg');
      el.style.setProperty('--tilt-ry', '0deg');
      el.removeAttribute('data-tilting');
    },
    [onPointerLeave]
  );

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`bia-depth-surface ${className}`}
      {...rest}
    >
      <div aria-hidden="true" className="bia-depth-sheen pointer-events-none" />
      <div className="bia-depth-inner">{children}</div>
    </div>
  );
};
