import {
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  limit,
  getDoc,
  Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export type Role = "observer" | "operator";

export interface VolumeChannel {
  requested: number;
  confirmed: number;
  updatedByObserverAt?: Timestamp | null;
  updatedByOperatorAt?: Timestamp | null;
}

export interface CurrentMedia {
  title: string;
  duration: string;
  videoId: string;
  thumbnail: string;
  streamUrl: string;
}

export interface RoomData {
  roomId: string;
  microphone: VolumeChannel;
  backsound: VolumeChannel;
  observerNote: string;
  currentMedia?: CurrentMedia | null;
  updatedAt?: Timestamp | null;
}

export interface LogEntry {
  id?: string;
  message: string;
  createdAt?: Timestamp | null;
  role: Role;
}

const DEFAULT_ROOM: Omit<RoomData, "roomId"> = {
  microphone: { requested: 50, confirmed: 50 },
  backsound: { requested: 50, confirmed: 50 },
  observerNote: "",
  currentMedia: null,
  updatedAt: null,
};

export async function ensureRoom(roomId: string): Promise<void> {
  const ref = doc(db, "rooms", roomId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { roomId, ...DEFAULT_ROOM, updatedAt: serverTimestamp() });
  }
}

export function subscribeRoom(
  roomId: string,
  callback: (data: RoomData) => void
) {
  const ref = doc(db, "rooms", roomId);
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      callback(snap.data() as RoomData);
    }
  });
}

export function subscribeLogs(
  roomId: string,
  callback: (logs: LogEntry[]) => void
) {
  const q = query(
    collection(db, "rooms", roomId, "logs"),
    orderBy("createdAt", "desc"),
    limit(50)
  );
  return onSnapshot(q, (snap) => {
    const logs: LogEntry[] = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LogEntry, "id">),
    }));
    callback(logs);
  });
}

export async function updateMicRequested(roomId: string, value: number) {
  await updateDoc(doc(db, "rooms", roomId), {
    "microphone.requested": value,
    "microphone.updatedByObserverAt": serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateMicConfirmed(roomId: string, value: number) {
  await updateDoc(doc(db, "rooms", roomId), {
    "microphone.confirmed": value,
    "microphone.updatedByOperatorAt": serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateBsRequested(roomId: string, value: number) {
  await updateDoc(doc(db, "rooms", roomId), {
    "backsound.requested": value,
    "backsound.updatedByObserverAt": serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateBsConfirmed(roomId: string, value: number) {
  await updateDoc(doc(db, "rooms", roomId), {
    "backsound.confirmed": value,
    "backsound.updatedByOperatorAt": serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function updateNote(roomId: string, note: string) {
  await updateDoc(doc(db, "rooms", roomId), {
    observerNote: note,
    updatedAt: serverTimestamp(),
  });
}

export async function updateMedia(
  roomId: string,
  media: CurrentMedia | null
) {
  await updateDoc(doc(db, "rooms", roomId), {
    currentMedia: media,
    updatedAt: serverTimestamp(),
  });
}

export async function addLog(roomId: string, message: string, role: Role) {
  await addDoc(collection(db, "rooms", roomId, "logs"), {
    message,
    role,
    createdAt: serverTimestamp(),
  });
}

export async function resetRoom(roomId: string) {
  await setDoc(doc(db, "rooms", roomId), {
    roomId,
    ...DEFAULT_ROOM,
    updatedAt: serverTimestamp(),
  });
}
