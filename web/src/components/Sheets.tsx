import { useMemo, useState } from "react";
import type { Video } from "../lib/types";
import { paletteFor } from "../lib/palettes";
import { fmt } from "../lib/fmt";
import { CheckIcon, ClockIcon, CloseIcon, PinIcon, StarIcon } from "./Icons";
import { useComments, usePostComment } from "../api/queries";
import { ApiError } from "../api/client";

export function Backdrop({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  if (!visible) return null;
  return (
    <div
      onClick={onClose}
      className="animate-fade-in absolute inset-0 z-[60]"
      style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }}
    />
  );
}

interface RestaurantSheetProps {
  reel: Video;
  onClose: () => void;
  onOrder: (link: string) => void;
}

export function RestaurantSheet({
  reel,
  onClose,
  onOrder,
}: RestaurantSheetProps) {
  const [qty, setQty] = useState(1);
  const palette = paletteFor(reel.dishName);
  const links = reel.orderLinks;
  return (
    <div
      className="animate-sheet-up absolute left-0 right-0 bottom-0 z-[70] flex flex-col"
      style={{
        background: "#0e100c",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: "10px 0 24px",
        maxHeight: "86%",
        boxShadow: "0 -20px 60px rgba(0,0,0,0.5)",
      }}
    >
      <div className="flex justify-center" style={{ padding: "6px 0 10px" }}>
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 4,
            background: "rgba(244,239,227,0.2)",
          }}
        />
      </div>

      <div className="overflow-auto flex-1 no-scrollbar">
        <div
          className="relative overflow-hidden"
          style={{
            margin: "0 16px 14px",
            height: 150,
            borderRadius: 18,
            background: `linear-gradient(135deg, ${palette.a}, ${palette.b})`,
          }}
        >
          {reel.thumbnail && (
            <img
              src={reel.thumbnail}
              alt={reel.dishName}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="stripe-bg absolute inset-0 opacity-50" />
          <div
            className="display serif-italic absolute"
            style={{
              left: 16,
              bottom: 14,
              fontSize: 30,
              color: palette.c,
              textShadow: "0 2px 10px rgba(0,0,0,0.3)",
            }}
          >
            {reel.dishName}
          </div>
          <div
            className="font-mono absolute"
            style={{
              top: 12,
              left: 16,
              fontSize: 10,
              letterSpacing: "0.18em",
              color: "rgba(255,255,255,0.6)",
            }}
          >
            {palette.label}
          </div>
        </div>

        <div className="px-5 pb-4">
          <div
            className="font-mono mb-1.5"
            style={{
              fontSize: 10,
              color: "var(--accent)",
              letterSpacing: "0.2em",
            }}
          >
            RESTAURANT
          </div>
          <div
            className="display"
            style={{ fontSize: 26, fontWeight: 500, lineHeight: 1.15 }}
          >
            {reel.restaurantName}
          </div>
          <div
            className="flex gap-3 mt-2 items-center"
            style={{ color: "var(--ink-dim)", fontSize: 13 }}
          >
            <span
              className="inline-flex items-center gap-1"
              style={{ color: "var(--accent-2)" }}
            >
              <StarIcon />
              <span style={{ color: "var(--ink)" }}>4.7</span>
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <PinIcon /> {reel.location}
            </span>
          </div>
        </div>

        <div
          style={{ height: 1, background: "var(--line)", margin: "0 20px" }}
        />

        <div className="flex items-start gap-3 px-5 pt-4 pb-1">
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 12,
              flexShrink: 0,
              background: `linear-gradient(135deg, ${palette.b}, ${palette.c})`,
              border: "0.5px solid var(--line-2)",
              overflow: "hidden",
            }}
          >
            {reel.thumbnail && (
              <img
                src={reel.thumbnail}
                alt=""
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 500,
                    color: "var(--ink)",
                    marginBottom: 2,
                  }}
                >
                  {reel.dishName}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--ink-mute)",
                    lineHeight: 1.4,
                  }}
                >
                  {reel.title}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-5 pt-3 pb-1">
          <span style={{ fontSize: 13, color: "var(--ink-dim)" }}>
            Quantity
          </span>
          <div
            className="flex items-center gap-3.5 rounded-full"
            style={{ background: "rgba(244,239,227,0.06)", padding: "4px 6px" }}
          >
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-7 h-7 rounded-full text-lg"
              style={{ color: "var(--ink)" }}
            >
              –
            </button>
            <span className="text-center font-medium" style={{ minWidth: 16 }}>
              {qty}
            </span>
            <button
              onClick={() => setQty((q) => q + 1)}
              className="w-7 h-7 rounded-full text-lg"
              style={{ color: "var(--ink)" }}
            >
              +
            </button>
          </div>
        </div>

        <div className="px-5 pt-4 pb-1">
          <div
            className="font-mono mb-2.5"
            style={{
              fontSize: 10,
              color: "var(--ink-mute)",
              letterSpacing: "0.2em",
            }}
          >
            ORDER ON
          </div>
          <div className="grid grid-cols-3 gap-2">
            <PlatformBtn
              name="Zomato"
              color="#cb202d"
              onClick={() => onOrder(links.zomato)}
            />
            <PlatformBtn
              name="Swiggy"
              color="#fc8019"
              onClick={() => onOrder(links.swiggy)}
            />
            <PlatformBtn
              name="Maps"
              color="#34a853"
              onClick={() => onOrder(links.googleMaps)}
            />
          </div>
        </div>
      </div>

      <div
        className="flex gap-2.5 items-center"
        style={{
          padding: "14px 16px 0",
          borderTop: "0.5px solid var(--line)",
          background: "#0e100c",
        }}
      >
        <button
          onClick={onClose}
          className="flex items-center justify-center rounded-2xl"
          style={{
            width: 48,
            height: 50,
            background: "rgba(244,239,227,0.06)",
            color: "var(--ink)",
          }}
        >
          <CloseIcon />
        </button>
        <button
          onClick={() => onOrder(links.zomato)}
          className="flex-1 rounded-2xl flex items-center justify-center gap-2"
          style={{
            height: 50,
            background: "var(--accent)",
            color: "#0b0d08",
            fontWeight: 600,
            fontSize: 15,
          }}
        >
          Order on Zomato{qty > 1 ? ` × ${qty}` : ""}
        </button>
      </div>
    </div>
  );
}

function PlatformBtn({
  name,
  color,
  onClick,
}: {
  name: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-xl flex items-center justify-center gap-1.5"
      style={{
        height: 44,
        background: "rgba(244,239,227,0.04)",
        border: "0.5px solid var(--line-2)",
        color: "var(--ink)",
        fontSize: 13,
        fontWeight: 500,
      }}
    >
      <span
        style={{ width: 8, height: 8, borderRadius: 999, background: color }}
      />
      {name}
    </button>
  );
}

interface CommentsDrawerProps {
  reel: Video;
  onClose: () => void;
}

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.max(0, Math.floor(ms / 1000));
  if (s < 60) return "now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  return `${d}d`;
}

export function CommentsDrawer({ reel, onClose }: CommentsDrawerProps) {
  const palette = paletteFor(reel.dishName);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const { data: items = [], isLoading } = useComments(reel.id);
  const postMut = usePostComment(reel.id);

  const handles = useMemo(
    () =>
      items.map(
        (c) => c.user.name?.trim() || c.user.email.split("@")[0] || "user",
      ),
    [items],
  );

  const send = () => {
    const t = text.trim();
    if (!t || postMut.isPending) return;
    setError("");
    postMut.mutate(t, {
      onSuccess: () => setText(""),
      onError: (err) => {
        setError(
          err instanceof ApiError ? err.message : "Could not post comment",
        );
      },
    });
    setText("");
  };

  return (
    <div
      className="animate-sheet-up absolute left-0 right-0 bottom-0 z-[70] flex flex-col"
      style={{
        background: "#0e100c",
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: "72%",
        boxShadow: "0 -20px 60px rgba(0,0,0,0.5)",
      }}
    >
      <div className="flex justify-center" style={{ padding: "8px 0 10px" }}>
        <div
          style={{
            width: 40,
            height: 4,
            borderRadius: 4,
            background: "rgba(244,239,227,0.2)",
          }}
        />
      </div>
      <div
        className="flex items-center justify-between"
        style={{
          padding: "4px 20px 14px",
          borderBottom: "0.5px solid var(--line)",
        }}
      >
        <div style={{ fontSize: 16, fontWeight: 500 }}>
          Comments{" "}
          <span
            style={{ color: "var(--ink-mute)", fontWeight: 400, marginLeft: 4 }}
          >
            {fmt(items.length)}
          </span>
        </div>
        <button onClick={onClose} style={{ color: "var(--ink-dim)" }}>
          <CloseIcon />
        </button>
      </div>

      <div
        className="flex-1 overflow-auto no-scrollbar"
        style={{ padding: "6px 0" }}
      >
        {isLoading ? (
          <div
            className="flex items-center justify-center"
            style={{
              padding: "32px 0",
              color: "var(--ink-mute)",
              fontSize: 12,
            }}
          >
            Loading comments…
          </div>
        ) : items.length === 0 ? (
          <div
            className="flex flex-col items-center text-center gap-2"
            style={{ padding: "40px 32px" }}
          >
            <div className="display" style={{ fontSize: 16 }}>
              No comments yet
            </div>
            <div style={{ fontSize: 12, color: "var(--ink-mute)" }}>
              Be the first to drop a thought.
            </div>
          </div>
        ) : (
          items.map((c, i) => (
            <div
              key={c.id}
              className="flex gap-2.5 items-start"
              style={{ padding: "12px 20px" }}
            >
              <div
                className="rounded-full flex-shrink-0 flex items-center justify-center display serif-italic"
                style={{
                  width: 34,
                  height: 34,
                  background: `linear-gradient(135deg, ${["#4a5a3a", "#6a4a2a", "#3a4a5a", "#5a4a6a"][i % 4]}, ${palette.c})`,
                  color: "#0e100c",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {handles[i][0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                <div style={{ fontSize: 12, color: "var(--ink-dim)" }}>
                  @{handles[i].toLowerCase()}{" "}
                  <span style={{ color: "var(--ink-mute)", marginLeft: 6 }}>
                    {timeAgo(c.createdAt)}
                  </span>
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: "var(--ink)",
                    marginTop: 2,
                    lineHeight: 1.4,
                  }}
                >
                  {c.text}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {error && (
        <div
          className="px-5 pb-2"
          style={{ fontSize: 12, color: "var(--danger)" }}
        >
          {error}
        </div>
      )}

      <div
        className="flex items-center gap-2.5"
        style={{
          padding: "12px 16px 20px",
          borderTop: "0.5px solid var(--line)",
          background: "#0e100c",
        }}
      >
        <div
          className="rounded-full flex-shrink-0"
          style={{
            width: 32,
            height: 32,
            background:
              "linear-gradient(135deg, var(--accent), var(--accent-2))",
          }}
        />
        <div
          className="flex-1 flex items-center rounded-full"
          style={{
            background: "rgba(244,239,227,0.06)",
            padding: "4px 6px 4px 16px",
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Add a comment…"
            className="flex-1 bg-transparent outline-none text-[14px] py-2"
            style={{ color: "var(--ink)" }}
            disabled={postMut.isPending}
          />
          <button
            onClick={send}
            disabled={!text.trim() || postMut.isPending}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{
              background:
                text.trim() && !postMut.isPending
                  ? "var(--accent)"
                  : "rgba(244,239,227,0.08)",
              color: "#0b0d08",
              fontSize: 16,
            }}
            aria-label="Send comment"
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}

export function PostedToast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <div
      className="animate-fade-in glass absolute left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 rounded-xl px-4 py-2.5 text-[13px]"
      style={{ bottom: 110 }}
    >
      <span style={{ color: "var(--accent)" }}>
        <CheckIcon />
      </span>
      {msg}
    </div>
  );
}
