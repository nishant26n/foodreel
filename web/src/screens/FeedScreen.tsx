import { useCallback, useEffect, useRef, useState } from 'react';
import type { Video } from '../lib/types';
import { fmt } from '../lib/fmt';
import { paletteFor } from '../lib/palettes';
import { VideoFrame } from '../components/VideoFrame';
import {
  BagIcon,
  BookmarkIcon,
  ChevRightIcon,
  ClockIcon,
  CommentIcon,
  HeartIcon,
  PinIcon,
  SearchIcon,
  ShareIcon,
  SpeakerIcon,
  StarIcon,
} from '../components/Icons';
import { useRecordWatch, useToggleLike, useToggleSave } from '../api/queries';

interface Props {
  reels: Video[];
  onOpenRestaurant: (reel: Video) => void;
  onOpenComments: (reel: Video) => void;
}

interface DragState {
  active: boolean;
  startY: number;
  dy: number;
  startTime: number;
  lastTap: number;
}

interface FloatingHeart {
  id: string;
  x: number;
  y: number;
  rot: number;
}

export function FeedScreen({ reels, onOpenRestaurant, onOpenComments }: Props) {
  const [idx, setIdx] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const [hearts, setHearts] = useState<FloatingHeart[]>([]);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [likeBump, setLikeBump] = useState(0);
  const [saveBump, setSaveBump] = useState(0);

  const dragRef = useRef<DragState>({ active: false, startY: 0, dy: 0, startTime: 0, lastTap: 0 });
  const wheelCooldown = useRef(false);

  const likeMut = useToggleLike();
  const saveMut = useToggleSave();
  const watchMut = useRecordWatch();

  const reel = reels[idx];

  useEffect(() => {
    const stored = Number(localStorage.getItem('fr_idx'));
    if (Number.isFinite(stored) && stored > 0 && stored < reels.length) setIdx(stored);
  }, [reels.length]);

  useEffect(() => {
    localStorage.setItem('fr_idx', String(idx));
  }, [idx]);

  const go = useCallback(
    (newIdx: number) => {
      const clamped = Math.max(0, Math.min(reels.length - 1, newIdx));
      if (clamped !== idx) {
        setIdx(clamped);
        setDragOffset(0);
        setPlaying(true);
      }
    },
    [idx, reels.length],
  );

  useEffect(() => {
    if (!reel) return;
    const id = reel.id;
    const t = setTimeout(() => watchMut.mutate(id), 1500);
    return () => clearTimeout(t);
  }, [reel?.id]);

  const togglePlay = () => setPlaying((p) => !p);

  const toggleLike = useCallback(() => {
    if (!reel) return;
    likeMut.mutate(reel);
    setLikeBump((b) => b + 1);
  }, [reel, likeMut]);

  const toggleSave = useCallback(() => {
    if (!reel) return;
    saveMut.mutate(reel);
    setSaveBump((b) => b + 1);
  }, [reel, saveMut]);

  const spawnHeart = (x: number, y: number) => {
    const id = Math.random().toString(36).slice(2);
    setHearts((h) => [...h, { id, x, y, rot: (Math.random() - 0.5) * 30 }]);
    setTimeout(() => setHearts((h) => h.filter((it) => it.id !== id)), 900);
    if (reel && !reel.isLiked) toggleLike();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const tgt = e.target as HTMLElement;
    if (tgt.closest('[data-no-swipe]')) return;
    dragRef.current = {
      active: true,
      startY: e.clientY,
      dy: 0,
      startTime: Date.now(),
      lastTap: dragRef.current.lastTap,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    dragRef.current.dy = dy;
    setDragOffset(dy);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    const dy = d.dy;
    const dt = Date.now() - d.startTime;
    const v = Math.abs(dy) / Math.max(1, dt);
    const threshold = 60;

    if (Math.abs(dy) < 8 && dt < 260) {
      const now = Date.now();
      if (now - d.lastTap < 300) {
        const rect = e.currentTarget.getBoundingClientRect();
        spawnHeart(e.clientX - rect.left, e.clientY - rect.top);
        d.lastTap = 0;
      } else {
        d.lastTap = now;
        setTimeout(() => {
          if (dragRef.current.lastTap === now) {
            togglePlay();
            dragRef.current.lastTap = 0;
          }
        }, 280);
      }
      setDragOffset(0);
      return;
    }

    if (dy < -threshold || (v > 0.5 && dy < -20)) {
      go(idx + 1);
      return;
    }
    if (dy > threshold || (v > 0.5 && dy > 20)) {
      go(idx - 1);
      return;
    }
    setDragOffset(0);
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 20) return;
    if (wheelCooldown.current) return;
    wheelCooldown.current = true;
    setTimeout(() => {
      wheelCooldown.current = false;
    }, 400);
    go(idx + (e.deltaY > 0 ? 1 : -1));
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t) {
        const tag = t.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || t.isContentEditable) return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        go(idx + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        go(idx - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [idx, go]);

  if (!reel) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-[var(--ink-mute)]">
        No reels yet. Pull a fresh feed or post one.
      </div>
    );
  }

  const isLiked = !!reel.isLiked;
  const isSaved = !!reel.isSaved;

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <div className="absolute left-0 right-0 z-20 flex items-center justify-center gap-5" style={{ top: 56, padding: '6px 20px' }}>
        <div className="app-label absolute" style={{ left: 20, color: 'rgba(255,255,255,0.7)' }}>
          FOODREELS
        </div>
        <button data-no-swipe className="px-1 py-1.5" style={{ color: 'rgba(255,255,255,0.55)', fontSize: 15, fontWeight: 500 }}>
          Following
        </button>
        <button
          data-no-swipe
          className="px-1 py-1.5"
          style={{ color: '#fff', fontSize: 15, fontWeight: 600, borderBottom: '2px solid #fff' }}
        >
          For You
        </button>
        <button data-no-swipe className="absolute" style={{ right: 20, color: '#fff' }}>
          <SearchIcon />
        </button>
      </div>

      <div className="absolute z-20 flex gap-[3px] items-center" style={{ top: 104, left: 20, right: 20, height: 2 }}>
        {reels.map((_, i) => (
          <div
            key={i}
            className="flex-1 relative overflow-hidden"
            style={{
              height: 2,
              borderRadius: 2,
              background:
                i < idx
                  ? 'rgba(255,255,255,0.65)'
                  : i === idx
                    ? 'rgba(255,255,255,0.25)'
                    : 'rgba(255,255,255,0.18)',
            }}
          >
            {i === idx && (
              <div
                className="progress-fill absolute top-0 left-0 bottom-0"
                style={{ width: '62%', background: '#fff', opacity: 0.85 }}
              />
            )}
          </div>
        ))}
      </div>

      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="absolute inset-0 select-none"
        style={{ touchAction: 'none' }}
      >
        {[-1, 0, 1].map((offset) => {
          const i = idx + offset;
          if (i < 0 || i >= reels.length) return null;
          const r = reels[i];
          const y = offset * 100;
          return (
            <div
              key={r.id}
              className="absolute inset-0"
              style={{
                transform: `translateY(calc(${y}% + ${dragOffset}px))`,
                transition: dragRef.current.active ? 'none' : 'transform 360ms cubic-bezier(.2,.8,.2,1)',
              }}
            >
              <VideoFrame reel={r} isActive={offset === 0} playing={offset === 0 ? playing : false} muted={muted} />
            </div>
          );
        })}

        {hearts.map((h) => (
          <div
            key={h.id}
            className="animate-heart-burst absolute pointer-events-none"
            style={{ left: h.x, top: h.y, transform: `translate(-50%,-50%) rotate(${h.rot}deg)`, color: '#ff5a5f' }}
          >
            <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor" style={{ filter: 'drop-shadow(0 6px 20px rgba(0,0,0,0.5))' }}>
              <path d="M12 21s-7.5-4.5-9.6-9.3C1 8.4 3 5 6.5 5c2 0 3.5 1.1 4.5 2.6C12 6.1 13.5 5 15.5 5 19 5 21 8.4 21.6 11.7 19.5 16.5 12 21 12 21z" />
            </svg>
          </div>
        ))}
      </div>

      <RightRail
        reel={reel}
        isLiked={isLiked}
        isSaved={isSaved}
        muted={muted}
        likeBump={likeBump}
        saveBump={saveBump}
        onToggleLike={toggleLike}
        onToggleSave={toggleSave}
        onComments={() => onOpenComments(reel)}
        onMute={() => setMuted((m) => !m)}
      />

      <BottomPanel reel={reel} onOrder={() => onOpenRestaurant(reel)} />
    </div>
  );
}

function RightRail({
  reel,
  isLiked,
  isSaved,
  muted,
  likeBump,
  saveBump,
  onToggleLike,
  onToggleSave,
  onComments,
  onMute,
}: {
  reel: Video;
  isLiked: boolean;
  isSaved: boolean;
  muted: boolean;
  likeBump: number;
  saveBump: number;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onComments: () => void;
  onMute: () => void;
}) {
  const palette = paletteFor(reel.dishName);
  const author = reel.restaurantName.split(' ')[0] || 'chef';
  return (
    <div data-no-swipe className="absolute z-30 flex flex-col items-center gap-[18px]" style={{ right: 14, bottom: 240 }}>
      <div className="relative">
        <div
          className="rounded-full border-2 border-white flex items-center justify-center display serif-italic font-semibold"
          style={{
            width: 44,
            height: 44,
            background: `linear-gradient(135deg, ${palette.c}, ${palette.b})`,
            color: '#0e100c',
            fontSize: 18,
          }}
        >
          {author[0]?.toUpperCase()}
        </div>
        <div
          className="absolute left-1/2 -translate-x-1/2 rounded-full bg-white text-black flex items-center justify-center"
          style={{ bottom: -6, width: 18, height: 18, fontSize: 14, fontWeight: 700, lineHeight: 1 }}
        >
          +
        </div>
      </div>

      <div key={'l' + likeBump}>
        <RailAction
          icon={<HeartIcon filled={isLiked} />}
          label={fmt(reel.likeCount)}
          active={isLiked}
          pop={likeBump > 0}
          activeColor="#ff6b6b"
          onClick={onToggleLike}
        />
      </div>
      <RailAction icon={<CommentIcon />} label="Comments" onClick={onComments} />
      <div key={'s' + saveBump}>
        <RailAction
          icon={<BookmarkIcon filled={isSaved} />}
          label={isSaved ? 'Saved' : 'Save'}
          active={isSaved}
          pop={saveBump > 0}
          activeColor="#e6c24a"
          onClick={onToggleSave}
        />
      </div>
      <RailAction icon={<ShareIcon />} label="Share" />
      <RailAction icon={<SpeakerIcon muted={muted} />} label={muted ? 'Muted' : 'Sound'} onClick={onMute} />
    </div>
  );
}

function RailAction({
  icon,
  label,
  active,
  pop,
  activeColor = '#ff6b6b',
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  pop?: boolean;
  activeColor?: string;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1.5" style={{ color: active ? activeColor : '#fff' }}>
      <div
        className={`rounded-full flex items-center justify-center ${pop ? 'animate-like-pop' : ''}`}
        style={{
          width: 46,
          height: 46,
          background: 'rgba(0,0,0,0.28)',
          backdropFilter: 'blur(12px)',
          border: '0.5px solid rgba(255,255,255,0.18)',
          color: active ? activeColor : '#fff',
        }}
      >
        {icon}
      </div>
      <span style={{ fontSize: 11, fontWeight: 500, textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>{label}</span>
    </button>
  );
}

function BottomPanel({ reel, onOrder }: { reel: Video; onOrder: () => void }) {
  return (
    <div
      data-no-swipe
      key={reel.id + '-info'}
      className="glass absolute z-25"
      style={{ left: 12, right: 12, bottom: 96, padding: '16px 18px', borderRadius: 22 }}
    >
      <div className="animate-ink-rise flex items-center gap-2 mb-2">
        <span
          className="font-mono uppercase"
          style={{ fontSize: 10, letterSpacing: '0.18em', color: 'var(--accent)' }}
        >
          ▸ {reel.dishName}
        </span>
        <span style={{ color: 'rgba(244,239,227,0.25)' }}>·</span>
        <span style={{ fontSize: 12, color: 'var(--ink-dim)' }}>@{reel.restaurantName.split(' ').join('').toLowerCase()}</span>
      </div>

      <div
        className="display animate-ink-rise"
        style={{ fontSize: 24, lineHeight: 1.1, fontWeight: 400, marginBottom: 6, animationDelay: '40ms' }}
      >
        <span className="serif-italic" style={{ color: 'var(--accent)' }}>{reel.dishName}</span>
        <span style={{ color: 'var(--ink-dim)', fontSize: 14, fontFamily: 'Geist, sans-serif', fontWeight: 400 }}>
          {' '}· {reel.title}
        </span>
      </div>

      <div
        className="animate-ink-rise flex items-center gap-2 mb-3.5"
        style={{ fontSize: 13, color: 'var(--ink-dim)', animationDelay: '80ms' }}
      >
        <span style={{ color: 'var(--ink)' }}>{reel.restaurantName}</span>
        <span style={{ color: 'rgba(244,239,227,0.25)' }}>·</span>
        <span className="inline-flex items-center gap-1">
          <PinIcon /> {reel.location}
        </span>
      </div>

      <div className="animate-ink-rise flex gap-2 items-center" style={{ animationDelay: '140ms' }}>
        <button
          onClick={onOrder}
          className="flex-1 rounded-2xl flex items-center justify-center gap-2"
          style={{
            height: 48,
            background: 'var(--accent)',
            color: '#0b0d08',
            fontWeight: 600,
            fontSize: 15,
            boxShadow: '0 6px 20px -6px oklch(0.72 0.12 135 / 0.6)',
          }}
        >
          <BagIcon />
          <span>Order</span>
          <span style={{ opacity: 0.6 }} className="inline-flex items-center ml-1">
            <ChevRightIcon />
          </span>
        </button>
        <button
          onClick={onOrder}
          className="glass flex items-center gap-2.5 rounded-full"
          style={{ padding: '8px 10px 8px 12px', color: 'var(--ink)', fontSize: 12 }}
        >
          <span className="inline-flex items-center gap-1" style={{ color: 'var(--accent-2)' }}>
            <StarIcon /> <span style={{ color: 'var(--ink)', fontWeight: 500 }}>4.7</span>
          </span>
          <span style={{ width: 1, height: 10, background: 'rgba(244,239,227,0.2)' }} />
          <span className="inline-flex items-center gap-1" style={{ color: 'var(--ink-dim)' }}>
            <ClockIcon /> <span style={{ color: 'var(--ink)' }}>25m</span>
          </span>
        </button>
      </div>
    </div>
  );
}
