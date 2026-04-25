import { useEffect, useRef, useState } from 'react';
import type { Video } from '../lib/types';
import { paletteFor } from '../lib/palettes';

interface Props {
  reel: Video;
  isActive: boolean;
  playing: boolean;
  muted: boolean;
}

export function VideoFrame({ reel, isActive, playing, muted }: Props) {
  const palette = paletteFor(reel.dishName);
  const { a, b, c, label } = palette;
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [canPlay, setCanPlay] = useState(false);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isActive && playing && canPlay && !errored) {
      v.play().catch(() => {});
    } else {
      v.pause();
    }
  }, [isActive, playing, canPlay, errored]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `linear-gradient(160deg, ${a} 0%, ${b} 60%, ${a} 100%)` }}>
      {reel.videoUrl && !errored && (
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.thumbnail || undefined}
          className="absolute inset-0 w-full h-full object-cover"
          loop
          muted={muted}
          playsInline
          preload={isActive ? 'auto' : 'metadata'}
          onCanPlay={() => setCanPlay(true)}
          onError={() => setErrored(true)}
        />
      )}

      <div className="stripe-bg absolute inset-0 opacity-50 pointer-events-none" />

      <div
        className="absolute pointer-events-none"
        style={{
          top: -60,
          right: -60,
          width: 260,
          height: 260,
          background: `radial-gradient(circle, ${c}33 0%, transparent 70%)`,
          filter: 'blur(8px)',
        }}
      />

      {(errored || !reel.videoUrl) && (
        <div
          className="display absolute pointer-events-none italic"
          style={{
            left: -10,
            bottom: 140,
            fontSize: 320,
            lineHeight: 0.85,
            color: c,
            opacity: 0.18,
            fontWeight: 500,
            letterSpacing: '-0.04em',
          }}
        >
          {reel.dishName[0]}
        </div>
      )}

      <div
        className="font-mono absolute pointer-events-none"
        style={{
          top: 120,
          left: 20,
          fontSize: 10,
          letterSpacing: '0.22em',
          color: `${c}cc`,
        }}
      >
        [ {label} ]
      </div>

      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.72) 100%)',
        }}
      />
      <div
        className="absolute left-0 right-0 top-0 pointer-events-none"
        style={{
          height: 140,
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)',
        }}
      />

      {isActive && !playing && (
        <div
          className="animate-fade-in absolute pointer-events-none"
          style={{
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 80,
            height: 80,
            borderRadius: 999,
            background: 'rgba(0,0,0,0.5)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="32" height="36" viewBox="0 0 24 24" fill="#fff">
            <path d="M6 4v16l14-8z" />
          </svg>
        </div>
      )}
    </div>
  );
}
