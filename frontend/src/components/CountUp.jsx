import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';
import { money } from '../utils.js';

export default function CountUp({ value }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const c = animate(prev.current, value || 0, {
      duration: 0.9, ease: 'easeOut',
      onUpdate: (v) => { if (ref.current) ref.current.textContent = money(Math.round(v)); },
    });
    prev.current = value || 0;
    return () => c.stop();
  }, [value]);
  return <span ref={ref}>{money(0)}</span>;
}
