// All Firestore reads and writes live here so pages stay simple.
import {
  collection, addDoc, getDocs, query, where, serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";

export async function saveAssessment(uid, { inputType, value, result }) {
  if (!db || !uid) return;
  await addDoc(collection(db, "assessments"), {
    uid,
    inputType,
    value: maskValue(value),
    status: result.status,
    reasons: result.reasons,
    sources: result.sources,
    limitations: result.limitations,
    createdAt: serverTimestamp(),
  });
}

export async function getAssessments(uid) {
  const q = query(collection(db, "assessments"), where("uid", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
    .slice(0, 50);
}

export async function saveActivityResult(uid, { type, activityId, score, total, missedTopics = [] }) {
  if (!db || !uid) return;
  await addDoc(collection(db, "progress"), {
    uid, type, activityId, score, total, missedTopics: [...new Set(missedTopics)].slice(0, 10), createdAt: serverTimestamp(),
  });
}

export async function getProgress(uid) {
  const q = query(collection(db, "progress"), where("uid", "==", uid));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
}

// Only keep the last 4 digits in history, for privacy.
function maskValue(v = "") {
  if (v.length <= 4) return v;
  return "•".repeat(Math.min(v.length - 4, 8)) + v.slice(-4);
}
