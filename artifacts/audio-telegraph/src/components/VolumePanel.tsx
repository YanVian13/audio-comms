import { useState, useRef } from "react";
import type { Role, VolumeChannel } from "@/lib/firestore";

interface Props {
  title: string;
  icon: string;
  channel: VolumeChannel;
  role: Role;
  onRequestedChange: (value: number) => void;
  onConfirmedChange: (value: number) => void;
}

function StatusBadge({ diff }: { diff: number }) {
  if (diff === 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/20 border border-green-500/40 text-green-400 text-xs font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
        Sudah Disesuaikan
      </span>
    );
  }
  if (diff > 0) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-400 text-xs font-bold">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
        Perlu Dinaikkan (+{diff})
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-400 text-xs font-bold">
      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
      Perlu Diturunkan ({diff})
    </span>
  );
}

function WaitingBadge({ diff }: { diff: number }) {
  if (diff === 0) return null;
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 text-xs font-medium">
      ⏳ Menunggu Operator
    </span>
  );
}

interface SliderProps {
  value: number;
  onChange: (v: number) => void;
  disabled: boolean;
  color: string;
  label: string;
}

function VolumeSlider({ value, onChange, disabled, color, label }: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);

  function getValueFromEvent(clientX: number): number {
    if (!trackRef.current) return value;
    const rect = trackRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return Math.round(pct * 100);
  }

  function handleMouseDown(e: React.MouseEvent) {
    if (disabled) return;
    onChange(getValueFromEvent(e.clientX));

    function onMove(ev: MouseEvent) {
      onChange(getValueFromEvent(ev.clientX));
    }
    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  function handleTouchStart(e: React.TouchEvent) {
    if (disabled) return;
    onChange(getValueFromEvent(e.touches[0].clientX));

    function onMove(ev: TouchEvent) {
      onChange(getValueFromEvent(ev.touches[0].clientX));
    }
    function onEnd() {
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
    }
    window.addEventListener("touchmove", onMove);
    window.addEventListener("touchend", onEnd);
  }

  const colorMap: Record<string, { track: string; thumb: string; glow: string }> = {
    green: {
      track: "bg-green-500",
      thumb: "bg-green-400 border-green-300",
      glow: "shadow-green-500/50",
    },
    blue: {
      track: "bg-blue-500",
      thumb: "bg-blue-400 border-blue-300",
      glow: "shadow-blue-500/50",
    },
  };
  const c = colorMap[color] || colorMap.green;

  return (
    <div className={`${disabled ? "opacity-50" : ""}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-sm font-medium">{label}</span>
        <span
          className={`text-2xl font-black tabular-nums ${
            color === "green" ? "text-green-400" : "text-blue-400"
          }`}
        >
          {value}
        </span>
      </div>
      <div
        ref={trackRef}
        className={`relative h-8 rounded-full bg-gray-700 cursor-${disabled ? "not-allowed" : "pointer"} select-none`}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        data-testid={`slider-${color}`}
      >
        <div
          className={`absolute left-0 top-0 h-full rounded-full ${c.track} opacity-70 transition-all`}
          style={{ width: `${value}%` }}
        />
        <div
          className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-7 h-7 rounded-full border-2 ${c.thumb} shadow-lg ${c.glow} transition-all`}
          style={{ left: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function VolumePanel({
  title,
  icon,
  channel,
  role,
  onRequestedChange,
  onConfirmedChange,
}: Props) {
  const [localRequested, setLocalRequested] = useState(channel.requested);
  const [localConfirmed, setLocalConfirmed] = useState(channel.confirmed);
  const reqTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const confTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const diff = channel.requested - channel.confirmed;

  function handleRequestedChange(v: number) {
    if (role !== "observer") return;
    setLocalRequested(v);
    if (reqTimer.current) clearTimeout(reqTimer.current);
    reqTimer.current = setTimeout(() => onRequestedChange(v), 300);
  }

  function handleConfirmedChange(v: number) {
    if (role !== "operator") return;
    setLocalConfirmed(v);
    if (confTimer.current) clearTimeout(confTimer.current);
    confTimer.current = setTimeout(() => onConfirmedChange(v), 300);
  }

  const displayRequested = role === "observer" ? localRequested : channel.requested;
  const displayConfirmed = role === "operator" ? localConfirmed : channel.confirmed;

  return (
    <div className="bg-gray-900 border border-orange-500/20 rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{icon}</span>
          <h3 className="text-white font-bold text-lg">{title}</h3>
        </div>
        <div className="flex flex-wrap gap-2 justify-end">
          <StatusBadge diff={diff} />
          <WaitingBadge diff={diff} />
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <VolumeSlider
            value={displayRequested}
            onChange={handleRequestedChange}
            disabled={role !== "observer"}
            color="green"
            label="Diminta Lapangan"
          />
          {role !== "observer" && (
            <p className="text-gray-600 text-xs mt-1">Hanya dapat diubah oleh Pengamat Lapangan</p>
          )}
        </div>

        <div>
          <VolumeSlider
            value={displayConfirmed}
            onChange={handleConfirmedChange}
            disabled={role !== "operator"}
            color="blue"
            label="Sudah Diatur Operator"
          />
          {role !== "operator" && (
            <p className="text-gray-600 text-xs mt-1">Hanya dapat diubah oleh Operator Audio</p>
          )}
        </div>
      </div>

      <div className="mt-4 p-3 bg-gray-800/50 rounded-lg border border-gray-700/50">
        <div className="flex items-center justify-between text-sm">
          <div className="flex gap-4">
            <span className="text-gray-400">
              Diminta: <span className="text-green-400 font-bold">{channel.requested}</span>
            </span>
            <span className="text-gray-400">
              Diatur: <span className="text-blue-400 font-bold">{channel.confirmed}</span>
            </span>
          </div>
          <span className={`font-bold ${diff === 0 ? "text-green-400" : diff > 0 ? "text-orange-400" : "text-blue-400"}`}>
            Selisih: {diff > 0 ? "+" : ""}{diff}
          </span>
        </div>
        <div className="mt-2">
          {diff === 0 ? (
            <span className="text-green-400 font-semibold text-sm">✓ Sesuai</span>
          ) : diff > 0 ? (
            <span className="text-orange-400 font-semibold text-sm">↑ Perlu Dinaikkan</span>
          ) : (
            <span className="text-blue-400 font-semibold text-sm">↓ Perlu Diturunkan</span>
          )}
        </div>
      </div>
    </div>
  );
}
