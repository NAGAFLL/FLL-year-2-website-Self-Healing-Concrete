// Firebase config — replace with your actual values
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const contactDB = firebase.database().ref("reviews");

// Generate a unique user ID for this session
const userId = localStorage.getItem("userId") || (() => {
  const id = "user_" + Math.random().toString(36).substr(2, 9);
  localStorage.setItem("userId", id);
  return id;
})();

// Handle form submission
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const nameInput = document.getElementById("name");
  const messageInput = document.getElementById("message");
  const messagesDiv = document.getElementById("messages");

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();

    if (!name || !message) return;

    const newMessageRef = contactDB.push();
    newMessageRef.set({
      name,
      message,
      userId,
      timestamp: new Date().toISOString()
    });

    form.reset();
  });

  // Display messages
  contactDB.on("value", (snapshot) => {
    messagesDiv.innerHTML = "";
    const data = snapshot.val();
    if (!data) return;

    Object.entries(data).forEach(([key, entry]) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${entry.name}</h3>
        <p class="meta">${entry.message}</p>
        <small style="color:gray;">Posted on ${new Date(entry.timestamp).toLocaleString()}</small>
      `;

      if (entry.userId === userId) {
        const delBtn = document.createElement("button");
        delBtn.textContent = "Delete";
        delBtn.className = "secondary";
        delBtn.style = "margin-top:10px;";
        delBtn.onclick = () => contactDB.child(key).remove();
        card.appendChild(delBtn);
      }

      messagesDiv.appendChild(card);
    });
  });
});
