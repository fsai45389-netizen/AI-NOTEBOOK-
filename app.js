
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
  orderBy,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// FIREBASE CONFIGURATION
// Badilisha taarifa hizi kwa zako kutoka Firebase Console.


// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCUm7ruK__v_WO2gCBQqFOtPLJkbhBzbIg",
  authDomain: "ai-notebook-11101.firebaseapp.com",
  projectId: "ai-notebook-11101",
  storageBucket: "ai-notebook-11101.firebasestorage.app",
  messagingSenderId: "309131298008",
  appId: "1:309131298008:web:115fb8ede74c18c98683ad",
  measurementId: "G-WGLHX6JPH5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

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
  await signOut(auth);
});

// CHECK USER
onAuthStateChanged(auth, (user) => {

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

  if (!user) return;

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title && !content) {
    alert("Andika note kwanza!");
    return;
  }

  saveBtn.disabled = true;

  try {
    await addDoc(
      collection(db, "users", user.uid, "notes"),
      {
        title: title,
        content: content,
        createdAt: serverTimestamp()
      }
    );

    titleInput.value = "";
    contentInput.value = "";

    alert("Note imehifadhiwa kwenye Cloud!");

  } catch (error) {
    alert("Hitilafu: " + error.message);
  }

  saveBtn.disabled = false;

});

// LOAD NOTES
function loadNotes(uid) {

  const notesQuery = query(
    collection(db, "users", uid, "notes"),
    orderBy("createdAt", "desc")
  );

  onSnapshot(notesQuery, (snapshot) => {

    notesContainer.innerHTML = "";

    snapshot.forEach((document) => {

      const note = document.data();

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

          await deleteDoc(
            doc(db, "users", uid, "notes", document.id)
          );

        }

      });

      card.appendChild(heading);
      card.appendChild(paragraph);
      card.appendChild(deleteBtn);

      notesContainer.appendChild(card);

    });

  });

}
