import { useRef, useState } from 'react';
import { ApiError } from '../api/client';
import { useUploadVideo } from '../api/queries';
import { CheckIcon, UploadIcon } from '../components/Icons';

interface Props {
  onCancel: () => void;
  onDone: () => void;
}

export function UploadScreen({ onCancel, onDone }: Props) {
  const [step, setStep] = useState<1 | 2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ title: '', dishName: '', restaurantName: '', location: '' });
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadMut = useUploadVideo();
  const submitting = uploadMut.isPending;

  const dishSuggestions = ['Ramen', 'Pasta', 'Sushi', 'Dosa', 'Biryani', 'Tacos', 'Pho', 'Bibimbap'];
  const locSuggestions = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune'];

  const sizeMB = file ? file.size / (1024 * 1024) : 0;
  const fileError = file && file.size > 10 * 1024 * 1024 ? 'File too large (max 10MB)' : '';
  const ready1 = !!file && !fileError;
  const canSubmit2 =
    form.title.trim().length >= 3 &&
    form.dishName.trim().length >= 2 &&
    form.restaurantName.trim().length >= 2 &&
    form.location.trim().length >= 2;

  const pickFile = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('video/')) {
      setError('Pick a video file (MP4 / MOV).');
      return;
    }
    setError('');
    setFile(f);
  };

  const submit = () => {
    if (!file || !canSubmit2 || submitting) return;
    setError('');
    uploadMut.mutate(
      { file, ...form },
      {
        onSuccess: () => {
          setSubmitted(true);
          setTimeout(onDone, 600);
        },
        onError: (err) => {
          const msg = err instanceof ApiError ? err.message : 'Upload failed';
          setError(msg);
        },
      },
    );
  };

  return (
    <div className="absolute inset-0 flex flex-col bg-bg" style={{ paddingTop: 56 }}>
      <div className="flex items-center justify-between" style={{ padding: '12px 20px 14px' }}>
        <button onClick={onCancel} style={{ color: 'var(--ink-dim)', fontSize: 14 }}>
          Cancel
        </button>
        <div className="font-mono" style={{ fontSize: 10, color: 'var(--ink-mute)', letterSpacing: '0.2em' }}>
          STEP {step} / 2
        </div>
        <div style={{ width: 44 }} />
      </div>

      <div className="flex gap-1.5" style={{ padding: '0 20px 18px' }}>
        <div style={{ flex: 1, height: 3, borderRadius: 3, background: 'var(--accent)' }} />
        <div style={{ flex: 1, height: 3, borderRadius: 3, background: step === 2 ? 'var(--accent)' : 'rgba(244,239,227,0.12)' }} />
      </div>

      <div style={{ padding: '0 20px 16px' }}>
        <div className="display" style={{ fontSize: 28, fontWeight: 500, lineHeight: 1.1 }}>
          {step === 1 ? (
            <>
              Share a <span className="serif-italic" style={{ color: 'var(--accent)' }}>bite</span>.
            </>
          ) : (
            <>
              Tell us about <span className="serif-italic" style={{ color: 'var(--accent)' }}>it</span>.
            </>
          )}
        </div>
        <div style={{ fontSize: 13, color: 'var(--ink-dim)', marginTop: 6 }}>
          {step === 1 ? 'Drop a vertical clip. 9:16 works best. Max 10 MB.' : 'These details help hungry folks find it.'}
        </div>
      </div>

      <div className="flex-1 overflow-auto no-scrollbar" style={{ padding: '0 20px 24px' }}>
        {step === 1 ? (
          <>
            <div
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                pickFile(e.dataTransfer.files[0]);
              }}
              className="relative overflow-hidden flex flex-col items-center justify-center gap-3.5 cursor-pointer"
              style={{
                height: 320,
                borderRadius: 20,
                border: `1.5px dashed ${dragOver ? 'var(--accent)' : 'rgba(244,239,227,0.22)'}`,
                background: dragOver ? 'rgba(164,192,128,0.06)' : 'rgba(244,239,227,0.02)',
                transition: 'all 200ms',
              }}
            >
              <div className="stripe-bg absolute inset-0 opacity-30" />
              <div
                className="rounded-full flex items-center justify-center relative"
                style={{ width: 64, height: 64, background: 'rgba(164,192,128,0.12)', color: 'var(--accent)' }}
              >
                <UploadIcon />
              </div>
              <div className="text-center relative">
                <div style={{ fontSize: 15, color: 'var(--ink)', marginBottom: 4 }}>
                  {file ? file.name : 'Drop your reel here'}
                </div>
                <div style={{ fontSize: 12, color: 'var(--ink-mute)' }}>
                  {file ? `${sizeMB.toFixed(1)} MB · tap to replace` : 'or tap to browse · MP4 / MOV · up to 10 MB'}
                </div>
              </div>
              <input
                ref={inputRef}
                type="file"
                accept="video/*"
                hidden
                onChange={(e) => pickFile(e.target.files?.[0] ?? undefined)}
              />
            </div>
            {fileError && <ErrorBox msg={fileError} />}
            {error && <ErrorBox msg={error} />}
          </>
        ) : (
          <div className="flex flex-col gap-4">
            <Field label="Title" required>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="a one-liner that hooks them"
                className="w-full outline-none rounded-xl text-[15px]"
                style={{
                  background: 'rgba(244,239,227,0.04)',
                  border: '0.5px solid rgba(244,239,227,0.12)',
                  padding: '12px 14px',
                  color: 'var(--ink)',
                }}
              />
            </Field>
            <Field label="Dish name" required>
              <input
                value={form.dishName}
                onChange={(e) => setForm({ ...form, dishName: e.target.value })}
                placeholder="e.g. Tonkotsu Ramen"
                className="w-full outline-none rounded-xl text-[15px]"
                style={{
                  background: 'rgba(244,239,227,0.04)',
                  border: '0.5px solid rgba(244,239,227,0.12)',
                  padding: '12px 14px',
                  color: 'var(--ink)',
                }}
              />
              <Chips options={dishSuggestions} onPick={(v) => setForm({ ...form, dishName: v })} />
            </Field>
            <Field label="Restaurant" required>
              <input
                value={form.restaurantName}
                onChange={(e) => setForm({ ...form, restaurantName: e.target.value })}
                placeholder="who made it"
                className="w-full outline-none rounded-xl text-[15px]"
                style={{
                  background: 'rgba(244,239,227,0.04)',
                  border: '0.5px solid rgba(244,239,227,0.12)',
                  padding: '12px 14px',
                  color: 'var(--ink)',
                }}
              />
            </Field>
            <Field label="Location" required>
              <input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, region"
                className="w-full outline-none rounded-xl text-[15px]"
                style={{
                  background: 'rgba(244,239,227,0.04)',
                  border: '0.5px solid rgba(244,239,227,0.12)',
                  padding: '12px 14px',
                  color: 'var(--ink)',
                }}
              />
              <Chips options={locSuggestions} onPick={(v) => setForm({ ...form, location: v })} />
            </Field>
            {error && <ErrorBox msg={error} />}
          </div>
        )}
      </div>

      <div
        className="flex gap-2.5"
        style={{ padding: '14px 20px 28px', borderTop: '0.5px solid var(--line)' }}
      >
        {step === 2 && (
          <button
            onClick={() => setStep(1)}
            className="rounded-2xl"
            style={{
              width: 48,
              height: 50,
              background: 'rgba(244,239,227,0.06)',
              color: 'var(--ink)',
              fontSize: 18,
            }}
          >
            ←
          </button>
        )}
        <button
          onClick={() => {
            if (step === 1 && ready1) setStep(2);
            else if (step === 2) submit();
          }}
          disabled={
            (step === 1 && !ready1) || (step === 2 && (!canSubmit2 || submitting)) || submitted
          }
          className="flex-1 rounded-2xl flex items-center justify-center gap-2 transition-all"
          style={{
            height: 50,
            background: submitted
              ? 'var(--accent-2)'
              : (step === 1 ? ready1 : canSubmit2)
                ? 'var(--accent)'
                : 'rgba(244,239,227,0.08)',
            color: (step === 1 ? ready1 : canSubmit2) || submitted ? '#0b0d08' : 'var(--ink-mute)',
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          {submitted ? (
            <>
              <CheckIcon /> Posted
            </>
          ) : submitting ? (
            'Posting…'
          ) : step === 1 ? (
            'Next'
          ) : (
            'Post reel'
          )}
        </button>
      </div>
    </div>
  );
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <div
        className="flex items-center gap-1.5 uppercase font-mono"
        style={{ fontSize: 11, color: 'var(--ink-mute)', marginBottom: 8, letterSpacing: '0.14em' }}
      >
        {label} {required && <span style={{ color: 'var(--accent)' }}>·</span>}
      </div>
      {children}
    </div>
  );
}

function Chips({ options, onPick }: { options: string[]; onPick: (v: string) => void }) {
  return (
    <div className="flex gap-1.5 flex-wrap mt-2">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onPick(o)}
          className="rounded-full"
          style={{
            background: 'rgba(244,239,227,0.04)',
            border: '0.5px solid rgba(244,239,227,0.1)',
            color: 'var(--ink-dim)',
            padding: '4px 10px',
            fontSize: 11,
          }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function ErrorBox({ msg }: { msg: string }) {
  return (
    <div
      className="animate-fade-in rounded-lg mt-3"
      style={{
        fontSize: 12,
        color: 'var(--danger)',
        padding: '8px 12px',
        background: 'oklch(0.70 0.18 30 / 0.08)',
        border: '0.5px solid oklch(0.70 0.18 30 / 0.3)',
      }}
    >
      {msg}
    </div>
  );
}
