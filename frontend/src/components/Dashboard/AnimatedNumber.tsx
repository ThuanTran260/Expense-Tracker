import { useRef } from 'react';
import { gsap, useGSAP, MOTION_EASE_OUT, prefersReducedMotion } from '../../lib/motion';

interface AnimatedNumberProps {
  value: number;
  formatter: (n: number) => string;
}

export default function AnimatedNumber({ value, formatter }: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const trackerRef = useRef<{ val: number }>({ val: value });
  const formatterRef = useRef(formatter);

  // Ensure currency / locale toggle (VND <-> USD) updates text immediately even if numeric value is unchanged
  useGSAP(
    () => {
      formatterRef.current = formatter;
      if (spanRef.current) {
        spanRef.current.textContent = formatter(trackerRef.current.val);
      }
    },
    { dependencies: [formatter] }
  );

  useGSAP(
    () => {
      const el = spanRef.current;
      if (!el) return;

      if (prefersReducedMotion() || trackerRef.current.val === value) {
        trackerRef.current.val = value;
        el.textContent = formatterRef.current(value);
        return;
      }

      gsap.to(trackerRef.current, {
        val: value,
        duration: 0.55,
        ease: MOTION_EASE_OUT,
        overwrite: 'auto',
        onUpdate: () => {
          if (spanRef.current) {
            spanRef.current.textContent = formatterRef.current(trackerRef.current.val);
          }
        },
        onComplete: () => {
          if (spanRef.current) {
            spanRef.current.textContent = formatterRef.current(value);
          }
        },
      });
    },
    { dependencies: [value] }
  );

  return <span ref={spanRef} />;
}
