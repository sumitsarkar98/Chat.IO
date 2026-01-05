import dotenv from "dotenv";
import http from "http";
import app from "./app.js";
import connectDB from "./connections/db.connections.js";
import { Server } from "socket.io";

dotenv.config();

const PORT = process.env.PORT || 4060;

// Create HTTP server
const server = http.createServer(app);

// Attach socket.io
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  },
});

io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  /* ================= USER SETUP ================= */
  socket.on("setup", (userId) => {
    socket.join(userId); // personal room
    console.log("User room joined:", userId);
    socket.emit("connected");
  });

  /* ================= JOIN CHAT ================= */
  socket.on("join_chat", (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat: ${chatId}`);
  });

  /* ================= SEND MESSAGE ================= */
  socket.on("send_message", async (message) => {
    if (!message?.chatId) return;

    // emit to active chat (open chat window)
    socket.to(message.chatId).emit("receive_message", message);

    // fetch chat participants securely
    const chat = await Chat.findById(message.chatId).select("participants");

    if (!chat) return;

    // notify all participants (chat list updates)
    chat.participants.forEach((userId) => {
      socket.to(userId.toString()).emit("chat_updated", message);
    });
  });

  /* ================= LEAVE CHAT ================= */
  socket.on("leave_chat", (chatId) => {
    socket.leave(chatId);
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

export { io };

connectDB()
  .then(() => {
    console.log("Database connected successfully");
    server.listen(PORT, () => console.log(`Server running on port: ${PORT}`));
  })
  .catch((err) => {
    console.log("Database connection failed:", err);
  });
