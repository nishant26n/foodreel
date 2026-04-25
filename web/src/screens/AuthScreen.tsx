import { useState } from 'react';
import { ApiError } from '../api/client';
import { useLogin, useRegister } from '../api/queries';

export function AuthScreen() {
  const loginMut = useLogin();
  const registerMut = useRegister();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const pwOk = password.length >= 8;
  const nameOk = mode === 'login' ? true : name.trim().length >= 2;
  const loading = loginMut.isPending || registerMut.isPending;
  const canSubmit = emailOk && pwOk && nameOk && !loading;

  const submit = () => {
    setError('');
    if (!emailOk) return setError('Enter a valid email.');
    if (!pwOk) return setError('Password must be at least 8 characters.');
    if (!nameOk) return setError('Tell us your full name.');
    const onError = (err: unknown) => {
      if (err instanceof ApiError) setError(err.message);
      else setError('Something went wrong.');
    };
    if (mode === 'login') loginMut.mutate({ email, password }, { onError });
    else registerMut.mutate({ email, password, name: name.trim() }, { onError });
  };

  return (
    <div className="absolute inset-0 overflow-auto no-scrollbar flex flex-col bg-bg">
      <div
        className="relative overflow-hidden flex-shrink-0"
        style={{
          height: 280,
          background: 'linear-gradient(160deg, #1a2415 0%, #2a3b22 60%, #1a2415 100%)',
        }}
      >
        <div className="stripe-bg absolute inset-0 opacity-50" />
        <div
          className="absolute"
          style={{
            top: -60,
            right: -60,
            width: 280,
            height: 280,
            background: 'radial-gradient(circle, oklch(0.80 0.13 85 / 0.25) 0%, transparent 70%)',
            filter: 'blur(8px)',
          }}
        />
        <div
          className="display serif-italic absolute"
          style={{
            left: -10,
            bottom: 40,
            fontSize: 220,
            lineHeight: 0.85,
            color: 'var(--accent)',
            opacity: 0.18,
            fontWeight: 500,
          }}
        >
          F
        </div>
        <div className="absolute" style={{ top: 70, left: 24, right: 24 }}>
          <div className="font-mono mb-3" style={{ fontSize: 10, letterSpacing: '0.22em', color: 'var(--accent)' }}>
            FOODREELS
          </div>
          <div className="display" style={{ fontSize: 34, fontWeight: 500, lineHeight: 1.05 }}>
            {mode === 'login' ? (
              <>
                Welcome <span className="serif-italic" style={{ color: 'var(--accent)' }}>back</span>.
              </>
            ) : (
              <>
                Eat <span className="serif-italic" style={{ color: 'var(--accent)' }}>well</span>,
                <br />
                share often.
              </>
            )}
          </div>
        </div>
      </div>

      <div className="px-6 pt-5">
        <div
          className="flex rounded-xl p-[3px]"
          style={{ background: 'rgba(244,239,227,0.05)', border: '0.5px solid var(--line-2)' }}
        >
          {(['login', 'register'] as const).map((k) => {
            const label = k === 'login' ? 'Sign in' : 'Create account';
            const on = mode === k;
            return (
              <button
                key={k}
                onClick={() => {
                  setMode(k);
                  setError('');
                }}
                className="flex-1 rounded-[9px] text-[13px] transition-all"
                style={{
                  height: 36,
                  background: on ? 'var(--accent)' : 'transparent',
                  color: on ? '#0b0d08' : 'var(--ink-dim)',
                  fontWeight: on ? 600 : 500,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1 flex flex-col gap-3.5 px-6 pt-5 pb-3">
        {mode === 'register' && (
          <Field label="Full name">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Mira Tan"
              autoComplete="name"
              className="w-full outline-none rounded-xl px-3.5 py-3 text-[15px]"
              style={{
                background: 'rgba(244,239,227,0.04)',
                border: '0.5px solid var(--line-2)',
                color: 'var(--ink)',
              }}
            />
          </Field>
        )}

        <Field label="Email">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="you@plate.com"
            autoComplete="email"
            className="w-full outline-none rounded-xl px-3.5 py-3 text-[15px]"
            style={{
              background: 'rgba(244,239,227,0.04)',
              border: '0.5px solid var(--line-2)',
              color: 'var(--ink)',
            }}
          />
        </Field>

        <Field label="Password" hint={mode === 'register' ? 'min 8 characters' : null}>
          <div className="relative">
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPw ? 'text' : 'password'}
              placeholder="••••••••"
              className="w-full outline-none rounded-xl px-3.5 py-3 text-[15px]"
              style={{
                background: 'rgba(244,239,227,0.04)',
                border: '0.5px solid var(--line-2)',
                color: 'var(--ink)',
                paddingRight: 56,
              }}
              onKeyDown={(e) => e.key === 'Enter' && canSubmit && submit()}
            />
            <button
              onClick={() => setShowPw((s) => !s)}
              className="absolute font-mono"
              style={{
                right: 6,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--ink-mute)',
                fontSize: 11,
                padding: '6px 10px',
                letterSpacing: '0.1em',
              }}
            >
              {showPw ? 'HIDE' : 'SHOW'}
            </button>
          </div>
        </Field>

        {error && (
          <div
            className="animate-fade-in rounded-lg"
            style={{
              fontSize: 12,
              color: 'var(--danger)',
              padding: '8px 12px',
              background: 'oklch(0.70 0.18 30 / 0.08)',
              border: '0.5px solid oklch(0.70 0.18 30 / 0.3)',
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={submit}
          disabled={!canSubmit}
          className="rounded-2xl flex items-center justify-center gap-2 transition-all"
          style={{
            height: 50,
            marginTop: 6,
            background: canSubmit ? 'var(--accent)' : 'rgba(244,239,227,0.08)',
            color: canSubmit ? '#0b0d08' : 'var(--ink-mute)',
            fontWeight: 600,
            fontSize: 15,
            cursor: canSubmit ? 'pointer' : 'default',
            boxShadow: canSubmit ? '0 6px 20px -6px oklch(0.72 0.12 135 / 0.6)' : 'none',
          }}
        >
          {loading ? (
            <span className="inline-flex gap-1">
              <Dot delay={0} />
              <Dot delay={150} />
              <Dot delay={300} />
            </span>
          ) : mode === 'login' ? (
            'Sign in'
          ) : (
            'Create account'
          )}
        </button>

        <div className="text-center" style={{ padding: '12px 0 18px', fontSize: 11, color: 'var(--ink-mute)', lineHeight: 1.5 }}>
          By continuing, you agree to FoodReels'<br />
          <span style={{ color: 'var(--ink-dim)', textDecoration: 'underline' }}>Terms</span> &{' '}
          <span style={{ color: 'var(--ink-dim)', textDecoration: 'underline' }}>Privacy</span>.
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string | null; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span
          className="font-mono uppercase"
          style={{ fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.18em' }}
        >
          {label}
        </span>
        {hint && <span style={{ fontSize: 10, color: 'var(--ink-mute)' }}>{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function Dot({ delay }: { delay: number }) {
  return (
    <span
      className="rounded-full"
      style={{
        width: 6,
        height: 6,
        background: '#0b0d08',
        animation: `dot-pulse 900ms ${delay}ms infinite ease-in-out`,
      }}
    />
  );
}
