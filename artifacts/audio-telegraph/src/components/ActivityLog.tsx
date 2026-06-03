import { Timestamp } from "firebase/firestore";
import type { LogEntry } from "@/lib/firestore";
import { Clock } from "lucide-react";

interface Props {
  logs: LogEntry[];
}

function formatTime(ts: Timestamp | null | undefined): string {
  if (!ts) return "--:--";
  const d = ts.toDate();
  const h = d.getHours().toString().padStart(2, "0");
  const m = d.getMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

const roleColor: Record<string, string> = {
  observer: "text-green-400",
  operator: "text-blue-400",
};

export default function ActivityLog({ logs }: Props) {
  return (
    <div className="bg-gray-900 border border-orange-500/20 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-orange-400" />
        <h3 className="text-white font-bold text-lg">Log Aktivitas</h3>
        <span className="ml-auto text-xs text-gray-500">{logs.length} entri</span>
      </div>

      {logs.length === 0 ? (
        <div className="text-center text-gray-600 text-sm py-6 italic">
          Belum ada aktivitas.
        </div>
      ) : (
        <div
          data-testid="div-activity-log"
          className="space-y-1.5 max-h-64 overflow-y-auto scrollbar-thin pr-1"
        >
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex gap-3 items-start bg-gray-800/50 rounded-lg px-3 py-2 text-sm"
            >
              <span className="text-gray-500 font-mono text-xs shrink-0 pt-0.5 w-10">
                {formatTime(log.createdAt)}
              </span>
              <span
                className={`text-xs font-bold shrink-0 pt-0.5 w-16 ${roleColor[log.role] || "text-gray-400"}`}
              >
                {log.role === "observer" ? "Pengamat" : "Operator"}
              </span>
              <span className="text-gray-300">{log.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
