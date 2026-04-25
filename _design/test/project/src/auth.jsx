// Auth screen — login / register with email + password.
// Tabbed switcher between modes. Validates email shape + password length.
// On submit, simulates a brief loading then calls onAuth().

function AuthScreen({ onAuth }) {
  const [mode, setMode] = React.useState('login'); // 'login' | 'register'
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [showPw, setShowPw] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const pwOk = password.length >= 6;
  const nameOk = mode === 'login' ? true : name.trim().length >= 2;
  const canSubmit = emailOk && pwOk && nameOk && !loading;

  const submit = () => {
    setError('');
    if (!emailOk) return setError('Enter a valid email.');
    if (!pwOk) return setError('Password must be at least 6 characters.');
    if (!nameOk) return setError('Tell us your name.');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onAuth({ email, name: name || email.split('@')[0], mode });
    }, 900);
  };

  return (
    <div style={{
      position: 'absolute', inset: 0, background: 'var(--bg)',
      overflow: 'auto', display: 'flex', flexDirection: 'column',
    }} className="no-scrollbar">

      {/* Hero — striped backdrop with brand mark */}
      <div style={{
        height: 280, position: 'relative', overflow: 'hidden', flexShrink: 0,
        background: `linear-gradient(160deg, #1a2415 0%, #2a3b22 60%, #1a2415 100%)`,
      }}>
        <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.5 }} />
        <div style={{
          position: 'absolute', top: -60, right: -60, width: 280, height: 280,
          background: `radial-gradient(circle, oklch(0.80 0.13 85 / 0.25) 0%, transparent 70%)`,
          filter: 'blur(8px)',
        }} />
        <div className="display serif-italic" style={{
          position: 'absolute', left: -10, bottom: 40, fontSize: 220, lineHeight: 0.85,
          color: 'var(--accent)', opacity: 0.18, fontWeight: 500,
        }}>F</div>

        <div style={{ position: 'absolute', top: 70, left: 24, right: 24 }}>
          <div className="mono" style={{
            fontSize: 10, letterSpacing: '0.22em', color: 'var(--accent)', marginBottom: 12,
          }}>FOODREELS</div>
          <div className="display" style={{
            fontSize: 34, fontWeight: 500, lineHeight: 1.05, color: 'var(--ink)',
          }}>
            {mode === 'login' ? (
              <>Welcome <span className="serif-italic" style={{ color: 'var(--accent)' }}>back</span>.</>
            ) : (
              <>Eat <span className="serif-italic" style={{ color: 'var(--accent)' }}>well</span>,<br/>share often.</>
            )}
          </div>
        </div>
      </div>

      {/* Tab switcher */}
      <div style={{ padding: '20px 24px 0' }}>
        <div style={{
          display: 'flex', background: 'rgba(244,239,227,0.05)',
          border: '0.5px solid var(--line-2)',
          borderRadius: 12, padding: 3,
        }}>
          {[
            { k: 'login', label: 'Sign in' },
            { k: 'register', label: 'Create account' },
          ].map(t => (
            <button key={t.k} onClick={() => { setMode(t.k); setError(''); }}
              style={{
                flex: 1, height: 36, borderRadius: 9, border: 0,
                background: mode === t.k ? 'var(--accent)' : 'transparent',
                color: mode === t.k ? '#0b0d08' : 'var(--ink-dim)',
                fontWeight: mode === t.k ? 600 : 500, fontSize: 13,
                cursor: 'pointer', fontFamily: 'inherit',
                transition: 'all 200ms',
              }}>{t.label}</button>
          ))}
        </div>
      </div>

      {/* Form */}
      <div style={{
        padding: '20px 24px 12px', flex: 1,
        display: 'flex', flexDirection: 'column', gap: 14,
      }}>
        {mode === 'register' && (
          <FieldA label="Name">
            <input
              value={name} onChange={e => setName(e.target.value)}
              placeholder="Mira Tan" style={inputStyleA}
            />
          </FieldA>
        )}

        <FieldA label="Email">
          <input
            value={email} onChange={e => setEmail(e.target.value)}
            type="email" placeholder="you@plate.com" style={inputStyleA}
            autoComplete="email"
          />
        </FieldA>

        <FieldA label="Password" hint={mode === 'register' ? 'min 6 characters' : null}>
          <div style={{ position: 'relative' }}>
            <input
              value={password} onChange={e => setPassword(e.target.value)}
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••" style={{ ...inputStyleA, paddingRight: 56 }}
              onKeyDown={e => e.key === 'Enter' && canSubmit && submit()}
            />
            <button
              onClick={() => setShowPw(s => !s)}
              style={{
                position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
                background: 'transparent', border: 0, color: 'var(--ink-mute)',
                fontSize: 11, padding: '6px 10px', cursor: 'pointer',
                fontFamily: 'Geist Mono, monospace', letterSpacing: '0.1em',
              }}>{showPw ? 'HIDE' : 'SHOW'}</button>
          </div>
        </FieldA>

        {mode === 'login' && (
          <div style={{ textAlign: 'right', marginTop: -4 }}>
            <button style={{
              background: 'transparent', border: 0, color: 'var(--ink-dim)',
              fontSize: 12, cursor: 'pointer', padding: 0, fontFamily: 'inherit',
            }}>Forgot password?</button>
          </div>
        )}

        {error && (
          <div className="fade-in" style={{
            fontSize: 12, color: 'var(--danger)',
            padding: '8px 12px', borderRadius: 8,
            background: 'oklch(0.70 0.18 30 / 0.08)',
            border: '0.5px solid oklch(0.70 0.18 30 / 0.3)',
          }}>{error}</div>
        )}

        <button
          onClick={submit}
          disabled={!canSubmit}
          style={{
            height: 50, borderRadius: 14, marginTop: 6,
            background: canSubmit ? 'var(--accent)' : 'rgba(244,239,227,0.08)',
            border: 0, color: canSubmit ? '#0b0d08' : 'var(--ink-mute)',
            fontWeight: 600, fontSize: 15, fontFamily: 'inherit',
            cursor: canSubmit ? 'pointer' : 'default',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            boxShadow: canSubmit ? '0 6px 20px -6px oklch(0.72 0.12 135 / 0.6)' : 'none',
            transition: 'all 200ms',
          }}>
          {loading ? (
            <span style={{ display: 'inline-flex', gap: 4 }}>
              <Dot delay={0} /><Dot delay={150} /><Dot delay={300} />
            </span>
          ) : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>

        {/* Divider + social (visual only) */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          margin: '14px 0 6px', color: 'var(--ink-mute)',
        }}>
          <div style={{ flex: 1, height: 0.5, background: 'var(--line-2)' }} />
          <span className="mono" style={{ fontSize: 10, letterSpacing: '0.18em' }}>OR CONTINUE WITH</span>
          <div style={{ flex: 1, height: 0.5, background: 'var(--line-2)' }} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {['Apple', 'Google'].map(p => (
            <button key={p} style={{
              flex: 1, height: 46, borderRadius: 12,
              background: 'rgba(244,239,227,0.04)',
              border: '0.5px solid var(--line-2)',
              color: 'var(--ink)', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', fontFamily: 'inherit',
            }}>{p}</button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        padding: '14px 24px 28px', textAlign: 'center',
        fontSize: 11, color: 'var(--ink-mute)', lineHeight: 1.5,
      }}>
        By continuing, you agree to FoodReels'<br/>
        <span style={{ color: 'var(--ink-dim)', textDecoration: 'underline' }}>Terms</span>
        {' & '}
        <span style={{ color: 'var(--ink-dim)', textDecoration: 'underline' }}>Privacy</span>.
      </div>
    </div>
  );
}

function FieldA({ label, hint, children }) {
  return (
    <div>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 6,
      }}>
        <span className="mono" style={{
          fontSize: 10, color: 'var(--ink-mute)',
          letterSpacing: '0.18em', textTransform: 'uppercase',
        }}>{label}</span>
        {hint && <span style={{ fontSize: 10, color: 'var(--ink-mute)' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

const inputStyleA = {
  width: '100%', background: 'rgba(244,239,227,0.04)',
  border: '0.5px solid var(--line-2)', borderRadius: 12,
  padding: '13px 14px', color: 'var(--ink)', fontSize: 15,
  outline: 'none', fontFamily: 'inherit',
};

function Dot({ delay }) {
  return (
    <span style={{
      width: 6, height: 6, borderRadius: 999, background: '#0b0d08',
      animation: `dot-pulse 900ms ${delay}ms infinite ease-in-out`,
    }} />
  );
}

window.AuthScreen = AuthScreen;
