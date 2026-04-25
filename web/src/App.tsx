import { useCallback, useEffect, useRef, useState } from 'react';
import { PhoneFrame } from './components/PhoneFrame';
import { TabBar } from './components/TabBar';
import { Backdrop, CommentsDrawer, RestaurantSheet } from './components/Sheets';
import { Toast } from './components/Toast';
import { AuthScreen } from './screens/AuthScreen';
import { FeedScreen } from './screens/FeedScreen';
import { UploadScreen } from './screens/UploadScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { useAuth } from './store/auth';
import { useFeed } from './api/queries';
import * as authApi from './api/auth';
import { ApiError } from './api/client';
import type { Video } from './lib/types';

export default function App() {
  const { user, token, clear } = useAuth();
  const authed = !!token && !!user;

  const [tab, setTab] = useState<'feed' | 'profile'>('feed');
  const [uploading, setUploading] = useState(false);
  const [sheet, setSheet] = useState<{ kind: 'restaurant' | 'comments'; reel: Video } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const feedQuery = useFeed();
  const reels = feedQuery.data ?? [];

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }, []);

  // Verify token once on app boot. Only clears on confirmed 401 from /auth/me;
  // any other failure (network, server down) keeps the user signed in.
  const verifiedRef = useRef(false);
  useEffect(() => {
    if (!token || verifiedRef.current) return;
    verifiedRef.current = true;
    authApi.me().catch((err) => {
      if (err instanceof ApiError && err.status === 401) clear();
    });
  }, [token, clear]);

  const openReel = (id: string) => {
    const i = reels.findIndex((r) => r.id === id);
    if (i >= 0) {
      localStorage.setItem('fr_idx', String(i));
      setTab('feed');
    }
  };

  const onOrder = (link: string) => {
    setSheet(null);
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  return (
    <PhoneFrame>
      {!authed ? (
        <AuthScreen />
      ) : (
        <>
          {tab === 'feed' && !uploading && (
            <>
              {feedQuery.isLoading ? (
                <LoadingState />
              ) : feedQuery.isError ? (
                <ErrorState
                  msg={(feedQuery.error as Error)?.message || 'Could not load reels'}
                  onRetry={() => feedQuery.refetch()}
                />
              ) : (
                <FeedScreen
                  reels={reels}
                  onOpenRestaurant={(reel) => setSheet({ kind: 'restaurant', reel })}
                  onOpenComments={(reel) => setSheet({ kind: 'comments', reel })}
                />
              )}
            </>
          )}

          {tab === 'profile' && !uploading && (
            <ProfileScreen
              reels={reels}
              onOpenReel={openReel}
              onSignOut={() => {
                clear();
                showToast('Signed out');
              }}
            />
          )}

          {uploading && (
            <UploadScreen
              onCancel={() => setUploading(false)}
              onDone={() => {
                setUploading(false);
                setTab('profile');
                showToast('Reel posted');
              }}
            />
          )}

          <Backdrop visible={!!sheet} onClose={() => setSheet(null)} />
          {sheet?.kind === 'restaurant' && (
            <RestaurantSheet reel={sheet.reel} onClose={() => setSheet(null)} onOrder={onOrder} />
          )}
          {sheet?.kind === 'comments' && (
            <CommentsDrawer reel={sheet.reel} onClose={() => setSheet(null)} />
          )}

          <Toast msg={toast} />

          {!uploading && !sheet && (
            <TabBar
              tab={tab}
              onTab={setTab}
              onUpload={() => setUploading(true)}
              feedMode={tab === 'feed'}
            />
          )}
        </>
      )}
    </PhoneFrame>
  );
}

function LoadingState() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[var(--ink-mute)]">
      <div className="font-mono text-[11px] tracking-[0.18em]">LOADING REELS</div>
      <div className="flex gap-1">
        {[0, 150, 300].map((d) => (
          <span
            key={d}
            className="rounded-full"
            style={{
              width: 6,
              height: 6,
              background: 'var(--accent)',
              animation: `dot-pulse 900ms ${d}ms infinite ease-in-out`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function ErrorState({ msg, onRetry }: { msg: string; onRetry: () => void }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-8 text-center">
      <div className="display text-[20px]">Couldn't load reels</div>
      <div className="text-[13px] text-[var(--ink-mute)]">{msg}</div>
      <button
        onClick={onRetry}
        className="rounded-2xl px-4 py-2 text-[14px] font-semibold"
        style={{ background: 'var(--accent)', color: '#0b0d08' }}
      >
        Retry
      </button>
    </div>
  );
}
