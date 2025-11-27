import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import connectDB from "./config/database.js";
import config from "./config/index.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

// Routes
import authRoutes from "./routes/auth.js";
import storyRoutes from "./routes/stories.js";
import letterRoutes from "./routes/letters.js";
import userRoutes from "./routes/users.js";
import adminRoutes from "./routes/admin.js";
import notificationRoutes from "./routes/notifications.js";

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(helmet()); // 보안 헤더 설정
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logging
if (config.nodeEnv === "development") {
  app.use(morgan("dev"));
} else {
  app.use(morgan("combined"));
}

// Health check
app.get("/health", (_req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Letter API is running",
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/letters", letterRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);

// 404 Handler
app.use(notFound);

// Error Handler
app.use(errorHandler);

// Start Server
const PORT = config.port;
const server = app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════╗
║                                               ║
║   💌 Letter Backend Server                   ║
║                                               ║
║   Environment: ${config.nodeEnv.padEnd(31)}║
║   Port: ${PORT.toString().padEnd(37)}║
║   Time: ${new Date().toLocaleString("ko-KR").padEnd(37)}║
║                                               ║
╚═══════════════════════════════════════════════╝
  `);
});

// Graceful Shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(() => {
    console.log("HTTP server closed");
  });
});

export default app;
