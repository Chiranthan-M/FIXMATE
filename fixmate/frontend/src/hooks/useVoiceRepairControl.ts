import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function useVoiceRepairControl(onTranscript: (spokenText: string) => void) {
  const [listening, setListening] = useState(false);
  const [lastHeard, setLastHeard] = useState('');
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const callbackRef = useRef(onTranscript);
  callbackRef.current = onTranscript;

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean((window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition);

  const stop = useCallback(() => {
    setListening(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already-stopped recognition errors
    }
    recognitionRef.current = null;
  }, []);

  const toggle = useCallback(() => {
    if (!isSupported) return;
    if (listening) {
      stop();
      return;
    }

    const WinAny = window as unknown as Record<string, new () => SpeechRecognitionLike>;
    const Ctor = WinAny.SpeechRecognition || WinAny.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = 'en-US';
    rec.onresult = (ev) => {
      const idx = ev.results.length - 1;
      const item = ev.results[idx];
      if (!item || !item.isFinal) return;
      const text = item[0]?.transcript?.trim();
      if (text) {
        setLastHeard(text);
        callbackRef.current(text);
      }
    };
    rec.onerror = () => stop();
    rec.onend = () => setListening(false);

    recognitionRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      stop();
    }
  }, [isSupported, listening, stop]);

  useEffect(() => () => stop(), [stop]);

  return {
    isSupported,
    listening,
    lastHeard,
    toggle,
    stop,
  };
}
