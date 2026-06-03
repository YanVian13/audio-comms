import { useState, useRef, useEffect } from "react";
import {
  searchPiped,
  getPipedStream,
  extractVideoId,
  formatDuration,
  type PipedSearchResult,
  type PipedStream,
} from "@/lib/pipedApi";
import type { Role, CurrentMedia } from "@/lib/firestore";
import { Play, Pause, Search, Loader2, AlertCircle } from "lucide-react";

interface Props {
  role: Role;
  currentMedia: CurrentMedia | null | undefined;
  onMediaChange: (media: CurrentMedia | null) => void;
}

export default function MediaPlayer({ role, currentMedia, onMediaChange }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PipedSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadingStream, setLoadingStream] = useState(false);
  const [error, setError] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [streamData, setStreamData] = useState<PipedStream | null>(null);
  const [manualTitle, setManualTitle] = useState("");
  const [showManual, setShowManual] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (!currentMedia?.videoId) {
      setStreamData(null);
      return;
    }
    loadStream(currentMedia.videoId);
  }, [currentMedia?.videoId]);

  async function loadStream(videoId: string) {
    setLoadingStream(true);
    setError("");
    try {
      const data = await getPipedStream(videoId);
      setStreamData(data);
    } catch {
      setError("Gagal memuat stream. Gunakan input judul manual.");
      setShowManual(true);
    } finally {
      setLoadingStream(false);
    }
  }

  async function handleSearch() {
    if (!query.trim()) return;
    setSearching(true);
    setError("");
    setResults([]);

    const videoId = extractVideoId(query.trim());
    if (videoId) {
      await selectByVideoId(videoId);
      setSearching(false);
      return;
    }

    try {
      const res = await searchPiped(query.trim());
      setResults(res);
      if (res.length === 0) {
        setError("Tidak ada hasil. Coba kata kunci lain.");
      }
    } catch {
      setError("Pencarian gagal. Coba lagi atau masukkan link YouTube langsung.");
      setShowManual(true);
    } finally {
      setSearching(false);
    }
  }

  async function selectByVideoId(videoId: string, title?: string, duration?: number, thumbnail?: string) {
    const media: CurrentMedia = {
      videoId,
      title: title || "Memuat...",
      duration: duration ? formatDuration(duration) : "--:--",
      thumbnail: thumbnail || "",
      streamUrl: "",
    };
    onMediaChange(media);
    setResults([]);
    setQuery("");
  }

  function selectResult(r: PipedSearchResult) {
    const videoId = r.url.replace("/watch?v=", "");
    selectByVideoId(videoId, r.title, r.duration, r.thumbnail);
  }

  function handlePlayPause() {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => setIsPlaying(true)).catch(() => {
        setError("Gagal memutar. Stream mungkin tidak tersedia.");
      });
    }
  }

  function handleManualSubmit() {
    const title = manualTitle.trim();
    if (!title) return;
    onMediaChange({
      videoId: "",
      title,
      duration: "--:--",
      thumbnail: "",
      streamUrl: "",
    });
    setManualTitle("");
    setShowManual(false);
  }

  const audioUrl = streamData?.audioStreams?.[0]?.url;

  return (
    <div className="bg-gray-900 border border-orange-500/20 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🎵</span>
        <h3 className="text-white font-bold text-lg">Player Audio/Video</h3>
        {role === "observer" && (
          <span className="ml-auto text-xs bg-gray-800 border border-gray-700 text-gray-400 px-2 py-0.5 rounded">
            Dikontrol Operator
          </span>
        )}
      </div>

      {role === "operator" && (
        <div className="mb-4">
          <div className="flex gap-2">
            <input
              data-testid="input-media-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              placeholder="Cari atau masukkan link YouTube..."
              className="flex-1 bg-gray-800 border border-gray-700 focus:border-orange-500 rounded-lg px-3 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none transition-colors"
            />
            <button
              data-testid="btn-media-search"
              onClick={handleSearch}
              disabled={searching}
              className="bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white px-4 rounded-lg transition-colors flex items-center gap-1"
            >
              {searching ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-2 mt-2 p-2 bg-red-500/10 border border-red-500/30 rounded text-red-400 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          {results.length > 0 && (
            <div className="mt-2 bg-gray-800 border border-gray-700 rounded-lg overflow-hidden max-h-56 overflow-y-auto">
              {results.map((r) => (
                <button
                  key={r.url}
                  data-testid={`btn-search-result-${r.url}`}
                  onClick={() => selectResult(r)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-gray-700 transition-colors text-left border-b border-gray-700/50 last:border-0"
                >
                  {r.thumbnail && (
                    <img
                      src={r.thumbnail}
                      alt=""
                      className="w-14 h-10 object-cover rounded shrink-0"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-white text-sm font-medium truncate">{r.title}</p>
                    <p className="text-gray-400 text-xs">
                      {r.uploaderName} · {formatDuration(r.duration)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          <div className="mt-2 flex items-center gap-2">
            <button
              data-testid="btn-toggle-manual"
              onClick={() => setShowManual(!showManual)}
              className="text-xs text-gray-500 hover:text-orange-400 transition-colors"
            >
              {showManual ? "Sembunyikan" : "Input judul manual"}
            </button>
          </div>

          {showManual && (
            <div className="flex gap-2 mt-2">
              <input
                data-testid="input-manual-title"
                type="text"
                value={manualTitle}
                onChange={(e) => setManualTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleManualSubmit()}
                placeholder="Judul audio/video..."
                className="flex-1 bg-gray-800 border border-gray-700 focus:border-orange-500 rounded-lg px-3 py-2 text-white placeholder-gray-500 text-sm focus:outline-none transition-colors"
              />
              <button
                data-testid="btn-manual-submit"
                onClick={handleManualSubmit}
                className="bg-gray-700 hover:bg-gray-600 text-white px-4 rounded-lg text-sm transition-colors"
              >
                Set
              </button>
            </div>
          )}
        </div>
      )}

      {currentMedia ? (
        <div className="bg-gray-800/50 border border-gray-700 rounded-xl p-4">
          <div className="flex gap-4 items-start mb-4">
            {currentMedia.thumbnail && (
              <img
                src={currentMedia.thumbnail}
                alt=""
                className="w-20 h-14 object-cover rounded-lg shrink-0"
              />
            )}
            <div className="min-w-0 flex-1">
              <p
                data-testid="text-media-title"
                className="text-white font-semibold text-sm leading-tight"
              >
                {currentMedia.title}
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Durasi: {currentMedia.duration}
              </p>
              {loadingStream && (
                <p className="text-orange-400 text-xs mt-1 flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Memuat stream...
                </p>
              )}
            </div>
          </div>

          {audioUrl && (
            <>
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setIsPlaying(false)}
                onError={() => {
                  setError("Stream tidak dapat diputar langsung di browser.");
                  setIsPlaying(false);
                }}
                crossOrigin="anonymous"
              />
              <div className="flex items-center gap-3">
                <button
                  data-testid="btn-play-pause"
                  onClick={handlePlayPause}
                  disabled={role !== "operator"}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-bold transition-colors text-sm ${
                    role === "operator"
                      ? "bg-orange-500 hover:bg-orange-400 text-white"
                      : "bg-gray-700 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" /> Pause
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" /> Play
                    </>
                  )}
                </button>
                {role === "observer" && (
                  <span className="text-gray-500 text-xs">Hanya Operator yang dapat mengontrol player</span>
                )}
              </div>
            </>
          )}

          {role === "operator" && (
            <button
              data-testid="btn-clear-media"
              onClick={() => {
                onMediaChange(null);
                setStreamData(null);
                setIsPlaying(false);
              }}
              className="mt-3 text-xs text-gray-500 hover:text-red-400 transition-colors"
            >
              Hapus media
            </button>
          )}
        </div>
      ) : (
        <div className="bg-gray-800/30 border border-dashed border-gray-700 rounded-xl p-6 text-center">
          <p className="text-gray-500 text-sm">
            {role === "operator"
              ? "Cari atau masukkan link YouTube di atas"
              : "Operator belum memilih audio/video"}
          </p>
        </div>
      )}
    </div>
  );
}
