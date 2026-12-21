require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Note = mongoose.model("Note", {
  title: String,
  tradition: String,
  body: String,
  image: String,
});

const app = express();
app.use(cors(), express.json());

const isAdmin = (req, res, next) => {
  if (req.headers["x-admin-password"] === process.env.ADMIN_PASSWORD) return next();
  res.status(401).json({ error: "Wrong password" });
};

app.post("/api/login", isAdmin, (req, res) => res.json({ ok: true }));

app.get("/api/notes", async (req, res) => {
  res.json(await Note.find());
});

app.post("/api/notes", isAdmin, async (req, res) => {
  res.status(201).json(await Note.create(req.body));
});

app.put("/api/notes/:id", isAdmin, async (req, res) => {
  res.json(await Note.findByIdAndUpdate(req.params.id, req.body, { new: true }));
});
app.delete("/api/notes/:id", isAdmin, async (req, res) => {
  await Note.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log("API running")))
  .catch((err) => console.log("DB error:", err.message));