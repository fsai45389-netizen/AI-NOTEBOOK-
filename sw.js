import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged, sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, addDoc, onSnapshot, query, where, deleteDoc, doc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCUm7ruK__v_WO2gCBQqFOtPLJkbhBzbIg",
  authDomain: "ai-notebook-11101.firebaseapp.com",
  projectId: "ai-notebook-11101",
  storageBucket: "ai-notebook-11101.firebasestorage.app",
  messagingSenderId: "309131298008",
  appId: "1:309131298008:web:115fb8ede74c18c98683ad",
  measurementId: "G-WGLHX6JPH5"
};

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
const forgotBtn = document.getElementById("forgot");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const notesContainer = document.getElementById("notes");
let unsubscribeNotes = null;

function showError(e){
  if(e.code==="auth/email-already-in-use") message.textContent="Hii email tayari ina akaunti. Bonyeza Ingia au Umesahau Password.";
  else if(e.code==="auth/invalid-credential") message.textContent="Akaunti ipo, lakini password sio sahihi. Bonyeza Umesahau Password.";
  else if(e.code==="auth/weak-password") message.textContent="Password lazima iwe herufi 6 au zaidi.";
  else if(e.code==="auth/invalid-email") message.textContent="Email sio sahihi.";
  else message.textContent=e.message;
}

registerBtn.addEventListener("click", async () => {
  message.textContent="Inatengeneza akaunti...";
  try {
    await createUserWithEmailAndPassword(auth, email.value.trim(), password.value);
    message.style.color="green"; message.textContent="Akaunti imetengenezwa! Karibu.";
  } catch (error) { message.style.color="red"; showError(error); }
});

loginBtn.addEventListener("click", async () => {
  message.textContent="Inaingia...";
  try {
    await signInWithEmailAndPassword(auth, email.value.trim(), password.value);
    message.textContent="Umeingia!";
  } catch (error) { message.style.color="red"; showError(error); }
});

forgotBtn.addEventListener("click", async () => {
  if(!email.value) return alert("Andika email yako kwanza");
  try { await sendPasswordResetEmail(auth, email.value.trim()); alert("Nimetuma link ya kubadilisha password kwenye email yako. Fungua Gmail."); }
  catch(e){ alert(e.message); }
});

logoutBtn.addEventListener("click", async () => { await signOut(auth); });

onAuthStateChanged(auth, (user) => {
  if (unsubscribeNotes) { unsubscribeNotes(); unsubscribeNotes = null; }
  if (user) {
    authSection.hidden = true; notebookSection.hidden = false; logoutBtn.hidden = false;
    loadNotes(user.uid);
  } else {
    authSection.hidden = false; notebookSection.hidden = true; logoutBtn.hidden = true;
    notesContainer.innerHTML = "";
  }
});

saveBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) return alert("Tafadhali ingia kwanza!");
  const title = titleInput.value.trim(); const content = contentInput.value.trim();
  if (!title && !content) return alert("Andika note kwanza!");
  saveBtn.disabled = true;
  try {
    await setDoc(doc(db, "users", user.uid), { uid: user.uid, email: user.email, updatedAt: serverTimestamp() }, { merge: true });
    await addDoc(collection(db, "notes"), { userId: user.uid, title, content, createdAt: serverTimestamp() });
    titleInput.value=""; contentInput.value=""; alert("Hongera! Note imehifadhiwa.");
  } catch (error) { alert("Hitilafu: " + error.message); } finally { saveBtn.disabled = false; }
});

function loadNotes(uid) {
  const notesQuery = query(collection(db, "notes"), where("userId", "==", uid));
  unsubscribeNotes = onSnapshot(notesQuery, (snapshot) => {
    notesContainer.innerHTML = "";
    const notes = [];
    snapshot.forEach((document) => { notes.push({ id: document.id, ...document.data() }); });
    notes.sort((a,b)=>{ const ta=a.createdAt?.toMillis()||0; const tb=b.createdAt?.toMillis()||0; return tb-ta; });
    notes.forEach((note) => {
      const card=document.createElement("div"); card.className="note";
      const heading=document.createElement("h3"); heading.textContent=note.title||"Bila kichwa";
      const paragraph=document.createElement("p"); paragraph.textContent=note.content||"";
      const deleteBtn=document.createElement("button"); deleteBtn.textContent="Futa";
      deleteBtn.addEventListener("click", async () => { if(confirm("Una uhakika unataka kufuta note?")){ try{ await deleteDoc(doc(db,"notes",note.id)); }catch(e){ alert(e.message); } } });
      card.appendChild(heading); card.appendChild(paragraph); card.appendChild(deleteBtn);
      notesContainer.appendChild(card);
    });
  }, (error) => { alert("Tatizo la kusoma notes: " + error.message); });
}
