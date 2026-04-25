// Root App — orchestrates screens, tweaks, and overlays inside an iOS frame.

const { useState, useEffect } = React;

function App() {
  const [tweaks, setTweaks] = useState(TWEAK_DEFAULTS);
  const [tweaksVisible, setTweaksVisible] = useState(false);

  const [tab, setTab] = useState(TWEAK_DEFAULTS.startTab || 'feed');
  const [authed, setAuthed] = useState(() => localStorage.getItem('fr_authed') === '1');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('fr_user') || 'null'); } catch { return null; }
  });
  const [feedState, setFeedState] = useState({
    idx: 0,
    liked: { r2: true, r4: true }, // seed a couple
    saved: { r3: true },
    muted: true,
    playingMap: {},
  });
  const [sheet, setSheet] = useState(null); // 'restaurant' | 'comments' | null
  const [toast, setToast] = useState('');
  const [uploading, setUploading] = useState(false);

  // Apply initial accent on mount
  useEffect(() => { applyAccent(tweaks.accent); }, []);

  // Persist feed idx
  useEffect(() => {
    const saved = +localStorage.getItem('fr_idx');
    if (!isNaN(saved) && saved > 0 && saved < FR.REELS.length) {
      setFeedState(s => ({ ...s, idx: saved }));
    }
  }, []);
  useEffect(() => {
    localStorage.setItem('fr_idx', String(feedState.idx));
  }, [feedState.idx]);

  // Tweaks protocol — register listener first, then announce.
  useEffect(() => {
    const handler = (e) => {
      if (!e.data || typeof e.data !== 'object') return;
      if (e.data.type === '__activate_edit_mode')   setTweaksVisible(true);
      if (e.data.type === '__deactivate_edit_mode') setTweaksVisible(false);
    };
    window.addEventListener('message', handler);
    try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch {}
    return () => window.removeEventListener('message', handler);
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const currentReel = FR.REELS[feedState.idx];

  // Keep upload floating above as full-screen overlay
  const inFeed = tab === 'feed' && !uploading;

  return (
    <div className="stage">
      <div className="stage-inner">
        {/* Optional left-side instructions when tweaks hidden */}
        <div style={{
          color: '#a9a798', fontSize: 13, maxWidth: 300,
          fontFamily: 'Geist Mono, monospace', letterSpacing: '0.02em',
          lineHeight: 1.7, display: tweaksVisible ? 'none' : 'block',
        }}>
          <div style={{
            fontFamily: 'Fraunces, serif', fontSize: 30, fontWeight: 500,
            color: '#f4efe3', marginBottom: 12, letterSpacing: '-0.02em', lineHeight: 1.1,
          }}>
            <span style={{ fontStyle: 'italic', color: 'var(--accent)' }}>FoodReels</span>
            <span style={{ color: '#c9c4b5', fontSize: 18, fontFamily: 'Geist', fontStyle: 'normal', display: 'block', marginTop: 8 }}>
              Scroll-to-eat.
            </span>
          </div>
          <div style={{ color: '#8a8878', fontSize: 12, marginBottom: 20 }}>
            ──  TRY ─────────
          </div>
          <div>· swipe / scroll / ↑↓ to change reel</div>
          <div>· tap once to pause</div>
          <div>· double-tap to ♥</div>
          <div>· Order · $ — opens restaurant sheet</div>
          <div>· bottom tab → post a reel</div>
          <div style={{ marginTop: 20, color: '#8a8878', fontSize: 11 }}>
            Toggle <span style={{ color: '#f4efe3' }}>Tweaks</span> in the toolbar to remix.
          </div>
          {authed && (
            <div style={{ marginTop: 16, color: '#8a8878', fontSize: 11 }}>
              Signed in as <span style={{ color: '#f4efe3' }}>{user?.email}</span>
              {' · '}
              <button onClick={() => {
                localStorage.removeItem('fr_authed');
                localStorage.removeItem('fr_user');
                setAuthed(false); setUser(null);
              }} style={{ background: 'transparent', border: 0, color: 'var(--accent)', cursor: 'pointer', padding: 0, fontFamily: 'inherit', fontSize: 11 }}>
                Sign out
              </button>
            </div>
          )}
        </div>

        <IOSDevice width={392} height={852} dark>
          <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
            {!authed && (
              <AuthScreen onAuth={(u) => {
                setUser(u); setAuthed(true);
                localStorage.setItem('fr_authed', '1');
                localStorage.setItem('fr_user', JSON.stringify(u));
                showToast(u.mode === 'register' ? `Welcome, ${u.name}` : 'Signed in');
              }} />
            )}

            {authed && tab === 'feed' && !uploading && (
              <FeedScreen
                state={feedState}
                setState={setFeedState}
                tweaks={tweaks}
                onOpenRestaurant={() => setSheet('restaurant')}
                onOpenComments={() => setSheet('comments')}
              />
            )}

            {authed && tab === 'profile' && !uploading && (
              <ProfileScreen
                state={feedState}
                onOpenReel={(id) => {
                  const i = FR.REELS.findIndex(r => r.id === id);
                  if (i >= 0) {
                    setFeedState(s => ({ ...s, idx: i }));
                    setTab('feed');
                  }
                }}
              />
            )}

            {authed && uploading && (
              <UploadScreen
                onCancel={() => setUploading(false)}
                onDone={() => {
                  setUploading(false);
                  setTab('profile');
                  showToast('Reel posted to your profile');
                }}
              />
            )}

            {/* Sheets + backdrops */}
            <Backdrop visible={!!sheet} onClose={() => setSheet(null)} />
            {sheet === 'restaurant' && (
              <RestaurantSheet
                reel={currentReel}
                onClose={() => setSheet(null)}
                onAddToBag={() => { setSheet(null); showToast(`${currentReel.dish} added to bag`); }}
              />
            )}
            {sheet === 'comments' && (
              <CommentsDrawer reel={currentReel} onClose={() => setSheet(null)} />
            )}

            <Toast msg={toast} />

            {/* Tab bar — hidden during upload & when sheet open & auth */}
            {authed && !uploading && !sheet && (
              <TabBar
                tab={tab}
                onTab={setTab}
                onUpload={() => setUploading(true)}
                feedMode={inFeed}
              />
            )}
          </div>
        </IOSDevice>
      </div>

      <TweaksPanel tweaks={tweaks} setTweaks={setTweaks} visible={tweaksVisible} />
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
