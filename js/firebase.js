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
  apiKey: "AIzaSyAO8QXZSM0WSXB7oFYbRX8xn_URIBUkykc",
  authDomain: "brass-birmingham-e41c1.firebaseapp.com",
  projectId: "brass-birmingham-e41c1",
  storageBucket: "brass-birmingham-e41c1.firebasestorage.app",
  messagingSenderId: "281343270143",
  appId: "1:281343270143:web:b8fec81ff7dec1d69140ca"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const ROOM_COLLECTION = "brass_rooms";

export function ensureAuth() {
  return new Promise((resolve, reject) => {
    if (auth.currentUser) {
      resolve(auth.currentUser.uid);
      return;
    }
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
  const ref = doc(db, ROOM_COLLECTION, roomCode);
  const snap = await getDoc(ref);
  return snap.exists() ? snap.data() : null;
}

export async function saveRoom(roomCode, state) {
  await ensureAuth();
  const ref = doc(db, ROOM_COLLECTION, roomCode);
  state.updatedAt = Date.now();
  await setDoc(ref, state);
}

export function subscribeRoom(roomCode, onUpdate) {
  const ref = doc(db, ROOM_COLLECTION, roomCode);
  return onSnapshot(ref, (snap) => {
    if (snap.exists()) {
      onUpdate(snap.data());
    }
  });
}
