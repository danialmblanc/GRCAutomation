import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Start Automation Engine
  // AutomationEngine.start(); // Disabled for demo to avoid DB errors without initial seed

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Mock Dashboard Data API
  app.get("/api/dashboard/stats", (req, res) => {
    res.json({
      readiness: {
        iso27001: 65,
        soc2: 42
      },
      pendingTasks: [
        { id: "1", title: "Review Access Logs", dueDate: "2026-03-25", role: "Admin" },
        { id: "2", title: "Upload Code Review Evidence", dueDate: "2026-03-26", role: "Developer" },
        { id: "3", title: "Verify Backup Status", dueDate: "2026-03-24", role: "Compliance" }
      ],
      evidenceLog: [
        { id: "e1", control: "Backup Verification", status: "Pass", type: "Automated", date: "2026-03-24" },
        { id: "e2", control: "MFA Enforcement", status: "Pass", type: "Automated", date: "2026-03-24" },
        { id: "e3", control: "Access Review", status: "Fail", type: "Automated", date: "2026-03-23" },
        { id: "e4", control: "Policy Update", status: "Pass", type: "Manual", date: "2026-03-22" }
      ]
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
