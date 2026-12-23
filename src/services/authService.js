
import {
  createUserWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();

  const credential = await createUserWithEmailAndPassword(
    auth,
    normalizedEmail,
    password
  );

  const user = credential.user;

  await updateProfile(user, {
    displayName: name.trim(),
  });

  await setDoc(doc(db, "users", user.uid), {
    uid: user.uid,
    name: name.trim(),
    email: normalizedEmail,
    role: "user",
    createdAt: serverTimestamp(),
  });

  return user;
}

export async function loginUser(email, password) {
  const { signInWithEmailAndPassword } = await import("firebase/auth");

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim().toLowerCase(),
    password
  );

  return credential.user;
}
