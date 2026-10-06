import "dotenv/config";
import http from "node:http";
import path from "node:path";
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { Server } from "socket.io";
import { ZodError } from "zod";

import { HttpError, setIo } from "./lib.js";
import authRouter from "./routes/auth.js";
import peopleRouter from "./routes/people.js";
import connectionsRouter from "./routes/connections.js";
import chatRouter, { registerSockets } from "./routes/chat.js";
import teamsRouter from "./routes/teams.js";
import communityRouter from "./routes/community.js";
import resourcesRouter from "./routes/resources.js";
import adminRouter from "./routes/admin.js";
import uploadsRouter from "./routes/uploads.js";
import showcaseRouter from "./routes/showcase.js";
import clubsRouter from "./routes/clubs.js";
import eventsRouter from "./routes/events.js";

const app = express();
const server = http.createServer(app);

const PORT = Number(process.env.PORT || 4000);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

const io = new Server(server, {
  cors: {
    origin: CLIENT_ORIGIN,
    credentials: true,
  },
});
setIo(io);
registerSockets(io);

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "5mb" }));

// Static files for uploads (notes, cheat sheets, posters, media)
const uploadsPath = path.resolve("uploads");
app.use("/uploads", express.static(uploadsPath));

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api", authRouter);
app.use("/api", peopleRouter);
app.use("/api", connectionsRouter);
app.use("/api", chatRouter);
app.use("/api", teamsRouter);
app.use("/api", communityRouter);
app.use("/api", resourcesRouter);
app.use("/api", adminRouter);
app.use("/api", uploadsRouter);
app.use("/api", showcaseRouter);
app.use("/api", clubsRouter);
app.use("/api", eventsRouter);

// Centralized error handler
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation error: " + err.errors.map((e) => `${e.path.join(".")}: ${e.message}`).join(", "),
      details: err.errors,
    });
  }
  console.error("Unhandled error:", err);
  res.status(500).json({ error: (err as Error)?.message || "Internal server error" });
});

server.listen(PORT, () => {
  console.log(`PESUnify backend running on http://localhost:${PORT}`);
});
