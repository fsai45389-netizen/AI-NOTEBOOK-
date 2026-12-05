
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  deleteDoc,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyCUm7ruK__v_WO2gCBQqFOtPLJkbhBzbIg",
  authDomain: "ai-notebook-11101.firebaseapp.com",
  projectId: "ai-notebook-11101",
  storageBucket: "ai-notebook-11101.firebasestorage.app",
  messagingSenderId: "309131298008",
  appId: "1:309131298008:web:115fb8ede74c18c98683ad",
  measurementId: "G-WGLHX6JPH5"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HTML ELEMENTS
const authSection = document.getElementById("auth");
const notebookSection = document.getElementById("notebook");

const email = document.getElementById("email");
const password = document.getElementById("password");
const message = document.getElementById("message");

const loginBtn = document.getElementById("login");
const registerBtn = document.getElementById("register");
const logoutBtn = document.getElementById("logout");
const saveBtn = document.getElementById("save");

const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const notesContainer = document.getElementById("notes");

let unsubscribeNotes = null;

// REGISTER
registerBtn.addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(
      auth,
      email.value.trim(),
      password.value
    );

    message.textContent = "Akaunti imetengenezwa!";
  } catch (error) {
    message.textContent = error.message;
  }
});

// LOGIN
loginBtn.addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(
      auth,
      email.value.trim(),
      password.value
    );

    message.textContent = "Umeingia kwenye akaunti!";
  } catch (error) {
    message.textContent = error.message;
  }
});

// LOGOUT
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert(error.message);
  }
});

// CHECK USER
onAuthStateChanged(auth, (user) => {

  if (unsubscribeNotes) {
    unsubscribeNotes();
    unsubscribeNotes = null;
  }

  if (user) {
    authSection.hidden = true;
    notebookSection.hidden = false;
    logoutBtn.hidden = false;

    loadNotes(user.uid);

  } else {
    authSection.hidden = false;
    notebookSection.hidden = true;
    logoutBtn.hidden = true;
    notesContainer.innerHTML = "";
  }

});

// SAVE NOTE
saveBtn.addEventListener("click", async () => {

  const user = auth.currentUser;

  if (!user) {
    alert("Tafadhali ingia kwanza!");
    return;
  }

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title && !content) {
    alert("Andika note kwanza!");
    return;
  }

  saveBtn.disabled = true;

  try {

    // CREATE USER DOCUMENT ON FIRST NOTE
    await setDoc(
      doc(db, "users", user.uid),
      {
        uid: user.uid,
        email: user.email,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );

    // SAVE NOTE IN TOP-LEVEL NOTES COLLECTION
    await addDoc(
      collection(db, "notes"),
      {
        userId: user.uid,
        title: title,
        content: content,
        createdAt: serverTimestamp()
      }
    );

    titleInput.value = "";
    contentInput.value = "";

    alert("Hongera! Note imehifadhiwa kwenye Firebase Cloud.");

  } catch (error) {
    alert("Hitilafu: " + error.message);
  } finally {
    saveBtn.disabled = false;
  }

});

// LOAD NOTES
function loadNotes(uid) {

  const notesQuery = query(
    collection(db, "notes"),
    where("userId", "==", uid)
  );

  unsubscribeNotes = onSnapshot(
    notesQuery,
    (snapshot) => {

      notesContainer.innerHTML = "";

      const notes = [];

      snapshot.forEach((document) => {
        notes.push({
          id: document.id,
          ...document.data()
        });
      });

      // SORT NEWEST FIRST
      notes.sort((a, b) => {
        const timeA = a.createdAt?.toMillis() || 0;
        const timeB = b.createdAt?.toMillis() || 0;
        return timeB - timeA;
      });

      notes.forEach((note) => {

        const card = document.createElement("div");
        card.className = "note";

        const heading = document.createElement("h3");
        heading.textContent = note.title || "Bila kichwa";

        const paragraph = document.createElement("p");
        paragraph.textContent = note.content || "";

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Futa";

        deleteBtn.addEventListener("click", async () => {

          if (confirm("Una uhakika unataka kufuta note?")) {

            try {
              await deleteDoc(
                doc(db, "notes", note.id)
              );
            } catch (error) {
              alert("Imeshindikana kufuta: " + error.message);
            }

          }

        });

        card.appendChild(heading);
        card.appendChild(paragraph);
        card.appendChild(deleteBtn);

        notesContainer.appendChild(card);

      });

    },
    (error) => {
      alert("Tatizo la kusoma notes: " + error.message);
    }
  );

}
