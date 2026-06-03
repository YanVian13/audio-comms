import { useState } from "react";
import { Radio } from "lucide-react";
import type { Role } from "@/lib/firestore";

interface Props {
  onJoin: (roomId: string, role: Role) => void;
}

const EXAMPLE_ROOMS = ["PENSI-2026", "CLASSMEET-AUDIO", "EVENT-AUDIO-01"];

export default function RoomSelector({ onJoin }: Props) {
  const [roomId, setRoomId] = useState("");
  const [role, setRole] = useState<Role>("observer");
  const [error, setError] = useState("");

  function handleJoin() {
    const trimmed = roomId.trim().toUpperCase();
    if (!trimmed) {
      setError("Masukkan kode room terlebih dahulu.");
      return;
    }
    onJoin(trimmed, role);
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="p-3 bg-orange-500/20 rounded-full border border-orange-500/40">
            <Radio className="w-8 h-8 text-orange-400" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-white tracking-tight">
              Audio Telegraph
            </h1>
            <p className="text-orange-400/80 text-sm font-medium">
              Komunikasi Level Audio Real-Time
            </p>
          </div>
        </div>

        <div className="bg-gray-900 border border-orange-500/30 rounded-xl p-6 shadow-2xl">
          <h2 className="text-white font-bold text-lg mb-5">Masuk ke Room Event</h2>

          <div className="mb-4">
            <label className="block text-gray-400 text-sm font-medium mb-2">
              Kode Room
            </label>
            <input
              data-testid="input-room-code"
              type="text"
              value={roomId}
              onChange={(e) => {
                setRoomId(e.target.value.toUpperCase());
                setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              placeholder="Contoh: PENSI-2026"
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 font-mono text-lg focus:outline-none focus:border-orange-500 transition-colors"
            />
            {error && (
              <p className="text-red-400 text-sm mt-2">{error}</p>
            )}
          </div>

          <div className="mb-3">
            <p className="text-xs text-gray-500 mb-2">Contoh kode room:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_ROOMS.map((r) => (
                <button
                  key={r}
                  data-testid={`btn-example-room-${r}`}
                  onClick={() => setRoomId(r)}
                  className="text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-orange-400 px-2 py-1 rounded font-mono transition-colors"
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-gray-400 text-sm font-medium mb-3">
              Pilih Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                data-testid="btn-role-observer"
                onClick={() => setRole("observer")}
                className={`p-4 rounded-lg border-2 text-center transition-all ${
                  role === "observer"
                    ? "border-green-500 bg-green-500/10 text-green-400"
                    : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
                }`}
              >
                <div className="text-2xl mb-1">👁️</div>
                <div className="font-bold text-sm">Pengamat Lapangan</div>
                <div className="text-xs opacity-70 mt-1">Minta level volume</div>
              </button>
              <button
                data-testid="btn-role-operator"
                onClick={() => setRole("operator")}
                className={`p-4 rounded-lg border-2 text-center transition-all ${
                  role === "operator"
                    ? "border-orange-500 bg-orange-500/10 text-orange-400"
                    : "border-gray-700 bg-gray-800 text-gray-400 hover:border-gray-600"
                }`}
              >
                <div className="text-2xl mb-1">🎚️</div>
                <div className="font-bold text-sm">Operator Audio</div>
                <div className="text-xs opacity-70 mt-1">Konfirmasi volume</div>
              </button>
            </div>
          </div>

          <button
            data-testid="btn-join-room"
            onClick={handleJoin}
            className="w-full bg-orange-500 hover:bg-orange-400 text-white font-bold py-3 px-6 rounded-lg transition-colors text-lg"
          >
            Masuk Room
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Tidak perlu login. Room dibuat otomatis jika belum ada.
        </p>
      </div>
    </div>
  );
}
