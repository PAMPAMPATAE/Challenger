import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAcnjK35JQTMEgbEW8-38FqZgdv7WeB3Eo",
  authDomain: "challenger-61073.firebaseapp.com",
  projectId: "challenger-61073",
  storageBucket: "challenger-61073.firebasestorage.app",
  messagingSenderId: "1072383034674",
  appId: "1:1072383034674:web:33c126a474ab868dc3032b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ROOM_COLLECTION = "challengers_rooms";

export function ensureAuth() {
  return new Promise((resolve, reject) => {
    if (auth.currentUser) return resolve(auth.currentUser.uid);
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        unsub();
        resolve(user.uid);
      } else {
        try {
          const cred = await signInAnonymously(auth);
          unsub();
          resolve(cred.user.uid);
        } catch (err) {
          unsub();
          reject(err);
        }
      }
    });
  });
}

export async function loadRoom(roomCode) {
  await ensureAuth();
  const snap = await getDoc(doc(db, ROOM_COLLECTION, roomCode));
  return snap.exists() ? snap.data() : null;
}

export async function saveRoom(roomCode, state) {
  await ensureAuth();
  state.updatedAt = Date.now();
  await setDoc(doc(db, ROOM_COLLECTION, roomCode), state);
}

export function subscribeRoom(roomCode, onUpdate) {
  return onSnapshot(doc(db, ROOM_COLLECTION, roomCode), (snap) => {
    if (snap.exists()) onUpdate(snap.data());
  });
}
