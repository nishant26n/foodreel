// Restaurant sheet (Order CTA) + Comments drawer.
// Both slide up from bottom, with dimmed backdrop.

function Backdrop({ onClose, visible }) {
  if (!visible) return null;
  return (
    <div
      className="fade-in"
      onClick={onClose}
      style={{
        position: 'absolute', inset: 0,
        background: 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(2px)',
        zIndex: 60,
      }}
    />
  );
}

function RestaurantSheet({ reel, onClose, onAddToBag }) {
  const [added, setAdded] = React.useState(false);
  const [qty, setQty] = React.useState(1);
  if (!reel) return null;
  return (
    <div
      className="sheet-up"
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        background: '#0e100c', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        zIndex: 70, padding: '10px 0 24px',
        maxHeight: '86%', overflow: 'hidden', display: 'flex', flexDirection: 'column',
        boxShadow: '0 -20px 60px rgba(0,0,0,0.5)',
      }}
    >
      {/* grabber */}
      <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 0 10px' }}>
        <div style={{ width: 40, height: 4, borderRadius: 4, background: 'rgba(244,239,227,0.2)' }} />
      </div>

      <div style={{ overflow: 'auto', flex: 1 }} className="no-scrollbar">
        {/* hero */}
        <div style={{
          margin: '0 16px 14px',
          height: 150, borderRadius: 18, overflow: 'hidden', position: 'relative',
          background: `linear-gradient(135deg, ${reel.look.a}, ${reel.look.b})`,
        }}>
          <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
          <div className="display serif-italic" style={{
            position: 'absolute', left: 16, bottom: 14, fontSize: 30,
            color: reel.look.c, textShadow: '0 2px 10px rgba(0,0,0,0.3)',
          }}>
            {reel.dish}
          </div>
          <div className="mono" style={{
            position: 'absolute', top: 12, left: 16, fontSize: 10,
            letterSpacing: '0.18em', color: 'rgba(255,255,255,0.6)',
          }}>
            {reel.look.label}
          </div>
        </div>

        {/* restaurant header */}
        <div style={{ padding: '0 20px 16px' }}>
          <div className="mono" style={{
            fontSize: 10, color: 'var(--accent)', letterSpacing: '0.2em', marginBottom: 6,
          }}>RESTAURANT</div>
          <div className="display" style={{ fontSize: 26, fontWeight: 500, color: 'var(--ink)', lineHeight: 1.15 }}>
            {reel.restaurant}
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 8, color: 'var(--ink-dim)', fontSize: 13, alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: 'var(--accent-2)' }}>
              {I.star} <span style={{ color: 'var(--ink)' }}>{reel.rating}</span>
            </span>
            <span>·</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{I.clock} {reel.eta}</span>
            <span>·</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>{I.pin} {reel.distance}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-mute)', marginTop: 4 }}>{reel.location}</div>
        </div>

        <div style={{ height: 1, background: 'var(--line)', margin: '0 20px' }} />

        {/* menu item */}
        <div style={{ padding: '16px 20px 6px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{
            width: 72, height: 72, borderRadius: 12, flexShrink: 0,
            background: `linear-gradient(135deg, ${reel.look.b}, ${reel.look.c})`,
            border: '0.5px solid var(--line-2)',
          }} />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <div style={{ fontSize: 16, fontWeight: 500, color: 'var(--ink)', marginBottom: 2 }}>
                  {reel.dish}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-mute)', lineHeight: 1.4 }}>
                  {reel.caption}
                </div>
              </div>
              <div style={{ fontSize: 16, color: 'var(--ink)', fontWeight: 500, marginLeft: 12 }}>
                {reel.price}
              </div>
            </div>
          </div>
        </div>

        {/* quantity row */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '12px 20px 4px',
        }}>
          <span style={{ fontSize: 13, color: 'var(--ink-dim)' }}>Quantity</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(244,239,227,0.06)', borderRadius: 999, padding: '4px 6px' }}>
            <button onClick={() => setQty(q => Math.max(1, q - 1))} style={qtyBtn}>–</button>
            <span style={{ minWidth: 16, textAlign: 'center', fontWeight: 500 }}>{qty}</span>
            <button onClick={() => setQty(q => q + 1)} style={qtyBtn}>+</button>
          </div>
        </div>

        {/* reviews preview */}
        <div style={{ padding: '18px 20px 6px' }}>
          <div className="mono" style={{
            fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.2em', marginBottom: 10,
          }}>WHAT DINERS SAY</div>
          {[
            { u: 'maya.l', t: '“Best in the neighborhood, hands down.”' },
            { u: 'dev.k',  t: '“Arrived in 20. Broth still piping.”' },
          ].map((r, i) => (
            <div key={i} style={{
              display: 'flex', gap: 10, alignItems: 'flex-start',
              padding: '8px 0', borderTop: i === 0 ? 'none' : '0.5px solid var(--line)',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: 999,
                background: 'linear-gradient(135deg, #2a3224, #4a5a3a)',
                flexShrink: 0,
              }} />
              <div>
                <div style={{ fontSize: 12, color: 'var(--ink-dim)' }}>@{r.u}</div>
                <div style={{ fontSize: 13, color: 'var(--ink)', marginTop: 2 }}>{r.t}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* bottom CTA */}
      <div style={{
        padding: '14px 16px 0', borderTop: '0.5px solid var(--line)',
        display: 'flex', gap: 10, alignItems: 'center',
        background: '#0e100c',
      }}>
        <button onClick={onClose} style={{
          width: 48, height: 50, borderRadius: 14,
          background: 'rgba(244,239,227,0.06)', border: 0, color: 'var(--ink)',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          {I.close}
        </button>
        <button
          onClick={() => { setAdded(true); setTimeout(() => { onAddToBag(); setAdded(false); }, 700); }}
          disabled={added}
          style={{
            flex: 1, height: 50, borderRadius: 14,
            background: added ? 'var(--accent-2)' : 'var(--accent)',
            border: 0, cursor: 'pointer',
            color: '#0b0d08', fontWeight: 600, fontSize: 15,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'background 200ms',
            fontFamily: 'inherit',
          }}
        >
          {added ? <>{I.check} Added to bag</> : <>Order · {reel.price}{qty > 1 ? ` × ${qty}` : ''}</>}
        </button>
      </div>
    </div>
  );
}
const qtyBtn = {
  width: 28, height: 28, borderRadius: 999, background: 'transparent',
  border: 0, color: 'var(--ink)', fontSize: 18, cursor: 'pointer', fontFamily: 'inherit',
};

function CommentsDrawer({ reel, onClose }) {
  const [text, setText] = React.useState('');
  const [items, setItems] = React.useState(FR.COMMENTS);
  const [liked, setLiked] = React.useState({});
  if (!reel) return null;
  const send = () => {
    if (!text.trim()) return;
    setItems(i => [{ u: 'you', t: text, likes: 0, when: 'now' }, ...i]);
    setText('');
  };
  return (
    <div
      className="sheet-up"
      style={{
        position: 'absolute', left: 0, right: 0, bottom: 0,
        background: '#0e100c', borderTopLeftRadius: 24, borderTopRightRadius: 24,
        zIndex: 70, height: '72%', display: 'flex', flexDirection: 'column',
        boxShadow: '0 -20px 60px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', padding: '8px 0 10px' }}>
        <div style={{ width: 40, height: 4, borderRadius: 4, background: 'rgba(244,239,227,0.2)' }} />
      </div>

      <div style={{
        padding: '4px 20px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '0.5px solid var(--line)',
      }}>
        <div style={{ fontSize: 16, fontWeight: 500 }}>
          Comments <span style={{ color: 'var(--ink-mute)', fontWeight: 400, marginLeft: 4 }}>{fmt(reel.comments)}</span>
        </div>
        <button onClick={onClose} style={{ background: 'transparent', border: 0, color: 'var(--ink-dim)', cursor: 'pointer' }}>
          {I.close}
        </button>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '6px 0' }} className="no-scrollbar">
        {items.map((c, i) => (
          <div key={i} style={{
            display: 'flex', gap: 10, alignItems: 'flex-start',
            padding: '12px 20px',
          }}>
            <div style={{
              width: 34, height: 34, borderRadius: 999,
              background: `linear-gradient(135deg, ${['#4a5a3a','#6a4a2a','#3a4a5a','#5a4a6a'][i % 4]}, ${reel.look.c})`,
              flexShrink: 0,
            }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-dim)' }}>
                @{c.u} <span style={{ color: 'var(--ink-mute)', marginLeft: 6 }}>{c.when}</span>
              </div>
              <div style={{ fontSize: 14, color: 'var(--ink)', marginTop: 2, lineHeight: 1.4 }}>
                {c.t}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-mute)', marginTop: 6 }}>Reply</div>
            </div>
            <button
              onClick={() => setLiked(l => ({ ...l, [i]: !l[i] }))}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'transparent', border: 0, cursor: 'pointer',
                color: liked[i] ? '#ff6b6b' : 'var(--ink-mute)',
                fontSize: 10,
              }}>
              <div style={{ width: 20, height: 20 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill={liked[i] ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 21s-7.5-4.5-9.6-9.3C1 8.4 3 5 6.5 5c2 0 3.5 1.1 4.5 2.6C12 6.1 13.5 5 15.5 5 19 5 21 8.4 21.6 11.7 19.5 16.5 12 21 12 21z"/>
                </svg>
              </div>
              <span>{c.likes + (liked[i] ? 1 : 0)}</span>
            </button>
          </div>
        ))}
      </div>

      {/* composer */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 16px 20px',
        borderTop: '0.5px solid var(--line)', background: '#0e100c',
      }}>
        <div style={{
          width: 32, height: 32, borderRadius: 999,
          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
        }} />
        <div style={{
          flex: 1, background: 'rgba(244,239,227,0.06)',
          borderRadius: 999, display: 'flex', alignItems: 'center', padding: '4px 6px 4px 16px',
        }}>
          <input
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && send()}
            placeholder="Add a comment…"
            style={{
              flex: 1, background: 'transparent', border: 0, color: 'var(--ink)',
              fontSize: 14, outline: 'none', padding: '8px 0',
            }}
          />
          <button
            onClick={send}
            disabled={!text.trim()}
            style={{
              width: 34, height: 34, borderRadius: 999,
              background: text.trim() ? 'var(--accent)' : 'rgba(244,239,227,0.08)',
              border: 0, cursor: text.trim() ? 'pointer' : 'default',
              color: '#0b0d08', fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({ msg }) {
  if (!msg) return null;
  return (
    <div
      className="fade-in"
      style={{
        position: 'absolute', bottom: 110, left: '50%', transform: 'translateX(-50%)',
        background: 'rgba(14,16,12,0.92)',
        border: '0.5px solid rgba(244,239,227,0.18)',
        color: 'var(--ink)', padding: '10px 16px', borderRadius: 12,
        fontSize: 13, zIndex: 80, display: 'flex', alignItems: 'center', gap: 8,
        backdropFilter: 'blur(12px)',
      }}>
      <span style={{ color: 'var(--accent)' }}>{I.check}</span>
      {msg}
    </div>
  );
}

Object.assign(window, { RestaurantSheet, CommentsDrawer, Backdrop, Toast });
