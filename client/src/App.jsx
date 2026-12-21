import { useEffect, useState } from "react";

const API = "https://ancient-knowledge.onrender.com/api";
const empty = { title: "", tradition: "", body: "", image: "" }; const CLOUD = "vqqpspgw";
const PRESET = "zfhgnjah";

export default function App() {
  const [notes, setNotes] = useState([]);
  const [f, setF] = useState(empty);
  const [pw, setPw] = useState("");
  const [admin, setAdmin] = useState(false);
  const [msg, setMsg] = useState("");const showAdmin = window.location.hash === "#admin";
  const [editId, setEditId] = useState(null);

  const load = () =>
    fetch(`${API}/notes`).then((r) => r.json()).then(setNotes);

  useEffect(() => { load(); }, []);

  const headers = {
    "Content-Type": "application/json",
    "x-admin-password": pw,
  };

  const login = async () => {
    const r = await fetch(`${API}/login`, { method: "POST", headers });
    if (r.ok) { setAdmin(true); setMsg(""); }
    else setMsg("Wrong password");
  };
const upload = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", PRESET);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD}/image/upload`, { method: "POST", body: data });
  const j = await r.json();
  if (j.secure_url) setF({ ...f, image: j.secure_url });
  else setMsg("Upload failed");
};
  const change = (e) => setF({ ...f, [e.target.name]: e.target.value });
const add = async () => {
  if (!f.title || !f.body) return;
  const url = editId ? `${API}/notes/${editId}` : `${API}/notes`;
  await fetch(url, { method: editId ? "PUT" : "POST", headers, body: JSON.stringify(f) });
  setF(empty);
  setEditId(null);
  load();
};

const edit = (n) => {
  setF({ title: n.title, tradition: n.tradition, body: n.body, image: n.image });
  setEditId(n._id);
  window.scrollTo(0, 0);
};

  const remove = async (id) => {
    await fetch(`${API}/notes/${id}`, { method: "DELETE", headers });
    load();
  };

  const box = { display: "block", width: "100%", margin: "6px 0", padding: 8 };

  return (
    <main style={{ maxWidth: 700, margin: "0 auto", padding: 20 }}>
      <h1>Ancient Knowledge</h1>

{!admin && !showAdmin ? null : !admin ? (        
<details>
          <summary>Admin login</summary>
          <input style={box} type="password" placeholder="Admin password"
            value={pw} onChange={(e) => setPw(e.target.value)} />
          <button onClick={login}>Log in</button>
          {msg && <p>{msg}</p>}
        </details>
      ) : (
        <section>
          <h3>Add a note</h3>
          <input style={box} name="title" placeholder="Title" value={f.title} onChange={change} />
          <input style={box} name="tradition" placeholder="Tradition" value={f.tradition} onChange={change} />
          <textarea style={box} name="body" rows="4" placeholder="Information" value={f.body} onChange={change} />
          <input type="file" accept="image/*" onChange={upload} />
          <button onClick={add}>{editId ? "Save changes" : "Add note"}</button>{" "}
          <button onClick={() => { setAdmin(false); setPw(""); }}>Log out</button>
        </section>
      )}

      <hr style={{ margin: "30px 0" }} />

      {notes.length === 0 && <p>No notes yet.</p>}
      {notes.map((n) => (
        <article key={n._id} style={{ marginBottom: 30 }}>
          <h2>{n.title}</h2>
          <small>{n.tradition}</small>
          {n.image && (
           <img src={n.image.startsWith("http") ? n.image : `/images/${n.image}`} alt={n.title}
              style={{ maxWidth: "100%", display: "block", margin: "10px 0" }} />
          )}
          <p>{n.body}</p>
          {admin && (
  <>
    <button onClick={() => edit(n)}>Edit</button>{" "}
    <button onClick={() => remove(n._id)}>Delete</button>
  </>
)}
        </article>
      ))}
    </main>
  );
}