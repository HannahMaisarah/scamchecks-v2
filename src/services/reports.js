import {
  collection, doc, getCountFromServer, getDoc, getDocs,
  limit, orderBy, query, runTransaction, serverTimestamp, setDoc, where,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { indicatorId, maskIndicator, normalizeIndicator } from "../lib/reportKeys";

export async function submitReport(uid, { type, value, description }) {
  if (!db || !uid) throw new Error("Log in to submit a report.");
  const normalized = normalizeIndicator(type, value);
  const details = description.trim();
  if (details.length < 20 || details.length > 1000) throw new Error("Describe what happened in 20 to 1000 characters.");
  const reportRef = doc(db, "reports", `${uid}_${type}_${normalized}`);
  if ((await getDoc(reportRef)).exists()) throw new Error("You have already submitted a report for this number.");
  await setDoc(reportRef, {
    uid, type, value: normalized, description: details,
    status: "pending", createdAt: serverTimestamp(),
  });
}

export async function getMyReports(uid) {
  const snap = await getDocs(query(collection(db, "reports"), where("uid", "==", uid)));
  return snap.docs.map((item) => ({ id: item.id, ...item.data() }))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0))
    .slice(0, 50);
}

export async function getApprovedReport(type, value) {
  if (!db || !["account", "phone"].includes(type)) return null;
  const id = await indicatorId(type, value);
  const snap = await getDoc(doc(db, "reportedAccounts", id));
  if (!snap.exists()) return null;
  const record = snap.data();
  return record.source === "community" && record.type === type && Number.isInteger(record.approvedCount) && record.approvedCount > 0 ? record : null;
}

export async function getAdminOverview() {
  const reports = collection(db, "reports");
  const [pending, approved, rejected, queue] = await Promise.all([
    getCountFromServer(query(reports, where("status", "==", "pending"))),
    getCountFromServer(query(reports, where("status", "==", "approved"))),
    getCountFromServer(query(reports, where("status", "==", "rejected"))),
    getDocs(query(reports, where("status", "==", "pending"), orderBy("createdAt", "asc"), limit(50))),
  ]);
  return {
    counts: {
      pending: pending.data().count,
      approved: approved.data().count,
      rejected: rejected.data().count,
    },
    queue: queue.docs.map((item) => ({ id: item.id, ...item.data() })),
  };
}

export async function reviewReport(reportId, adminUid, decision) {
  if (!["approved", "rejected"].includes(decision)) throw new Error("Choose approve or reject.");
  const reportRef = doc(db, "reports", reportId);
  await runTransaction(db, async (transaction) => {
    const reportSnap = await transaction.get(reportRef);
    if (!reportSnap.exists() || reportSnap.data().status !== "pending") throw new Error("This report has already been reviewed.");
    const report = reportSnap.data();
    const publicRef = doc(db, "reportedAccounts", await indicatorId(report.type, report.value));
    const current = decision === "approved" ? await transaction.get(publicRef) : null;
    transaction.update(reportRef, {
      status: decision,
      reviewedBy: adminUid,
      reviewedAt: serverTimestamp(),
    });
    if (decision === "approved") {
      transaction.set(publicRef, {
        type: report.type,
        maskedValue: maskIndicator(report.value),
        approvedCount: (current?.data()?.approvedCount || 0) + 1,
        updatedAt: serverTimestamp(),
        source: "community",
      });
    }
  });
}
