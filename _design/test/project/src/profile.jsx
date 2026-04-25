// Profile screen — header + grid of uploaded reels + saved tab.

function ProfileScreen({ state, onOpenReel }) {
  const [tab, setTab] = React.useState('posts');
  const posts = FR.UPLOADED;
  const saved = FR.SAVED;
  const showing = tab === 'posts' ? posts : saved;

  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'var(--bg)', overflow: 'auto',
      paddingTop: 56,
    }} className="no-scrollbar">

      {/* Header bar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '14px 20px 10px',
      }}>
        <div className="app-label">@mira.tastes</div>
        <button style={{
          width: 36, height: 36, borderRadius: 999,
          background: 'rgba(244,239,227,0.06)',
          border: '0.5px solid rgba(244,239,227,0.12)',
          color: 'var(--ink-dim)', cursor: 'pointer',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.1a1.65 1.65 0 00-1-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09a1.65 1.65 0 001.51-1 1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33h0a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51h0a1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/>
          </svg>
        </button>
      </div>

      {/* Profile card */}
      <div style={{ padding: '8px 20px 18px', display: 'flex', gap: 18, alignItems: 'center' }}>
        <div style={{
          width: 84, height: 84, borderRadius: 999,
          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
          padding: 3, flexShrink: 0,
        }}>
          <div style={{
            width: '100%', height: '100%', borderRadius: 999,
            background: 'linear-gradient(135deg, #2a3224, #4d6a3a)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#0e100c', fontWeight: 600, fontSize: 30,
            fontFamily: 'Fraunces, serif', fontStyle: 'italic',
          }}>M</div>
        </div>
        <div style={{ flex: 1 }}>
          <div className="display" style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.1 }}>
            Mira Tan
          </div>
          <div style={{ fontSize: 12, color: 'var(--ink-mute)', marginTop: 2 }}>
            mira.tastes@gmail.com
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-dim)', marginTop: 8, lineHeight: 1.4 }}>
            Eating through NYC, one reel at a time.
          </div>
        </div>
      </div>

      {/* Stats */}
      <div style={{
        display: 'flex', gap: 12, padding: '0 20px 20px',
      }}>
        {[
          { n: posts.length, l: 'reels' },
          { n: '2.1K', l: 'followers' },
          { n: 342, l: 'following' },
          { n: saved.length, l: 'saved' },
        ].map((s, i) => (
          <div key={i} style={{
            flex: 1, padding: '12px 0', textAlign: 'center',
            background: 'rgba(244,239,227,0.04)',
            border: '0.5px solid rgba(244,239,227,0.08)',
            borderRadius: 12,
          }}>
            <div className="display" style={{ fontSize: 20, fontWeight: 500 }}>{s.n}</div>
            <div className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)', letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 2 }}>
              {s.l}
            </div>
          </div>
        ))}
      </div>

      {/* Tab switcher */}
      <div style={{
        display: 'flex', borderTop: '0.5px solid var(--line)',
        borderBottom: '0.5px solid var(--line)', padding: '0 20px',
      }}>
        {[
          { k: 'posts', label: 'Posts', icon: I.grid(tab === 'posts'), count: posts.length },
          { k: 'saved', label: 'Saved', icon: I.bookmark(tab === 'saved'), count: saved.length },
        ].map(t => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            style={{
              flex: 1, background: 'transparent', border: 0,
              padding: '14px 0',
              color: tab === t.k ? 'var(--ink)' : 'var(--ink-mute)',
              cursor: 'pointer',
              position: 'relative', display: 'flex',
              alignItems: 'center', justifyContent: 'center', gap: 8,
              fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
            }}>
            {t.icon}
            <span>{t.label}</span>
            <span style={{
              fontSize: 11, color: 'var(--ink-mute)',
              background: 'rgba(244,239,227,0.06)', padding: '1px 6px', borderRadius: 4,
            }}>{t.count}</span>
            {tab === t.k && (
              <div style={{
                position: 'absolute', bottom: -0.5, left: '25%', right: '25%', height: 1.5,
                background: 'var(--accent)',
              }} />
            )}
          </button>
        ))}
      </div>

      {/* Grid */}
      {showing.length > 0 ? (
        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          gap: 2, padding: 0,
        }}>
          {showing.map((r, i) => (
            <button
              key={r.id}
              onClick={() => onOpenReel(r.id)}
              style={{
                aspectRatio: '9/14', position: 'relative',
                background: `linear-gradient(160deg, ${r.look.a}, ${r.look.b})`,
                border: 0, cursor: 'pointer', overflow: 'hidden',
                padding: 0,
              }}>
              <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.45 }} />
              <div className="display serif-italic" style={{
                position: 'absolute', left: 8, bottom: 26,
                fontSize: 18, color: r.look.c, textAlign: 'left',
                textShadow: '0 2px 10px rgba(0,0,0,0.4)',
                lineHeight: 1.1, fontWeight: 400,
              }}>{r.dish.split(' ').slice(0,2).join(' ')}</div>

              <div style={{
                position: 'absolute', bottom: 6, left: 8, right: 8,
                display: 'flex', justifyContent: 'space-between',
                fontSize: 10, color: 'rgba(255,255,255,0.75)',
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 21s-7.5-4.5-9.6-9.3C1 8.4 3 5 6.5 5c2 0 3.5 1.1 4.5 2.6C12 6.1 13.5 5 15.5 5 19 5 21 8.4 21.6 11.7 19.5 16.5 12 21 12 21z"/>
                  </svg>
                  {fmt(r.likes)}
                </span>
                <span className="mono">{r.price}</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState tab={tab} />
      )}

      <div style={{ height: 120 }} />
    </div>
  );
}

function EmptyState({ tab }) {
  return (
    <div style={{
      padding: '48px 32px', textAlign: 'center',
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12,
    }}>
      <div style={{
        width: 56, height: 56, borderRadius: 999,
        background: 'rgba(244,239,227,0.04)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'var(--ink-mute)',
      }}>
        {tab === 'posts' ? I.upload : I.bookmark(false)}
      </div>
      <div className="display" style={{ fontSize: 18, fontWeight: 500 }}>
        {tab === 'posts' ? 'No reels yet' : 'Nothing saved'}
      </div>
      <div style={{ fontSize: 13, color: 'var(--ink-mute)', maxWidth: 240, lineHeight: 1.45 }}>
        {tab === 'posts'
          ? 'Share your first bite. The hungry ones are waiting.'
          : 'Bookmark reels and they\u2019ll land here — ready to reorder anytime.'}
      </div>
    </div>
  );
}

window.ProfileScreen = ProfileScreen;
