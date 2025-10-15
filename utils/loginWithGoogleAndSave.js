import { signInWithPopup } from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, provider } from "./firebase";
import { setUser } from "../store/authSlice";

export const loginWithGoogleAndSaveToRedux = async (dispatch) => {
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  const defaultPhotoUrl = user.displayName
    ? `https://placehold.co/150x150/22c55e/FFFFFF?text=${encodeURIComponent(user.displayName)}`
    : "https://placehold.co/150x150/22c55e/FFFFFF?text=Kemenag";

  const userRef = doc(db, "users", user.uid);
  const docSnap = await getDoc(userRef);

  let userData;

  if (!docSnap.exists()) {
    userData = {
      uid: user.uid,
      name: user.displayName || "Unknown User",
      email: user.email || "Unknown Email",
      photoURL: user.photoURL || defaultPhotoUrl,
      role: "user",
      status: "not verified",
      registeredAt: serverTimestamp(),
    };
    await setDoc(userRef, userData);
  } else {
    userData = docSnap.data();
  }

  // 🔹 Convert semua field agar bisa diserialisasi (JSON-safe)
  const safeUserData = {
    ...userData,
    registeredAt: userData.registeredAt?.toDate
      ? userData.registeredAt.toDate().toISOString()
      : new Date().toISOString(),
  };

  dispatch(setUser(safeUserData)); // ✅ sudah aman
  return safeUserData;
};
