// Tweaks panel — exposed to the host via __edit_mode_* postMessage protocol.

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "matcha",
  "panel": "glass",
  "density": "minimal",
  "startTab": "feed"
}/*EDITMODE-END*/;

const ACCENTS = {
  matcha:  { a: 'oklch(0.72 0.12 135)', b: 'oklch(0.80 0.13 85)',  label: 'Matcha' },
  miso:    { a: 'oklch(0.78 0.14 85)',  b: 'oklch(0.72 0.12 135)', label: 'Miso' },
  saffron: { a: 'oklch(0.76 0.15 65)',  b: 'oklch(0.70 0.13 45)',  label: 'Saffron' },
  chili:   { a: 'oklch(0.68 0.18 30)',  b: 'oklch(0.76 0.13 75)',  label: 'Chili' },
  mint:    { a: 'oklch(0.80 0.11 170)', b: 'oklch(0.80 0.13 85)',  label: 'Mint' },
};

function applyAccent(name) {
  const a = ACCENTS[name] || ACCENTS.matcha;
  document.documentElement.style.setProperty('--accent', a.a);
  document.documentElement.style.setProperty('--accent-2', a.b);
}

function TweaksPanel({ tweaks, setTweaks, visible }) {
  if (!visible) return null;

  const setKey = (k, v) => {
    const nx = { ...tweaks, [k]: v };
    setTweaks(nx);
    if (k === 'accent') applyAccent(v);
    try {
      window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { [k]: v } }, '*');
    } catch {}
  };

  const Seg = ({ k, options }) => (
    <div className="tw-seg">
      {options.map(o => (
        <button key={o.v} onClick={() => setKey(k, o.v)} className={tweaks[k] === o.v ? 'on' : ''}>
          {o.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="tweaks-panel">
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 10, borderBottom: '0.5px solid var(--line)', marginBottom: 4,
      }}>
        <div className="display" style={{ fontSize: 15, fontWeight: 500 }}>Tweaks</div>
        <div className="mono" style={{ fontSize: 9, color: 'var(--ink-mute)', letterSpacing: '0.18em' }}>
          FOODREELS
        </div>
      </div>

      <div className="tw-row">
        <span className="tw-label">Accent</span>
        <div style={{ display: 'flex', gap: 6 }}>
          {Object.entries(ACCENTS).map(([k, v]) => (
            <button key={k} onClick={() => setKey('accent', k)} title={v.label} style={{
              width: 22, height: 22, borderRadius: 999,
              background: `linear-gradient(135deg, ${v.a}, ${v.b})`,
              border: tweaks.accent === k ? '2px solid #fff' : '0.5px solid rgba(255,255,255,0.2)',
              cursor: 'pointer', padding: 0,
            }} />
          ))}
        </div>
      </div>

      <div className="tw-row">
        <span className="tw-label">Info panel</span>
        <Seg k="panel" options={[{ v: 'glass', label: 'Glass' }, { v: 'solid', label: 'Solid' }]} />
      </div>

      <div className="tw-row">
        <span className="tw-label">Density</span>
        <Seg k="density" options={[{ v: 'minimal', label: 'Minimal' }, { v: 'rich', label: 'Rich' }]} />
      </div>

      <div className="tw-row">
        <span className="tw-label">Start on</span>
        <Seg k="startTab" options={[
          { v: 'feed', label: 'Feed' },
          { v: 'profile', label: 'Profile' },
        ]} />
      </div>

      <div style={{
        paddingTop: 8, fontSize: 10, color: 'var(--ink-mute)', lineHeight: 1.5,
      }}>
        Tap feed: play/pause. Double-tap: ♥. Drag / scroll / ↑↓: navigate.
      </div>
    </div>
  );
}

Object.assign(window, { TweaksPanel, applyAccent, TWEAK_DEFAULTS });
