
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  updateProfile,
  signOut,
} from "firebase/auth";

import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "../services/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null);
          setProfile(null);
          setIsAdmin(false);
          setLoading(false);
          return;
        }

        setLoading(true);

        try {
          const userRef = doc(
            db,
            "users",
            firebaseUser.uid
          );

          const userSnap = await getDoc(userRef);

          const userData = userSnap.exists()
            ? userSnap.data()
            : null;

          setUser(firebaseUser);
          setProfile(userData);
          setIsAdmin(userData?.role === "admin");

        } catch (error) {
          console.error("Profile loading error:", error);

          setUser(firebaseUser);
          setProfile(null);
          setIsAdmin(false);

        } finally {
          setLoading(false);
        }
      }
    );

    return () => unsubscribe();
  }, []);

  // Register
  const register = async (name, email, password) => {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const firebaseUser = credential.user;

    try {
      await updateProfile(firebaseUser, {
        displayName: name.trim(),
      });

      const userData = {
        uid: firebaseUser.uid,
        name: name.trim(),
        email: email.trim(),
        role: "user",
        createdAt: serverTimestamp(),
      };

      await setDoc(
        doc(db, "users", firebaseUser.uid),
        userData
      );

      setUser(firebaseUser);
      setProfile(userData);
      setIsAdmin(false);

      return {
        user: firebaseUser,
        profile: userData,
        isAdmin: false,
      };

    } catch (error) {
      console.error("Registration error:", error);
      throw error;
    }
  };

  // Login
  const login = async (email, password) => {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );

    const firebaseUser = credential.user;

    try {
      const userRef = doc(
        db,
        "users",
        firebaseUser.uid
      );

      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        throw new Error("User profile not found.");
      }

      const userData = userSnap.data();
      const adminStatus = userData.role === "admin";

      setUser(firebaseUser);
      setProfile(userData);
      setIsAdmin(adminStatus);

      return {
        user: firebaseUser,
        profile: userData,
        isAdmin: adminStatus,
      };

    } catch (error) {
      console.error("Login error:", error);
      throw error;
    }
  };

  // Logout
  const logout = async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        loading,
        register,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}
