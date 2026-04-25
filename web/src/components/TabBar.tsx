import { HomeIcon, PlusIcon, UserIcon } from './Icons';

interface Props {
  tab: 'feed' | 'profile';
  onTab: (t: 'feed' | 'profile') => void;
  onUpload: () => void;
  feedMode: boolean;
}

export function TabBar({ tab, onTab, onUpload, feedMode }: Props) {
  return (
    <div
      className="absolute left-0 right-0 bottom-0 z-40 flex items-center justify-around"
      style={{
        height: 82,
        padding: '6px 24px 26px',
        background: feedMode
          ? 'linear-gradient(to bottom, transparent, rgba(0,0,0,0.85))'
          : 'rgba(14,16,12,0.95)',
        borderTop: feedMode ? 'none' : '0.5px solid var(--line)',
        backdropFilter: feedMode ? 'none' : 'blur(20px)',
      }}
    >
      <TabBtn
        active={tab === 'feed'}
        feedMode={feedMode}
        label="Feed"
        onClick={() => onTab('feed')}
        icon={<HomeIcon active={tab === 'feed'} />}
      />
      <button
        onClick={onUpload}
        className="flex items-center justify-center rounded-xl"
        style={{
          width: 48,
          height: 36,
          background: 'var(--accent)',
          color: '#0b0d08',
          boxShadow: '0 4px 16px -4px oklch(0.72 0.12 135 / 0.5)',
        }}
        aria-label="Post a reel"
      >
        <PlusIcon />
      </button>
      <TabBtn
        active={tab === 'profile'}
        feedMode={feedMode}
        label="Profile"
        onClick={() => onTab('profile')}
        icon={<UserIcon active={tab === 'profile'} />}
      />
    </div>
  );
}

function TabBtn({
  active,
  feedMode,
  label,
  onClick,
  icon,
}: {
  active: boolean;
  feedMode: boolean;
  label: string;
  onClick: () => void;
  icon: React.ReactNode;
}) {
  const color = active
    ? feedMode
      ? '#fff'
      : 'var(--ink)'
    : feedMode
      ? 'rgba(255,255,255,0.55)'
      : 'var(--ink-mute)';
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-[3px] min-w-[60px]"
      style={{ color }}
    >
      {icon}
      <span style={{ fontSize: 10, fontWeight: active ? 600 : 400 }}>{label}</span>
    </button>
  );
}
