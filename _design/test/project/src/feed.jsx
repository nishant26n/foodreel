// Feed screen — full-bleed vertical video feed.
// Gestures: vertical drag with momentum + wheel. Double-tap = heart burst.
// Tap single = play/pause. Right-rail actions: like / save / comments / share / mute.
// Bottom glass panel: title + dish + restaurant + location + Order CTA + info pill.

const { useState, useEffect, useRef, useCallback } = React;

// Striped placeholder "video" — cuisine-tinted gradient + big dish title etched in.
// Gives the feed visual variety without hand-drawing food.
function VideoFrame({ reel, playing, isActive }) {
  const { a, b, c, label } = reel.look;
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: `linear-gradient(160deg, ${a} 0%, ${b} 60%, ${a} 100%)`,
      overflow: 'hidden',
    }}>
      {/* diagonal stripe overlay */}
      <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />

      {/* soft radial top-right */}
      <div style={{
        position: 'absolute', top: -60, right: -60, width: 260, height: 260,
        background: `radial-gradient(circle, ${c}33 0%, transparent 70%)`,
        filter: 'blur(8px)',
      }} />

      {/* big "dish" letter mark — uses first letter of dish */}
      <div className="display" style={{
        position: 'absolute', left: -10, bottom: 140,
        fontSize: 320, lineHeight: 0.85, color: c,
        opacity: 0.18, fontWeight: 500, letterSpacing: '-0.04em',
        fontStyle: 'italic', pointerEvents: 'none',
      }}>
        {reel.dish[0]}
      </div>

      {/* placeholder label strip */}
      <div className="mono" style={{
        position: 'absolute', top: 120, left: 20,
        fontSize: 10, letterSpacing: '0.22em', color: `${c}cc`,
      }}>
        [ {label} · 00:{String((reel.id.charCodeAt(1) * 7) % 60).padStart(2,'0')} ]
      </div>

      {/* subtle bottom darkening for text legibility */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(to bottom, transparent 35%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.72) 100%)',
      }} />

      {/* top-edge darkening for status bar legibility */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 140,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)',
      }} />

      {/* play icon pulse when paused */}
      {isActive && !playing && (
        <div className="fade-in" style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 80, height: 80, borderRadius: 999,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(10px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="32" height="36" viewBox="0 0 24 24" fill="#fff">
            <path d="M6 4v16l14-8z"/>
          </svg>
        </div>
      )}
    </div>
  );
}

// Format K/M for counts
function fmt(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'K';
  return String(n);
}

// Right-rail action button with label.
function RailAction({ icon, label, active, pop, onClick, activeColor = '#ff6b6b' }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: 'transparent', border: 0, padding: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
        color: active ? activeColor : '#fff',
        cursor: 'pointer', WebkitTapHighlightColor: 'transparent',
      }}
    >
      <div className={pop ? 'like-pop' : ''} style={{
        width: 46, height: 46, borderRadius: 999,
        background: 'rgba(0,0,0,0.28)',
        backdropFilter: 'blur(12px)',
        border: '0.5px solid rgba(255,255,255,0.18)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: active ? activeColor : '#fff',
      }}>
        {icon}
      </div>
      <span style={{ fontSize: 11, fontWeight: 500, textShadow: '0 1px 2px rgba(0,0,0,0.6)' }}>
        {label}
      </span>
    </button>
  );
}

function InfoPill({ reel, solid, onOrder }) {
  return (
    <button
      onClick={onOrder}
      className={solid ? '' : 'glass'}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '8px 10px 8px 12px',
        borderRadius: 999,
        background: solid ? 'rgba(14,16,12,0.85)' : undefined,
        border: solid ? '0.5px solid rgba(244,239,227,0.14)' : undefined,
        color: '#f4efe3', fontSize: 12, cursor: 'pointer',
        fontFamily: 'inherit',
      }}
    >
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent-2)' }}>
        {I.star} <span style={{ color: '#f4efe3', fontWeight: 500 }}>{reel.rating}</span>
      </span>
      <span style={{ width: 1, height: 10, background: 'rgba(244,239,227,0.2)' }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ink-dim)' }}>
        {I.clock} <span style={{ color: '#f4efe3' }}>{reel.eta}</span>
      </span>
      <span style={{ width: 1, height: 10, background: 'rgba(244,239,227,0.2)' }} />
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--ink-dim)' }}>
        {I.pin} <span style={{ color: '#f4efe3' }}>{reel.distance}</span>
      </span>
    </button>
  );
}

function FeedScreen({ state, setState, tweaks, onOpenRestaurant, onOpenComments, onTabChange }) {
  const {
    idx, liked, saved, muted, playingMap,
  } = state;
  const containerRef = useRef(null);
  const dragRef = useRef({ active: false, startY: 0, dy: 0, startTime: 0, lastTap: 0 });
  const [dragOffset, setDragOffset] = useState(0);
  const [hearts, setHearts] = useState([]); // floating heart bursts with positions
  const [likeBump, setLikeBump] = useState(0); // counter to re-trigger rail pop anim
  const [saveBump, setSaveBump] = useState(0);

  const reels = FR.REELS;
  const reel = reels[idx];

  const go = (newIdx) => {
    const clamped = Math.max(0, Math.min(reels.length - 1, newIdx));
    if (clamped !== idx) {
      setState(s => ({ ...s, idx: clamped }));
      setDragOffset(0);
    }
  };

  const toggleLike = () => {
    setState(s => {
      const wasLiked = s.liked[reel.id];
      return { ...s, liked: { ...s.liked, [reel.id]: !wasLiked } };
    });
    setLikeBump(b => b + 1);
  };
  const toggleSave = () => {
    setState(s => ({ ...s, saved: { ...s.saved, [reel.id]: !s.saved[reel.id] } }));
    setSaveBump(b => b + 1);
  };
  const togglePlay = () => {
    setState(s => ({ ...s, playingMap: { ...s.playingMap, [reel.id]: !(s.playingMap[reel.id] ?? true) } }));
  };

  const spawnHeart = (x, y) => {
    const id = Math.random().toString(36).slice(2);
    setHearts(h => [...h, { id, x, y, rot: (Math.random() - 0.5) * 30 }]);
    setTimeout(() => setHearts(h => h.filter(h => h.id !== id)), 900);
    if (!state.liked[reel.id]) {
      setState(s => ({ ...s, liked: { ...s.liked, [reel.id]: true } }));
      setLikeBump(b => b + 1);
    }
  };

  // gestures
  const onPointerDown = (e) => {
    const tgt = e.target;
    if (tgt.closest && tgt.closest('[data-no-swipe]')) return;
    dragRef.current = {
      active: true, startY: e.clientY, dy: 0,
      startTime: Date.now(),
      lastTap: dragRef.current.lastTap,
      startX: e.clientX,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dy = e.clientY - dragRef.current.startY;
    dragRef.current.dy = dy;
    setDragOffset(dy);
  };
  const onPointerUp = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    const dy = d.dy;
    const dt = Date.now() - d.startTime;
    const v = Math.abs(dy) / Math.max(1, dt); // px/ms
    const threshold = 60;

    // detect tap (small move, short time)
    if (Math.abs(dy) < 8 && dt < 260) {
      const now = Date.now();
      if (now - d.lastTap < 300) {
        // double tap
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        spawnHeart(x, y);
        d.lastTap = 0;
      } else {
        d.lastTap = now;
        // single-tap: wait briefly, then toggle play if no double-tap fired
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

    if (dy < -threshold || v > 0.5 && dy < -20) { go(idx + 1); return; }
    if (dy > threshold  || v > 0.5 && dy > 20)  { go(idx - 1); return; }
    setDragOffset(0);
  };

  const onWheel = (e) => {
    if (Math.abs(e.deltaY) < 20) return;
    if (wheelCooldownRef.current) return;
    wheelCooldownRef.current = true;
    setTimeout(() => { wheelCooldownRef.current = false; }, 400);
    go(idx + (e.deltaY > 0 ? 1 : -1));
  };
  const wheelCooldownRef = useRef(false);

  // keyboard
  useEffect(() => {
    const h = (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); go(idx + 1); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); go(idx - 1); }
      if (e.key === ' ')         { e.preventDefault(); togglePlay(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [idx]);

  const playing = state.playingMap[reel.id] ?? true;
  const isLiked = !!liked[reel.id];
  const isSaved = !!saved[reel.id];
  const likeCount = reel.likes + (isLiked ? 1 : 0);

  // layout variant
  const densityRich = tweaks.density === 'rich';
  const solidPanel = tweaks.panel === 'solid';

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#000', overflow: 'hidden' }}>
      {/* Header — logo + tabs */}
      <div style={{
        position: 'absolute', top: 56, left: 0, right: 0, zIndex: 20,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
        padding: '6px 20px',
      }}>
        <div className="app-label" style={{ position: 'absolute', left: 20, color: 'rgba(255,255,255,0.7)' }}>
          FOODREELS
        </div>
        <button data-no-swipe style={{
          background: 'transparent', border: 0, color: 'rgba(255,255,255,0.55)',
          fontSize: 15, fontWeight: 500, padding: '6px 4px', cursor: 'pointer',
        }}>Following</button>
        <button data-no-swipe style={{
          background: 'transparent', border: 0, color: '#fff',
          fontSize: 15, fontWeight: 600, padding: '6px 4px', cursor: 'pointer',
          borderBottom: '2px solid #fff',
        }}>For You</button>
        <button data-no-swipe style={{
          position: 'absolute', right: 20, background: 'transparent', border: 0, color: '#fff', cursor: 'pointer',
        }}>{I.search}</button>
      </div>

      {/* Progress bar — top */}
      <div style={{
        position: 'absolute', top: 104, left: 20, right: 20, height: 2, zIndex: 20,
        display: 'flex', gap: 3, alignItems: 'center',
      }}>
        {reels.map((_, i) => (
          <div key={i} style={{
            flex: 1, height: 2, borderRadius: 2,
            background: i < idx ? 'rgba(255,255,255,0.65)' : i === idx ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.18)',
            overflow: 'hidden', position: 'relative',
          }}>
            {i === idx && <div className="progress-fill" style={{
              position: 'absolute', top: 0, left: 0, bottom: 0,
              width: playing ? '62%' : '62%',
              background: '#fff', opacity: 0.85,
            }} />}
          </div>
        ))}
      </div>

      {/* Feed stack with drag translation */}
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        style={{
          position: 'absolute', inset: 0,
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {[-1, 0, 1].map(offset => {
          const i = idx + offset;
          if (i < 0 || i >= reels.length) return null;
          const r = reels[i];
          const y = offset * 100; // vh-equivalent
          return (
            <div key={r.id} style={{
              position: 'absolute', inset: 0,
              transform: `translateY(calc(${y}% + ${dragOffset}px))`,
              transition: dragRef.current.active ? 'none' : 'transform 360ms cubic-bezier(.2,.8,.2,1)',
            }}>
              <VideoFrame reel={r} playing={offset === 0 ? playing : false} isActive={offset === 0} />
            </div>
          );
        })}

        {/* Floating heart burst(s) on double tap */}
        {hearts.map(h => (
          <div key={h.id} className="heart-burst" style={{
            position: 'absolute', left: h.x, top: h.y,
            transform: `translate(-50%,-50%) rotate(${h.rot}deg)`,
            pointerEvents: 'none', color: '#ff5a5f',
          }}>
            <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor" style={{ filter: 'drop-shadow(0 6px 20px rgba(0,0,0,0.5))' }}>
              <path d="M12 21s-7.5-4.5-9.6-9.3C1 8.4 3 5 6.5 5c2 0 3.5 1.1 4.5 2.6C12 6.1 13.5 5 15.5 5 19 5 21 8.4 21.6 11.7 19.5 16.5 12 21 12 21z"/>
            </svg>
          </div>
        ))}
      </div>

      {/* RIGHT RAIL */}
      <div data-no-swipe style={{
        position: 'absolute', right: 14, bottom: densityRich ? 280 : 240,
        display: 'flex', flexDirection: 'column', gap: 18, zIndex: 30,
        alignItems: 'center',
      }}>
        {/* Author avatar */}
        <div style={{ position: 'relative' }}>
          <div style={{
            width: 44, height: 44, borderRadius: 999,
            background: `linear-gradient(135deg, ${reel.look.c}, ${reel.look.b})`,
            border: '2px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Fraunces, serif', fontStyle: 'italic', color: '#0e100c', fontWeight: 600,
            fontSize: 18,
          }}>{reel.author[0]}</div>
          <div style={{
            position: 'absolute', bottom: -6, left: '50%', transform: 'translateX(-50%)',
            width: 18, height: 18, borderRadius: 999, background: '#fff',
            color: '#0e100c', fontSize: 14, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1,
          }}>+</div>
        </div>

        <div key={'l' + likeBump}>
          <RailAction
            icon={I.heart(isLiked)}
            label={fmt(likeCount)}
            active={isLiked}
            pop={likeBump > 0}
            onClick={toggleLike}
          />
        </div>
        <div key={'c' + idx}>
          <RailAction icon={I.comment} label={fmt(reel.comments)} onClick={onOpenComments} />
        </div>
        <div key={'s' + saveBump}>
          <RailAction
            icon={I.bookmark(isSaved)}
            label={fmt(reel.saves + (isSaved ? 1 : 0))}
            active={isSaved}
            pop={saveBump > 0}
            activeColor="#e6c24a"
            onClick={toggleSave}
          />
        </div>
        <RailAction icon={I.share} label="Share" />
        <RailAction
          icon={I.speaker(muted)}
          label={muted ? 'Muted' : 'Sound'}
          onClick={() => setState(s => ({ ...s, muted: !s.muted }))}
        />
      </div>

      {/* BOTTOM PANEL */}
      <div
        data-no-swipe
        key={reel.id + '-info'}
        className={solidPanel ? '' : 'glass'}
        style={{
          position: 'absolute', left: 12, right: 12, bottom: 96,
          padding: '16px 18px 16px',
          borderRadius: 22,
          background: solidPanel ? 'rgba(14,16,12,0.88)' : undefined,
          border: solidPanel ? '0.5px solid rgba(244,239,227,0.14)' : undefined,
          zIndex: 25,
        }}
      >
        <div className="ink-rise" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <span className="mono" style={{
            fontSize: 10, letterSpacing: '0.18em', color: 'var(--accent)', textTransform: 'uppercase',
          }}>
            ▸ {reel.cuisine}
          </span>
          <span style={{ color: 'rgba(244,239,227,0.25)' }}>·</span>
          <span style={{ fontSize: 12, color: 'var(--ink-dim)' }}>@{reel.author}</span>
        </div>

        <div className="display ink-rise" style={{
          fontSize: 26, lineHeight: 1.1, fontWeight: 400,
          color: 'var(--ink)', marginBottom: 6, animationDelay: '40ms',
        }}>
          <span className="serif-italic" style={{ color: 'var(--accent)' }}>{reel.dish}</span>
          <span style={{ color: 'var(--ink-dim)', fontSize: 15, fontFamily: 'Geist, sans-serif', fontWeight: 400 }}>
            {' '}· {reel.title}
          </span>
        </div>

        <div className="ink-rise" style={{
          display: 'flex', alignItems: 'center', gap: 8,
          fontSize: 13, color: 'var(--ink-dim)', marginBottom: 14,
          animationDelay: '80ms',
        }}>
          <span style={{ color: 'var(--ink)' }}>{reel.restaurant}</span>
          <span style={{ color: 'rgba(244,239,227,0.25)' }}>·</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
            {I.pin} {reel.location}
          </span>
        </div>

        {densityRich && (
          <div className="ink-rise" style={{
            fontSize: 13, color: 'var(--ink-dim)', marginBottom: 12,
            animationDelay: '120ms', lineHeight: 1.45,
          }}>
            {reel.caption}
          </div>
        )}

        <div className="ink-rise" style={{ display: 'flex', gap: 8, alignItems: 'center', animationDelay: '140ms' }}>
          {/* Primary CTA */}
          <button
            onClick={onOpenRestaurant}
            style={{
              flex: 1, height: 48, borderRadius: 14,
              background: 'var(--accent)',
              border: 0, cursor: 'pointer',
              color: '#0b0d08', fontWeight: 600, fontSize: 15,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              boxShadow: '0 6px 20px -6px oklch(0.72 0.12 135 / 0.6)',
              fontFamily: 'inherit',
            }}
          >
            {I.bag}
            <span>Order · {reel.price}</span>
            <span style={{ opacity: 0.6, display: 'inline-flex', alignItems: 'center', marginLeft: 2 }}>{I.chevRight}</span>
          </button>
          <InfoPill reel={reel} solid={solidPanel} onOrder={onOpenRestaurant} />
        </div>
      </div>
    </div>
  );
}

window.FeedScreen = FeedScreen;
window.fmt = fmt;
