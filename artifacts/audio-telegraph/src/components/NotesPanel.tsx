import { useState, useEffect, useRef } from "react";
import type { Role } from "@/lib/firestore";

interface Props {
  note: string;
  role: Role;
  onNoteChange: (note: string) => void;
}

export default function NotesPanel({ note, role, onNoteChange }: Props) {
  const [local, setLocal] = useState(note);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevNote = useRef(note);

  useEffect(() => {
    if (note !== prevNote.current) {
      prevNote.current = note;
      if (role !== "observer") {
        setLocal(note);
      }
    }
  }, [note, role]);

  function handleChange(v: string) {
    setLocal(v);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => onNoteChange(v), 500);
  }

  return (
    <div className="bg-gray-900 border border-orange-500/20 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">📝</span>
        <h3 className="text-white font-bold text-lg">Catatan Pengamat Lapangan</h3>
        {role === "operator" && (
          <span className="ml-auto text-xs bg-gray-800 border border-gray-700 text-gray-400 px-2 py-0.5 rounded">
            Hanya baca
          </span>
        )}
      </div>

      {role === "observer" ? (
        <textarea
          data-testid="textarea-observer-note"
          value={local}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={
            "Contoh: Mic MC kurang jelas di barisan belakang.\nContoh: Backsound terlalu menutupi suara pembicara."
          }
          rows={4}
          className="w-full bg-gray-800 border border-gray-700 focus:border-orange-500 rounded-lg px-4 py-3 text-white placeholder-gray-600 text-sm resize-none focus:outline-none transition-colors"
        />
      ) : (
        <div
          data-testid="div-observer-note-readonly"
          className="w-full bg-gray-800/50 border border-gray-700 rounded-lg px-4 py-3 text-gray-300 text-sm min-h-[96px] whitespace-pre-wrap"
        >
          {note || (
            <span className="text-gray-600 italic">Belum ada catatan dari pengamat.</span>
          )}
        </div>
      )}
    </div>
  );
}
