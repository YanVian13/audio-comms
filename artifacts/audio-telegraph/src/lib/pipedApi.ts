const PIPED_BASE = import.meta.env.VITE_PIPED_API_BASE || "https://pipedapi.kavin.rocks";

export interface PipedSearchResult {
  url: string;
  title: string;
  thumbnail: string;
  duration: number;
  uploaderName: string;
}

export interface PipedStream {
  title: string;
  duration: number;
  thumbnailUrl: string;
  audioStreams: Array<{
    url: string;
    quality: string;
    mimeType: string;
    bitrate: number;
  }>;
  videoStreams: Array<{
    url: string;
    quality: string;
    mimeType: string;
  }>;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function extractVideoId(input: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const m = input.match(p);
    if (m) return m[1];
  }
  return null;
}

export async function searchPiped(query: string): Promise<PipedSearchResult[]> {
  const res = await fetch(
    `${PIPED_BASE}/search?q=${encodeURIComponent(query)}&filter=videos`
  );
  if (!res.ok) throw new Error("Pencarian gagal");
  const data = await res.json();
  return (data.items || [])
    .filter((item: { type: string }) => item.type === "stream")
    .slice(0, 8)
    .map((item: { url: string; title: string; thumbnail: string; duration: number; uploaderName: string }) => ({
      url: item.url,
      title: item.title,
      thumbnail: item.thumbnail,
      duration: item.duration,
      uploaderName: item.uploaderName,
    }));
}

export async function getPipedStream(videoId: string): Promise<PipedStream> {
  const res = await fetch(`${PIPED_BASE}/streams/${videoId}`);
  if (!res.ok) throw new Error("Gagal mengambil stream");
  const data = await res.json();
  return {
    title: data.title,
    duration: data.duration,
    thumbnailUrl: data.thumbnailUrl,
    audioStreams: (data.audioStreams || []).sort(
      (a: { bitrate: number }, b: { bitrate: number }) => b.bitrate - a.bitrate
    ),
    videoStreams: data.videoStreams || [],
  };
}

export { formatDuration };
