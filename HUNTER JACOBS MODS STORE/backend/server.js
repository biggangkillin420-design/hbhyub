import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import aiRoutes from "./routes/aiRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";

const app = express();
const PORT = process.env.PORT || 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendPath = path.join(__dirname, "..", "frontend");
const htmlPages = new Set([
  "index.html",
  "about.html",
  "ai-studio.html",
  "contact.html",
  "pricing.html",
  "server-hosting.html",
  "studio.html"
]);

app.use(cors());
app.use(express.json());
app.use(express.static(frontendPath));

app.use("/api/ai", aiRoutes);
app.use("/api/contact", contactRoutes);
app.get("/health", (req, res) => {
  res.json({ ok: true, app: "hunter-jacobs-mods-store" });
});

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.get("/:page", (req, res, next) => {
  const requestedPage = req.params.page;

  if (!htmlPages.has(requestedPage)) {
    next();
    return;
  }

  res.sendFile(path.join(frontendPath, requestedPage));
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(frontendPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`HUNTER JACOBS MODS STORE running on http://localhost:${PORT}`);
});
