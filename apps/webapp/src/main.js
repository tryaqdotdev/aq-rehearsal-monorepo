const status = document.getElementById("status");
const list = document.getElementById("notes");

fetch("/api/notes")
  .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`api answered ${r.status}`))))
  .then(({ notes }) => {
    status.textContent = `notes from MySQL: ${notes.length}`;
    for (const n of notes) {
      const li = document.createElement("li");
      li.textContent = n.text;
      list.appendChild(li);
    }
  })
  .catch((e) => {
    status.textContent = `could not load notes: ${e.message}`;
  });
