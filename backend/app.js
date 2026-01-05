import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/users.routes.js";
import userAuthRoutes from "./routes/userAuth.routes.js";
import conversationRoutes from "./routes/conversation.routes.js";
import messageRoutes from "./routes/message.routes.js";

import dotenv from "dotenv";
dotenv.config();

const app = express();
// setup cors
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);
app.use(express.json());

// parse cookies for routes that rely on cookies (auth)
app.use(cookieParser());

app.get("/", (rq, res) => {
  res.send("API is running...");
});

// base routes
app.use("/chatapp/v1/auth", userAuthRoutes);
app.use("/chatapp/v1/user", userRoutes);
app.use("/chatapp/v1/chats", conversationRoutes);
app.use("/chatapp/v1/message", messageRoutes);

export default app;
