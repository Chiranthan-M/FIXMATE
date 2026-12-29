import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ */
/* Typography motion                                                   */
/* ------------------------------------------------------------------ */

export const WordsReveal: React.FC<{
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}> = ({ text, className = '', delay = 0, stagger = 0.045 }) => {
  const reduceMotion = useReducedMotion();
  const words = text.split(' ');

  return (
    <span className={className} aria-label={text}>
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          aria-hidden
          className="inline-block will-change-transform"
          initial={reduceMotion ? false : { opacity: 0, y: '0.45em', filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{
            duration: reduceMotion ? 0 : 0.55,
            delay: reduceMotion ? 0 : delay + index * stagger,
            ease: EASE,
          }}
        >
          {word}
          {index < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
};

/* ------------------------------------------------------------------ */
/* Number motion                                                       */
/* ------------------------------------------------------------------ */

const numericValue = (value: React.ReactNode) => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && /^\d[\d,]*$/.test(value.trim())) {
    return Number(value.replace(/,/g, ''));
  }
  return null;
};

export const AnimatedNumber: React.FC<{ value: React.ReactNode }> = ({ value }) => {
  const target = numericValue(value);
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(target ?? 0);

  useEffect(() => {
    if (target === null) return;
    if (reduceMotion) {
      setDisplay(target);
      return;
    }

    let frame = 0;
    const startedAt = performance.now();
    const duration = 820;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    setDisplay(0);
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, reduceMotion]);

  return <>{target === null ? value : display.toLocaleString()}</>;
};

/* ------------------------------------------------------------------ */
/* Reveal + spotlight surfaces                                         */
/* ------------------------------------------------------------------ */

export const RiseIn: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
  style?: React.CSSProperties;
}> = ({ children, className = '', delay = 0, style }) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      style={style}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.55, delay: reduceMotion ? 0 : delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
};

export const SpotlightCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}> = ({ children, className = '', style }) => {
  const ref = useRef<HTMLDivElement>(null);

  const handlePointerMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    node.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
    node.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div ref={ref} onMouseMove={handlePointerMove} className={`admin-card ${className}`} style={style}>
      {children}
    </div>
  );
};
