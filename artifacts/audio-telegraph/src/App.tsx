import { useState, useEffect, useCallback } from "react";
import { Radio, LogOut, RotateCcw, Wifi } from "lucide-react";
import RoomSelector from "@/components/RoomSelector";
import VolumePanel from "@/components/VolumePanel";
import NotesPanel from "@/components/NotesPanel";
import ActivityLog from "@/components/ActivityLog";
import MediaPlayer from "@/components/MediaPlayer";
import {
  ensureRoom,
  subscribeRoom,
  subscribeLogs,
  updateMicRequested,
  updateMicConfirmed,
  updateBsRequested,
  updateBsConfirmed,
  updateNote,
  updateMedia,
  addLog,
  resetRoom,
  type Role,
  type RoomData,
  type LogEntry,
  type CurrentMedia,
} from "@/lib/firestore";

const FIREBASE_CONFIGURED =
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_API_KEY !== "your-api-key";

export default function App() {
  const [roomId, setRoomId] = useState<string | null>(null);
  const [role, setRole] = useState<Role>("observer");
  const [roomData, setRoomData] = useState<RoomData | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [connected, setConnected] = useState(false);
  const [joining, setJoining] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [firebaseError, setFirebaseError] = useState("");

  useEffect(() => {
    if (!FIREBASE_CONFIGURED) {
      setFirebaseError(
        "Firebase belum dikonfigurasi. Tambahkan variabel lingkungan VITE_FIREBASE_* di tab Secrets."
      );
    }
  }, []);

  useEffect(() => {
    if (!roomId) return;
    const unsubRoom = subscribeRoom(roomId, (data) => {
      setRoomData(data);
      setConnected(true);
    });
    const unsubLogs = subscribeLogs(roomId, setLogs);
    return () => {
      unsubRoom();
      unsubLogs();
    };
  }, [roomId]);

  async function handleJoin(rid: string, r: Role) {
    if (!FIREBASE_CONFIGURED) return;
    setJoining(true);
    try {
      await ensureRoom(rid);
      setRoomId(rid);
      setRole(r);
    } catch (e) {
      setFirebaseError(
        "Gagal terhubung ke Firebase. Pastikan konfigurasi sudah benar."
      );
    } finally {
      setJoining(false);
    }
  }

  const handleMicRequested = useCallback(
    async (v: number) => {
      if (!roomId) return;
      await updateMicRequested(roomId, v);
      await addLog(roomId, `Pengamat meminta Microphone ke ${v}`, "observer");
    },
    [roomId]
  );

  const handleMicConfirmed = useCallback(
    async (v: number) => {
      if (!roomId) return;
      await updateMicConfirmed(roomId, v);
      await addLog(roomId, `Operator mengatur Microphone ke ${v}`, "operator");
    },
    [roomId]
  );

  const handleBsRequested = useCallback(
    async (v: number) => {
      if (!roomId) return;
      await updateBsRequested(roomId, v);
      await addLog(roomId, `Pengamat meminta Backsound ke ${v}`, "observer");
    },
    [roomId]
  );

  const handleBsConfirmed = useCallback(
    async (v: number) => {
      if (!roomId) return;
      await updateBsConfirmed(roomId, v);
      await addLog(roomId, `Operator mengatur Backsound ke ${v}`, "operator");
    },
    [roomId]
  );

  const handleNoteChange = useCallback(
    async (note: string) => {
      if (!roomId) return;
      await updateNote(roomId, note);
      await addLog(roomId, "Catatan diperbarui", "observer");
    },
    [roomId]
  );

  const handleMediaChange = useCallback(
    async (media: CurrentMedia | null) => {
      if (!roomId) return;
      await updateMedia(roomId, media);
      if (media) {
        await addLog(roomId, `Operator memilih: ${media.title}`, "operator");
      } else {
        await addLog(roomId, "Operator menghapus media", "operator");
      }
    },
    [roomId]
  );

  async function handleReset() {
    if (!roomId || role !== "operator") return;
    if (!resetConfirm) {
      setResetConfirm(true);
      setTimeout(() => setResetConfirm(false), 3000);
      return;
    }
    await resetRoom(roomId);
    await addLog(roomId, "Operator mereset semua nilai ke default", "operator");
    setResetConfirm(false);
  }

  if (firebaseError && !roomId) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-gray-900 border border-red-500/40 rounded-xl p-6 text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-white font-bold text-lg mb-2">Konfigurasi Firebase Diperlukan</h2>
          <p className="text-gray-400 text-sm mb-4">{firebaseError}</p>
          <div className="bg-gray-800 rounded-lg p-4 text-left text-xs font-mono text-gray-300 space-y-1">
            <p className="text-orange-400 mb-2"># Tambahkan ke Secrets Replit:</p>
            <p>VITE_FIREBASE_API_KEY</p>
            <p>VITE_FIREBASE_AUTH_DOMAIN</p>
            <p>VITE_FIREBASE_PROJECT_ID</p>
            <p>VITE_FIREBASE_STORAGE_BUCKET</p>
            <p>VITE_FIREBASE_MESSAGING_SENDER_ID</p>
            <p>VITE_FIREBASE_APP_ID</p>
          </div>
        </div>
      </div>
    );
  }

  if (!roomId) {
    return (
      <>
        {joining && (
          <div className="fixed inset-0 bg-gray-950/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="text-white text-center">
              <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm">Menghubungkan ke room...</p>
            </div>
          </div>
        )}
        <RoomSelector onJoin={handleJoin} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="sticky top-0 z-40 bg-gray-950/90 backdrop-blur border-b border-orange-500/20">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <Radio className="w-5 h-5 text-orange-400 shrink-0" />
          <div className="flex-1 min-w-0">
            <h1 className="font-black text-white text-base leading-none">Audio Telegraph</h1>
            <div className="flex items-center gap-2 mt-0.5 flex-wrap">
              <span
                data-testid="text-room-id"
                className="font-mono text-orange-400 text-xs font-bold"
              >
                {roomId}
              </span>
              <span
                className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                  role === "observer"
                    ? "bg-green-500/20 text-green-400"
                    : "bg-orange-500/20 text-orange-400"
                }`}
              >
                {role === "observer" ? "Pengamat Lapangan" : "Operator Audio"}
              </span>
              <span
                className={`flex items-center gap-1 text-xs ${
                  connected ? "text-green-400" : "text-gray-500"
                }`}
              >
                <Wifi className="w-3 h-3" />
                {connected ? "Terhubung" : "Menghubungkan..."}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {role === "operator" && (
              <button
                data-testid="btn-reset-room"
                onClick={handleReset}
                className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
                  resetConfirm
                    ? "bg-red-500/20 border-red-500/50 text-red-400"
                    : "bg-gray-800 border-gray-700 text-gray-400 hover:text-orange-400 hover:border-orange-500/40"
                }`}
                title="Reset room"
              >
                <RotateCcw className="w-3 h-3" />
                {resetConfirm ? "Konfirmasi?" : "Reset"}
              </button>
            )}
            <button
              data-testid="btn-leave-room"
              onClick={() => {
                setRoomId(null);
                setRoomData(null);
                setLogs([]);
                setConnected(false);
              }}
              className="flex items-center gap-1 text-xs bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-400 hover:text-white px-2.5 py-1.5 rounded-lg transition-colors"
              title="Keluar dari room"
            >
              <LogOut className="w-3 h-3" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-4">
        <MediaPlayer
          role={role}
          currentMedia={roomData?.currentMedia}
          onMediaChange={handleMediaChange}
        />

        <div className="space-y-4">
          <VolumePanel
            title="Microphone"
            icon="🎤"
            channel={roomData?.microphone ?? { requested: 50, confirmed: 50 }}
            role={role}
            onRequestedChange={handleMicRequested}
            onConfirmedChange={handleMicConfirmed}
          />
          <VolumePanel
            title="Backsound"
            icon="🎶"
            channel={roomData?.backsound ?? { requested: 50, confirmed: 50 }}
            role={role}
            onRequestedChange={handleBsRequested}
            onConfirmedChange={handleBsConfirmed}
          />
        </div>

        <NotesPanel
          note={roomData?.observerNote ?? ""}
          role={role}
          onNoteChange={handleNoteChange}
        />

        <ActivityLog logs={logs} />
      </main>
    </div>
  );
}
