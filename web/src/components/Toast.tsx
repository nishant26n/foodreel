import { CheckIcon } from './Icons';

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <div
      className="animate-fade-in glass absolute left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px]"
      style={{ bottom: 110 }}
    >
      <span className="text-[oklch(0.72_0.12_135)]">
        <CheckIcon />
      </span>
      {msg}
    </div>
  );
}
