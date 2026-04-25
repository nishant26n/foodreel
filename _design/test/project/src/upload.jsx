// Upload screen — 2-step flow.
// Step 1: drop zone / progress.
// Step 2: metadata form.

function UploadScreen({ onDone, onCancel }) {
  const [step, setStep] = React.useState(1);
  const [progress, setProgress] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);
  const [filename, setFilename] = React.useState('');
  const [form, setForm] = React.useState({
    title: '', dish: '', restaurant: '', location: '',
  });
  const [dragOver, setDragOver] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const inputRef = React.useRef(null);

  const startUpload = (name) => {
    setFilename(name || 'reel_0423.mp4');
    setUploading(true);
    setProgress(0);
    const iv = setInterval(() => {
      setProgress(p => {
        const next = p + (p > 70 ? 2 : 6);
        if (next >= 100) {
          clearInterval(iv);
          setTimeout(() => setStep(2), 400);
          return 100;
        }
        return next;
      });
    }, 90);
  };

  const dishSuggestions = ['Ramen', 'Pasta', 'Sushi', 'Dosa', 'Biryani', 'Tacos', 'Pho', 'Bibimbap'];
  const locSuggestions = ['Brooklyn, NY', 'San Francisco, CA', 'Tokyo, JP', 'CDMX, MX', 'Rome, IT', 'Chennai, IN'];

  const canSubmit = form.title && form.dish && form.restaurant && form.location;

  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'var(--bg)',
      display: 'flex', flexDirection: 'column',
      paddingTop: 56,
    }}>
      {/* header */}
      <div style={{
        padding: '12px 20px 14px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <button onClick={onCancel} style={{
          background: 'transparent', border: 0, color: 'var(--ink-dim)',
          fontSize: 14, cursor: 'pointer', padding: 0,
        }}>Cancel</button>
        <div className="mono" style={{ fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.2em' }}>
          STEP {step} / 2
        </div>
        <div style={{ width: 44 }} />
      </div>

      {/* step pips */}
      <div style={{ display: 'flex', gap: 6, padding: '0 20px 18px' }}>
        <div style={{ flex: 1, height: 3, borderRadius: 3, background: 'var(--accent)' }} />
        <div style={{ flex: 1, height: 3, borderRadius: 3, background: step === 2 ? 'var(--accent)' : 'rgba(244,239,227,0.12)' }} />
      </div>

      {/* TITLE */}
      <div style={{ padding: '0 20px 16px' }}>
        <div className="display" style={{ fontSize: 28, fontWeight: 500, lineHeight: 1.1 }}>
          {step === 1 ? (
            <>Share a <span className="serif-italic" style={{ color: 'var(--accent)' }}>bite</span>.</>
          ) : (
            <>Tell us about <span className="serif-italic" style={{ color: 'var(--accent)' }}>it</span>.</>
          )}
        </div>
        <div style={{ fontSize: 13, color: 'var(--ink-dim)', marginTop: 6 }}>
          {step === 1 ? 'Drop a vertical clip. 9:16 works best.' : 'These details help hungry folks find it.'}
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '0 20px 24px' }} className="no-scrollbar">
        {step === 1 && (
          <>
            {!uploading && (
              <div
                onClick={() => inputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault(); setDragOver(false);
                  const f = e.dataTransfer.files[0];
                  startUpload(f?.name);
                }}
                style={{
                  height: 320, borderRadius: 20, cursor: 'pointer',
                  border: `1.5px dashed ${dragOver ? 'var(--accent)' : 'rgba(244,239,227,0.22)'}`,
                  background: dragOver ? 'rgba(164,192,128,0.06)' : 'rgba(244,239,227,0.02)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: 14, transition: 'all 200ms',
                  position: 'relative', overflow: 'hidden',
                }}
              >
                <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.3 }} />
                <div style={{
                  width: 64, height: 64, borderRadius: 999,
                  background: 'rgba(164,192,128,0.12)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--accent)', position: 'relative',
                }}>
                  {I.upload}
                </div>
                <div style={{ textAlign: 'center', position: 'relative' }}>
                  <div style={{ fontSize: 15, color: 'var(--ink)', marginBottom: 4 }}>
                    Drop your reel here
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-mute)' }}>
                    or tap to browse · MP4 / MOV · up to 60s
                  </div>
                </div>
                <input
                  ref={inputRef} type="file" accept="video/*" hidden
                  onChange={(e) => startUpload(e.target.files[0]?.name)}
                />
              </div>
            )}

            {uploading && (
              <div>
                {/* preview tile */}
                <div style={{
                  height: 240, borderRadius: 20, overflow: 'hidden', position: 'relative',
                  background: 'linear-gradient(135deg, #1b2418, #394d2c)',
                  border: '0.5px solid var(--line-2)',
                }}>
                  <div className="stripe-bg" style={{ position: 'absolute', inset: 0, opacity: 0.4 }} />
                  {progress < 100 ? (
                    <div className="skeleton" style={{ position: 'absolute', inset: 40, borderRadius: 10, opacity: 0.25 }} />
                  ) : null}
                  <div className="mono" style={{
                    position: 'absolute', top: 14, left: 14, fontSize: 10,
                    color: 'rgba(255,255,255,0.6)', letterSpacing: '0.18em',
                  }}>
                    PREVIEW · {filename}
                  </div>
                  {progress === 100 && (
                    <div className="fade-in" style={{
                      position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
                      color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 8,
                      background: 'rgba(0,0,0,0.55)', padding: '8px 14px', borderRadius: 999,
                      fontSize: 13,
                    }}>
                      {I.check} Upload complete
                    </div>
                  )}
                </div>

                {/* progress */}
                <div style={{ marginTop: 16 }}>
                  <div style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    marginBottom: 8, fontSize: 12, color: 'var(--ink-dim)',
                  }}>
                    <span>{filename}</span>
                    <span className="mono" style={{ color: 'var(--accent)' }}>{progress}%</span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(244,239,227,0.08)', borderRadius: 4, overflow: 'hidden' }}>
                    <div className="progress-fill" style={{
                      height: '100%', width: `${progress}%`,
                      background: 'var(--accent)',
                    }} />
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--ink-mute)', marginTop: 6 }}>
                    {progress < 100 ? 'Encoding vertical 9:16…' : 'Ready. Tap Next.'}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Mini preview */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{
                width: 56, height: 72, borderRadius: 10, flexShrink: 0,
                background: 'linear-gradient(135deg, #2d3a24, #4d6a3a)',
                border: '0.5px solid var(--line-2)',
              }} />
              <div>
                <div style={{ fontSize: 13, color: 'var(--ink)' }}>{filename}</div>
                <div style={{ fontSize: 11, color: 'var(--ink-mute)' }}>00:24 · 9:16 · 18 MB</div>
              </div>
            </div>

            <Field label="Title" required>
              <input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="a one-liner that hooks them"
                style={inputStyle}
              />
            </Field>

            <Field label="Dish name" required>
              <input
                value={form.dish}
                onChange={e => setForm({ ...form, dish: e.target.value })}
                placeholder="e.g. Tonkotsu Ramen"
                style={inputStyle}
              />
              <Chips options={dishSuggestions} onPick={v => setForm({ ...form, dish: v })} />
            </Field>

            <Field label="Restaurant" required>
              <input
                value={form.restaurant}
                onChange={e => setForm({ ...form, restaurant: e.target.value })}
                placeholder="who made it"
                style={inputStyle}
              />
            </Field>

            <Field label="Location" required>
              <input
                value={form.location}
                onChange={e => setForm({ ...form, location: e.target.value })}
                placeholder="City, region"
                style={inputStyle}
              />
              <Chips options={locSuggestions} onPick={v => setForm({ ...form, location: v })} />
            </Field>
          </div>
        )}
      </div>

      {/* Bottom action */}
      <div style={{
        padding: '14px 20px 28px', borderTop: '0.5px solid var(--line)',
        display: 'flex', gap: 10,
      }}>
        {step === 2 && (
          <button
            onClick={() => setStep(1)}
            style={{
              width: 48, height: 50, borderRadius: 14,
              background: 'rgba(244,239,227,0.06)', border: 0, color: 'var(--ink)',
              cursor: 'pointer', fontSize: 18, fontFamily: 'inherit',
            }}>←</button>
        )}
        <button
          onClick={() => {
            if (step === 1 && progress === 100) setStep(2);
            else if (step === 2 && canSubmit) {
              setSubmitted(true);
              setTimeout(() => onDone(form), 600);
            }
          }}
          disabled={
            (step === 1 && progress < 100) ||
            (step === 2 && !canSubmit) ||
            submitted
          }
          style={{
            flex: 1, height: 50, borderRadius: 14,
            background:
              submitted ? 'var(--accent-2)' :
              (step === 1 ? progress === 100 : canSubmit) ? 'var(--accent)' : 'rgba(244,239,227,0.08)',
            border: 0,
            color: (step === 1 ? progress === 100 : canSubmit) || submitted ? '#0b0d08' : 'var(--ink-mute)',
            fontWeight: 600, fontSize: 15, fontFamily: 'inherit',
            cursor: (step === 1 ? progress === 100 : canSubmit) && !submitted ? 'pointer' : 'default',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'all 200ms',
          }}
        >
          {submitted ? <>{I.check} Posted</> : step === 1 ? 'Next' : 'Post reel'}
        </button>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 11, color: 'var(--ink-mute)', marginBottom: 8,
        letterSpacing: '0.14em', textTransform: 'uppercase',
        fontFamily: 'Geist Mono, monospace',
      }}>
        {label} {required && <span style={{ color: 'var(--accent)' }}>·</span>}
      </div>
      {children}
    </div>
  );
}

const inputStyle = {
  width: '100%', background: 'rgba(244,239,227,0.04)',
  border: '0.5px solid rgba(244,239,227,0.12)', borderRadius: 12,
  padding: '12px 14px', color: 'var(--ink)', fontSize: 15,
  outline: 'none', fontFamily: 'inherit',
};

function Chips({ options, onPick }) {
  return (
    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
      {options.map(o => (
        <button key={o} onClick={() => onPick(o)} style={{
          background: 'rgba(244,239,227,0.04)',
          border: '0.5px solid rgba(244,239,227,0.1)',
          borderRadius: 999, color: 'var(--ink-dim)',
          padding: '4px 10px', fontSize: 11, cursor: 'pointer',
          fontFamily: 'inherit',
        }}>{o}</button>
      ))}
    </div>
  );
}

window.UploadScreen = UploadScreen;
