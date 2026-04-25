import { useMemo, useState } from "react";
import type { Video } from "../lib/types";
import { useAuth } from "../store/auth";
import { paletteFor } from "../lib/palettes";
import { fmt } from "../lib/fmt";
import { BookmarkIcon, GridIcon, UploadIcon } from "../components/Icons";

interface Props {
  reels: Video[];
  onOpenReel: (id: string) => void;
  onSignOut: () => void;
}

export function ProfileScreen({ reels, onOpenReel, onSignOut }: Props) {
  const user = useAuth((s) => s.user);
  const [tab, setTab] = useState<"posts" | "saved">("posts");

  const posts = useMemo(
    () => reels.filter((r) => user && r.createdById === user.id),
    [reels, user],
  );
  const saved = useMemo(() => reels.filter((r) => r.isSaved), [reels]);
  const showing = tab === "posts" ? posts : saved;
  const handle = (user?.email.split("@")[0] || "me").toLowerCase();
  const displayName = user?.name?.trim() || handle;
  const initial = (user?.name || user?.email || "?")[0]?.toUpperCase();

  return (
    <div className="absolute inset-0 overflow-auto no-scrollbar bg-bg">
      <div
        className="flex items-center justify-between"
        style={{ padding: "14px 20px 10px" }}
      >
        <div className="app-label">@{handle}</div>
        <button
          onClick={onSignOut}
          className="rounded-full font-mono uppercase"
          style={{
            padding: "8px 14px",
            background: "rgba(244,239,227,0.06)",
            border: "0.5px solid rgba(244,239,227,0.12)",
            color: "var(--ink-dim)",
            fontSize: 11,
            letterSpacing: "0.16em",
          }}
        >
          Log out
        </button>
      </div>

      <div
        className="flex gap-4 items-center"
        style={{ padding: "8px 20px 18px" }}
      >
        <div
          className="rounded-full flex-shrink-0"
          style={{
            width: 84,
            height: 84,
            background:
              "linear-gradient(135deg, var(--accent), var(--accent-2))",
            padding: 3,
          }}
        >
          <div
            className="rounded-full w-full h-full flex items-center justify-center display serif-italic"
            style={{
              background: "linear-gradient(135deg, #2a3224, #4d6a3a)",
              color: "#0e100c",
              fontWeight: 600,
              fontSize: 30,
            }}
          >
            {initial}
          </div>
        </div>
        <div className="flex-1">
          <div
            className="display"
            style={{ fontSize: 22, fontWeight: 500, lineHeight: 1.1 }}
          >
            {displayName}
          </div>
          <div style={{ fontSize: 12, color: "var(--ink-mute)", marginTop: 2 }}>
            {user?.email}
          </div>
          <div
            style={{
              fontSize: 13,
              color: "var(--ink-dim)",
              marginTop: 8,
              lineHeight: 1.4,
            }}
          >
            Eating well, sharing often.
          </div>
        </div>
      </div>

      <div className="flex gap-3" style={{ padding: "0 20px 20px" }}>
        {[
          { n: posts.length, l: "reels" },
          { n: saved.length, l: "saved" },
          { n: posts.reduce((a, r) => a + r.likeCount, 0), l: "likes" },
        ].map((s, i) => (
          <div
            key={i}
            className="flex-1 text-center rounded-xl"
            style={{
              padding: "12px 0",
              background: "rgba(244,239,227,0.04)",
              border: "0.5px solid rgba(244,239,227,0.08)",
            }}
          >
            <div className="display" style={{ fontSize: 20, fontWeight: 500 }}>
              {fmt(s.n)}
            </div>
            <div
              className="font-mono uppercase"
              style={{
                fontSize: 9,
                color: "var(--ink-mute)",
                letterSpacing: "0.2em",
                marginTop: 2,
              }}
            >
              {s.l}
            </div>
          </div>
        ))}
      </div>

      <div
        className="flex"
        style={{
          padding: "0 20px",
          borderTop: "0.5px solid var(--line)",
          borderBottom: "0.5px solid var(--line)",
        }}
      >
        {[
          {
            k: "posts" as const,
            label: "Posts",
            icon: <GridIcon active={tab === "posts"} />,
            count: posts.length,
          },
          {
            k: "saved" as const,
            label: "Saved",
            icon: <BookmarkIcon filled={tab === "saved"} />,
            count: saved.length,
          },
        ].map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className="flex-1 relative flex items-center justify-center gap-2"
            style={{
              padding: "14px 0",
              color: tab === t.k ? "var(--ink)" : "var(--ink-mute)",
              fontSize: 13,
              fontWeight: 500,
            }}
          >
            {t.icon}
            <span>{t.label}</span>
            <span
              className="rounded"
              style={{
                fontSize: 11,
                color: "var(--ink-mute)",
                background: "rgba(244,239,227,0.06)",
                padding: "1px 6px",
              }}
            >
              {t.count}
            </span>
            {tab === t.k && (
              <div
                className="absolute"
                style={{
                  bottom: -0.5,
                  left: "25%",
                  right: "25%",
                  height: 1.5,
                  background: "var(--accent)",
                }}
              />
            )}
          </button>
        ))}
      </div>

      {showing.length > 0 ? (
        <div className="grid grid-cols-3" style={{ gap: 2 }}>
          {showing.map((r) => {
            const palette = paletteFor(r.dishName);
            return (
              <button
                key={r.id}
                onClick={() => onOpenReel(r.id)}
                className="relative overflow-hidden"
                style={{
                  aspectRatio: "9/14",
                  background: `linear-gradient(160deg, ${palette.a}, ${palette.b})`,
                }}
              >
                {r.thumbnail && (
                  <img
                    src={r.thumbnail}
                    alt={r.dishName}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
                <div className="stripe-bg absolute inset-0 opacity-30" />
                <div
                  className="display serif-italic absolute text-left"
                  style={{
                    left: 8,
                    bottom: 26,
                    fontSize: 18,
                    color: palette.c,
                    textShadow: "0 2px 10px rgba(0,0,0,0.4)",
                    lineHeight: 1.1,
                    fontWeight: 400,
                  }}
                >
                  {r.dishName.split(" ").slice(0, 2).join(" ")}
                </div>
                <div
                  className="absolute flex justify-between"
                  style={{
                    bottom: 6,
                    left: 8,
                    right: 8,
                    fontSize: 10,
                    color: "rgba(255,255,255,0.85)",
                  }}
                >
                  <span className="inline-flex items-center gap-1">
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M12 21s-7.5-4.5-9.6-9.3C1 8.4 3 5 6.5 5c2 0 3.5 1.1 4.5 2.6C12 6.1 13.5 5 15.5 5 19 5 21 8.4 21.6 11.7 19.5 16.5 12 21 12 21z" />
                    </svg>
                    {fmt(r.likeCount)}
                  </span>
                  <span className="font-mono">{r.location.split(",")[0]}</span>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <EmptyState tab={tab} />
      )}

      <div style={{ height: 120 }} />
    </div>
  );
}

function EmptyState({ tab }: { tab: "posts" | "saved" }) {
  return (
    <div
      className="flex flex-col items-center gap-3 text-center"
      style={{ padding: "48px 32px" }}
    >
      <div
        className="rounded-full flex items-center justify-center"
        style={{
          width: 56,
          height: 56,
          background: "rgba(244,239,227,0.04)",
          color: "var(--ink-mute)",
        }}
      >
        {tab === "posts" ? <UploadIcon /> : <BookmarkIcon />}
      </div>
      <div className="display" style={{ fontSize: 18, fontWeight: 500 }}>
        {tab === "posts" ? "No reels yet" : "Nothing saved"}
      </div>
      <div
        style={{
          fontSize: 13,
          color: "var(--ink-mute)",
          maxWidth: 240,
          lineHeight: 1.45,
        }}
      >
        {tab === "posts"
          ? "Share your first bite. The hungry ones are waiting."
          : "Bookmark reels and they’ll land here — ready to reorder anytime."}
      </div>
    </div>
  );
}
