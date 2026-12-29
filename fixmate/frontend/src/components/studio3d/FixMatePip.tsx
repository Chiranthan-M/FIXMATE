import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const SLEEP_AFTER_MS = 11_000;
const SPEECH_MS = 4_000;

const POKE_LINES = [
  'Boop. Need a repair hand?',
  'Ask me about any device.',
  'I only trust verified hardware records.',
  'Still here. Mostly awake.',
];

export const FixMatePip: React.FC = () => {
  const mascotRef = useRef<HTMLButtonElement>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const speechTimerRef = useRef<number | null>(null);
  const pokeTimerRef = useRef<number | null>(null);
  const lastWakeRef = useRef(0);

  const [sleeping, setSleeping] = useState(false);
  const [poked, setPoked] = useState(false);
  const [speech, setSpeech] = useState<string | null>(null);
  const [pokeCount, setPokeCount] = useState(0);
  const reducedMotion = useReducedMotion();

  const scheduleSleep = useCallback(() => {
    if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
    sleepTimerRef.current = window.setTimeout(() => {
      setSleeping(true);
      setSpeech(null);
    }, SLEEP_AFTER_MS);
  }, []);

  const wake = useCallback(() => {
    const now = Date.now();
    if (now - lastWakeRef.current < 750) return;
    lastWakeRef.current = now;
    setSleeping(false);
    scheduleSleep();
  }, [scheduleSleep]);

  useEffect(() => {
    scheduleSleep();
    return () => {
      if (sleepTimerRef.current) window.clearTimeout(sleepTimerRef.current);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (pokeTimerRef.current) window.clearTimeout(pokeTimerRef.current);
    };
  }, [scheduleSleep]);

  useEffect(() => {
    if (reducedMotion) return;

    let frame = 0;
    const handlePointerMove = (event: PointerEvent) => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const node = mascotRef.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const dx = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / 190));
        const dy = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height * 0.42)) / 190));
        node.style.setProperty('--pip-eye-x', `${(dx * 5).toFixed(2)}px`);
        node.style.setProperty('--pip-eye-y', `${(dy * 4).toFixed(2)}px`);
        node.style.setProperty('--pip-lean', `${(dx * 7).toFixed(2)}deg`);
        wake();
      });
    };

    const restEyes = () => {
      const node = mascotRef.current;
      if (!node) return;
      node.style.setProperty('--pip-eye-x', '0px');
      node.style.setProperty('--pip-eye-y', '0px');
      node.style.setProperty('--pip-lean', '0deg');
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('blur', restEyes);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('blur', restEyes);
    };
  }, [reducedMotion, wake]);

  const handlePoke = () => {
    const wasSleeping = sleeping;
    setSleeping(false);
    setPoked(true);
    setPokeCount((count) => count + 1);
    setSpeech(wasSleeping ? 'Mmf… I’m up.' : POKE_LINES[pokeCount % POKE_LINES.length]);
    scheduleSleep();

    if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
    speechTimerRef.current = window.setTimeout(() => setSpeech(null), SPEECH_MS);

    if (pokeTimerRef.current) window.clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = window.setTimeout(() => setPoked(false), 1100);
  };

  const stateClass = [
    'pip-shell',
    sleeping ? 'is-sleeping' : '',
    poked ? 'is-poked' : '',
    reducedMotion ? 'is-still' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className="relative w-[88px] sm:w-[96px]">
      {speech && (
        <div
          role="status"
          aria-live="polite"
          className="pip-speech pointer-events-none absolute bottom-[calc(100%+10px)] right-0 w-52 rounded-2xl rounded-br-md border border-studio-border bg-white px-3.5 py-2.5 text-[11px] font-medium leading-snug text-studio-text shadow-card"
        >
          {speech}
        </div>
      )}

      <button
        ref={mascotRef}
        type="button"
        onClick={handlePoke}
        title="Poke the FixMate AI companion"
        aria-label="Poke the FixMate AI companion"
        className={`${stateClass} group block h-[88px] w-[88px] cursor-pointer rounded-full outline-none transition-transform focus-visible:ring-2 focus-visible:ring-studio-accent focus-visible:ring-offset-4 sm:h-[96px] sm:w-[96px]`}
      >
        <svg
          viewBox="0 0 120 120"
          className="h-full w-full overflow-visible drop-shadow-[0_18px_24px_rgba(23,42,89,0.22)]"
          role="img"
          aria-label={sleeping ? 'FixMate companion sleeping' : 'FixMate companion watching your pointer'}
        >
          <defs>
            <radialGradient id="pip-body" cx="34%" cy="22%" r="82%">
              <stop offset="0%" stopColor="#c9dbff" />
              <stop offset="38%" stopColor="#7d9cf5" />
              <stop offset="76%" stopColor="#4666d4" />
              <stop offset="100%" stopColor="#243a88" />
            </radialGradient>
            <radialGradient id="pip-face" cx="48%" cy="38%" r="65%">
              <stop offset="0%" stopColor="#fbfdff" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#fbfdff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pip-cheek" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffb8cf" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ffb8cf" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pip-rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
              <stop offset="55%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#9bb7ff" stopOpacity="0.5" />
            </linearGradient>
          </defs>

          <ellipse cx="60" cy="108" rx="28" ry="5.5" fill="#172a59" opacity="0.14" />

          <g className="pip-float">
            <g className="pip-body">
              <path
                d="M60 12C83 12 102 31 102 55c0 13-5.5 21-8.5 30-3.5 10.5-14 18-33.5 18s-30-7.5-33.5-18C23.5 76 18 68 18 55 18 31 37 12 60 12Z"
                fill="url(#pip-body)"
                stroke="url(#pip-rim)"
                strokeWidth="2.2"
              />
              <path
                d="M31 46C36 25 50 17 67 17c10 0 18 4 24 11-11-5-21-6-32-3-11 3-20 11-28 21Z"
                fill="#ffffff"
                opacity="0.23"
              />
              <ellipse cx="61" cy="54" rx="35" ry="31" fill="url(#pip-face)" />

              <path d="M22 66c-7 1-11 6-9 11 1.5 4 7 5 11 1" fill="#405fc8" opacity="0.95" />
              <path d="M98 66c7 1 11 6 9 11-1.5 4-7 5-11 1" fill="#405fc8" opacity="0.95" />

              <g className="pip-look">
                <g className="pip-blink">
                  <g className="pip-eye-open">
                    <ellipse cx="45" cy="55" rx="6.6" ry="8.4" fill="#152453" />
                    <ellipse cx="75" cy="55" rx="6.6" ry="8.4" fill="#152453" />
                    <circle cx="47.2" cy="52" r="2.1" fill="#ffffff" opacity="0.9" />
                    <circle cx="77.2" cy="52" r="2.1" fill="#ffffff" opacity="0.9" />
                  </g>
                  <g className="pip-eye-closed" fill="none" stroke="#152453" strokeWidth="3.2" strokeLinecap="round">
                    <path d="M39 56q6 4 12 0" />
                    <path d="M69 56q6 4 12 0" />
                  </g>
                </g>
              </g>

              <ellipse cx="35" cy="69" rx="8" ry="4.2" fill="url(#pip-cheek)" />
              <ellipse cx="85" cy="69" rx="8" ry="4.2" fill="url(#pip-cheek)" />

              <path className="pip-mouth-smile" d="M53 70q7 5.5 14 0" fill="none" stroke="#152453" strokeWidth="2.8" strokeLinecap="round" />
              <path className="pip-mouth-grin" d="M48 68q12 16 24 0-12 6-24 0Z" fill="#152453" />
              <path className="pip-mouth-sleep" d="M55 72q5 3 10 0" fill="none" stroke="#152453" strokeWidth="2.6" strokeLinecap="round" />

              <ellipse cx="60" cy="91" rx="14" ry="3.2" fill="#ffffff" opacity="0.1" />
            </g>
          </g>

          <g className="pip-zzz" fill="#5877d8">
            <text x="91" y="28" fontSize="13" fontWeight="700" fontFamily="ui-monospace, monospace">z</text>
            <text x="100" y="18" fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace" opacity="0.72">z</text>
          </g>
        </svg>
      </button>
    </div>
  );
};
