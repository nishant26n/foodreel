// Bottom tab bar — floats above feed, safe-area aware.
function TabBar({ tab, onTab, onUpload, feedMode }) {
  const items = [
    { k: 'feed',    icon: (a) => I.home(a),    label: 'Feed' },
    { k: 'upload',  icon: () => I.plus,        label: 'Post', big: true },
    { k: 'profile', icon: (a) => I.user(a),    label: 'Profile' },
  ];

  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, bottom: 0,
      height: 82, zIndex: 40,
      display: 'flex', alignItems: 'center', justifyContent: 'space-around',
      padding: '6px 24px 26px',
      background: feedMode
        ? 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.85))'
        : 'rgba(14,16,12,0.95)',
      borderTop: feedMode ? 'none' : '0.5px solid var(--line)',
      backdropFilter: feedMode ? 'none' : 'blur(20px)',
    }}>
      {items.map(it => {
        const active = tab === it.k;
        if (it.big) {
          return (
            <button
              key={it.k}
              onClick={() => it.k === 'upload' ? onUpload() : onTab(it.k)}
              style={{
                width: 48, height: 36, borderRadius: 12,
                background: 'var(--accent)',
                border: 0, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#0b0d08',
                boxShadow: '0 4px 16px -4px oklch(0.72 0.12 135 / 0.5)',
              }}>
              {it.icon()}
            </button>
          );
        }
        return (
          <button
            key={it.k}
            onClick={() => onTab(it.k)}
            style={{
              background: 'transparent', border: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
              color: active ? (feedMode ? '#fff' : 'var(--ink)') : (feedMode ? 'rgba(255,255,255,0.55)' : 'var(--ink-mute)'),
              cursor: 'pointer', padding: 0, minWidth: 60,
              fontFamily: 'inherit',
            }}>
            {it.icon(active)}
            <span style={{ fontSize: 10, fontWeight: active ? 600 : 400 }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}

window.TabBar = TabBar;
