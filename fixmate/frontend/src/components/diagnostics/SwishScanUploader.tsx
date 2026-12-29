import React, { useEffect, useRef, useState } from 'react';
import { Camera, Check, RotateCcw, ScanLine, Trash2 } from 'lucide-react';

interface Props {
  image: string | null;
  fileName: string;
  isAnalyzing: boolean;
  scanComplete: boolean;
  onFile: (file: File) => void;
  onScan: () => void;
  onRemove: () => void;
}

type Point = { x: number; y: number };
type ShotState = 'idle' | 'scored' | 'missed';

const BALL_START: Point = { x: 17, y: 69 };
const SCANNER_TARGET: Point = { x: 80, y: 26 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * A Swish-style photo uploader for the hardware scanner.
 *
 * The normal file picker and drag-and-drop remain available. Once a photo is
 * loaded, the photo ball can be dragged into the scanner ring: a made shot
 * starts the same Gemini diagnosis that "Scan now" starts.
 */
export const SwishScanUploader: React.FC<Props> = ({
  image,
  fileName,
  isAnalyzing,
  scanComplete,
  onFile,
  onScan,
  onRemove,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const courtRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const scoreLockRef = useRef(false);
  const posRef = useRef<Point>(BALL_START);

  const [ballPos, setBallPos] = useState<Point>(BALL_START);
  const [dragging, setDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [shotState, setShotState] = useState<ShotState>('idle');
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    setBallPos(BALL_START);
    posRef.current = BALL_START;
    setShotState('idle');
    setHint(null);
    setDragging(false);
    scoreLockRef.current = false;
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [image]);

  const chooseFile = (file?: File | null) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setHint('Use a JPEG, PNG or WebP image.');
      return;
    }
    setHint(null);
    onFile(file);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!image || isAnalyzing || scoreLockRef.current) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    setShotState('idle');
    setHint(null);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging || !courtRef.current) return;
    const rect = courtRef.current.getBoundingClientRect();
    const next = {
      x: clamp(((event.clientX - rect.left) / rect.width) * 100, 8, 92),
      y: clamp(((event.clientY - rect.top) / rect.height) * 100, 10, 88),
    };
    posRef.current = next;
    setBallPos(next);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const distance = Math.hypot(
      posRef.current.x - SCANNER_TARGET.x,
      posRef.current.y - SCANNER_TARGET.y,
    );

    if (distance <= 23) {
      scoreLockRef.current = true;
      setShotState('scored');
      setBallPos(SCANNER_TARGET);
      posRef.current = SCANNER_TARGET;
      setHint('Swish — reading the hardware surface.');
      timerRef.current = window.setTimeout(() => onScan(), 420);
    } else {
      setShotState('missed');
      setHint('Closer — drop the photo through the scanner ring.');
      timerRef.current = window.setTimeout(() => {
        setBallPos(BALL_START);
        posRef.current = BALL_START;
        setShotState('idle');
      }, 650);
    }
  };

  const handleScanNow = () => {
    if (!image || isAnalyzing) return;
    scoreLockRef.current = true;
    onScan();
  };

  const controlPoint = {
    x: (ballPos.x + SCANNER_TARGET.x) / 2,
    y: Math.min(ballPos.y, SCANNER_TARGET.y) - 21,
  };

  return (
    <div className="space-y-2.5">
      <input
        type="file"
        ref={inputRef}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          chooseFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      <div
        ref={courtRef}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setIsDragOver(false);
          }
        }}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragOver(false);
          chooseFile(event.dataTransfer.files?.[0]);
        }}
        className={`swish-court relative h-[250px] overflow-hidden rounded-2xl border-2 transition-all ${
          shotState === 'scored' ? 'is-scored ' : ''
        }${
          isDragOver
            ? 'border-studio-accent bg-studio-accent/10 shadow-glow-blue'
            : 'border-studio-border bg-[#0c1730]'
        }`}
      >
        {image && (
          <img
            src={image}
            alt="Device photo staged for scanning"
            className="absolute inset-0 h-full w-full object-cover opacity-[0.22]"
          />
        )}
        <div className="swish-grid absolute inset-0" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_76%_24%,rgba(73,126,255,0.24),transparent_38%)]" />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#071020] to-transparent" />

        <div className="absolute left-3.5 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.14em] text-white/80 backdrop-blur-sm">
          <ScanLine className="h-3 w-3 text-[#8eb7ff]" />
          <span>Swish Scan</span>
        </div>

        <div className="absolute right-3.5 top-3 z-10 rounded-full border border-white/15 bg-black/30 px-2.5 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.12em] text-white/55 backdrop-blur-sm">
          {isAnalyzing ? 'Reading' : image ? 'Ready' : 'Drop photo'}
        </div>

        {/* Dotted shot guide from the photo ball into the scanner. */}
        <svg
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d={`M ${ballPos.x} ${ballPos.y} Q ${controlPoint.x} ${controlPoint.y} ${SCANNER_TARGET.x} ${SCANNER_TARGET.y}`}
            fill="none"
            stroke={shotState === 'scored' ? '#7ee2b8' : 'rgba(188,211,255,0.55)'}
            strokeWidth="1.4"
            strokeDasharray="2 2.4"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className={dragging ? 'swish-arc-active' : ''}
          />
          <circle cx={SCANNER_TARGET.x} cy={SCANNER_TARGET.y} r="0.9" fill="#bcd3ff" opacity="0.75" />
        </svg>

        {/* Scanner backboard and swaying net */}
        <div className="swish-hoop absolute right-[6.5%] top-[7%] z-10 w-[92px] sm:w-[100px]">
          <div className="relative mx-auto w-[88px] rounded-xl border border-[#8eb7ff]/45 bg-[#112449]/80 px-2 py-2 shadow-[0_0_28px_rgba(80,132,255,0.22)] backdrop-blur-sm">
            <div className="mx-auto flex h-8 w-[62px] items-center justify-center rounded-md border border-[#8eb7ff]/70 bg-[#0a142b]">
              <span className="font-mono text-[8px] font-bold uppercase tracking-[0.18em] text-[#a8c6ff]">
                Scan
              </span>
            </div>
            <div className="mx-auto mt-1.5 h-1.5 w-12 rounded-full bg-[#8eb7ff]/20" />
          </div>
          <div className="relative mx-auto -mt-[2px] h-[7px] w-[64px] rounded-full border-2 border-[#ffb168] bg-[#c75d16] shadow-[0_0_12px_rgba(255,153,73,0.55)]" />
          <svg
            viewBox="0 0 64 64"
            className="swish-net absolute left-1/2 top-[48px] h-[62px] w-[56px] -translate-x-1/2 overflow-visible"
            aria-hidden="true"
          >
            <path
              d="M4 0 15 58M18 0 24 60M32 0v61M46 0l-6 60M60 0 49 58M8 17q24 6 48 0M12 33q20 5 40 0M17 48q15 4 30 0"
              fill="none"
              stroke="rgba(224,236,255,0.62)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        {/* Empty-state invitation */}
        {!image && (
          <div className="pointer-events-none absolute left-0 right-0 top-[42%] z-10 px-6 text-center">
            <p className="text-sm font-bold text-white">Drop a device photo</p>
            <p className="mt-1 font-mono text-[10px] text-white/50">
              then shoot it into the scanner — or click the ball to browse
            </p>
          </div>
        )}

        {/* Draggable photo ball */}
        <button
          type="button"
          onClick={() => !image && inputRef.current?.click()}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => setDragging(false)}
          aria-label={
            image
              ? 'Drag this device photo into the scanner ring, or use Scan now'
              : 'Choose a device photo to scan'
          }
          title={image ? 'Drag into the scanner' : 'Choose a device photo'}
          className={`swish-ball absolute z-20 grid h-[62px] w-[62px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0c1730] ${
            dragging ? 'is-dragging' : ''
          } ${shotState === 'scored' ? 'is-scored' : ''} ${shotState === 'missed' ? 'is-missed' : ''} ${
            isAnalyzing ? 'pointer-events-none opacity-60' : ''
          }`}
          style={{ left: `${ballPos.x}%`, top: `${ballPos.y}%` }}
        >
          <span className="swish-ball-face absolute inset-0 overflow-hidden rounded-full border-2 border-[#ffb168] bg-[#d96a1e] shadow-[0_12px_28px_rgba(0,0,0,0.42)]">
            {image ? (
              <img src={image} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_34%_28%,#f6a05d,#c75d16_70%)] text-white">
                <Camera className="h-6 w-6" />
              </span>
            )}
            <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden="true">
              <path
                d="M2 32h60M32 2c-12 13-12 47 0 60M32 2c12 13 12 47 0 60M8 13c14 8 34 8 48 0M8 51c14-8 34-8 48 0"
                fill="none"
                stroke="rgba(255,244,230,0.42)"
                strokeWidth="1.4"
              />
            </svg>
          </span>
          {!image && (
            <span className="absolute -bottom-4 rounded-full border border-white/15 bg-[#0c1730]/95 px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider text-white/75">
              Add photo
            </span>
          )}
        </button>

        {/* Shot feedback / idle instruction */}
        {!scanComplete && (
          <div className="absolute bottom-3 left-3.5 z-20 max-w-[62%] font-mono text-[9px] leading-relaxed text-white/55">
            {hint || (image ? 'Pull the ball into the ring. A clean shot starts the scan.' : 'Or drag and drop a JPEG, PNG or WebP here.')}
          </div>
        )}

        {shotState === 'scored' && (
          <div className="swish-swish-text pointer-events-none absolute right-[7%] top-[48%] z-20 font-mono text-xs font-bold uppercase tracking-[0.18em] text-[#8bf0c4]">
            Swish!
          </div>
        )}

        {scanComplete && !isAnalyzing && (
          <div className="absolute bottom-3 right-3 z-20 flex items-center gap-1 rounded-full border border-emerald-300/30 bg-emerald-400/15 px-2 py-1 font-mono text-[8px] font-bold uppercase tracking-wider text-emerald-200 backdrop-blur-sm">
            <Check className="h-3 w-3" />
            Anomalies isolated
          </div>
        )}

        {isAnalyzing && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#071020]/70 backdrop-blur-[1px]">
            <div className="swish-scanline absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8eb7ff] to-transparent shadow-[0_0_20px_#5d91ff]" />
            <div className="flex items-center gap-2 rounded-full border border-[#8eb7ff]/40 bg-black/60 px-3 py-1.5 font-mono text-[10px] font-bold tracking-wider text-white">
              <ScanLine className="h-3.5 w-3.5 animate-pulse text-[#8eb7ff]" />
              SCANNING HARDWARE...
            </div>
            <p className="mt-2 font-mono text-[9px] text-white/50">
              isolating physical defect indicators
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="rounded-lg border border-studio-border bg-white px-2.5 py-1.5 text-[11px] font-semibold text-studio-text shadow-xs transition-colors hover:border-studio-accent/40 hover:text-studio-accent"
          >
            {image ? 'Replace photo' : 'Choose photo'}
          </button>

          {image && (
            <>
              <button
                type="button"
                onClick={() => {
                  setBallPos(BALL_START);
                  posRef.current = BALL_START;
                  setShotState('idle');
                  scoreLockRef.current = false;
                  setHint(null);
                }}
                className="rounded-lg border border-studio-border bg-white p-1.5 text-studio-muted shadow-xs transition-colors hover:text-studio-accent"
                title="Reset the shot"
                aria-label="Reset the photo ball"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRemove}
                disabled={isAnalyzing}
                className="rounded-lg border border-studio-border bg-white p-1.5 text-studio-muted shadow-xs transition-colors hover:text-rose-600 disabled:opacity-40"
                title="Remove photo"
                aria-label="Remove photo"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={handleScanNow}
          disabled={!image || isAnalyzing}
          className="flex items-center gap-1.5 rounded-lg bg-studio-accent px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition-all hover:bg-studio-accentHover disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ScanLine className="h-3.5 w-3.5" />
          <span>{isAnalyzing ? 'Scanning...' : 'Scan now'}</span>
        </button>
      </div>

      {fileName && (
        <p className="truncate font-mono text-[10px] text-studio-muted" title={fileName}>
          {fileName} Â· 10MB max Â· EXIF stripped
        </p>
      )}
    </div>
  );
};
