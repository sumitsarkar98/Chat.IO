import React, { useEffect, useRef, useState } from "react";
import useUser from "../contexts/user/useUser.js";
import useConversation from "../contexts/conversation/useConversation.js";
import axios from "axios";
import socket from "../socket.js";

import { CiMenuKebab } from "react-icons/ci";
import { LuSendHorizontal } from "react-icons/lu";

const ChatWindow = () => {
  const { user } = useUser();
  const { selectedConvo, messages, setMessages, setConvoList } =
    useConversation();

  const selectedConvRef = useRef(null);

  const [newMessage, setNewMessage] = useState("");

  // ================= JOIN / LEAVE CHAT =================
  useEffect(() => {
    if (!selectedConvo?._id) return;

    // leave previous chat
    if (selectedConvRef.current) {
      socket.emit("leave_chat", selectedConvRef.current);
    }

    // join new chat
    selectedConvRef.current = selectedConvo._id;
    socket.emit("join_chat", selectedConvo._id);

    return () => {
      socket.emit("leave_chat", selectedConvo._id);
    };
  }, [selectedConvo?._id]);

  // ================= RECEIVE MESSAGE =================
  useEffect(() => {
    if (!user?._id) return;

    const handleReceiveMessage = (msg) => {
      if (msg.sender._id === user._id) return;
      if (msg.chatId !== selectedConvRef.current) return;

      setMessages((prev) => [...prev, msg]);
    };

    socket.on("receive_message", handleReceiveMessage);
    return () => socket.off("receive_message", handleReceiveMessage);
  }, [user?._id]);

  // ================= FETCH MESSAGES =================
  useEffect(() => {
    if (!selectedConvo?._id) return;

    const fetchMessages = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/chatapp/v1/message/${selectedConvo._id}`,
          { withCredentials: true }
        );

        // replace messages
        setMessages(res.data.data);
      } catch (error) {
        console.error(
          "Can't fetch messages",
          error.response?.data || error.message
        );
      }
    };

    fetchMessages();
  }, [selectedConvo?._id]);

  // ================= SEND MESSAGE =================
  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConvo?._id) return;

    try {
      const res = await axios.post(
        "http://localhost:5000/chatapp/v1/message",
        {
          chatId: selectedConvo._id,
          content: newMessage,
        },
        { withCredentials: true }
      );

      const msg = res.data.data;

      //  backend expects participants array
      socket.emit("send_message", {
        ...msg,
        participants: selectedConvo.participants.map((p) => p._id),
      });

      // optimistic UI
      setMessages((prev) => [...prev, msg]);

      // update convo preview immutably
      setConvoList?.((prev) => {
        const updated = prev.find((c) => c._id === selectedConvo._id);
        if (!updated) return prev;

        return [
          { ...updated, lastMessage: msg, lastMessageAt: msg.createdAt },
          ...prev.filter((c) => c._id !== selectedConvo._id),
        ];
      });

      setNewMessage("");
    } catch (error) {
      console.error(error.response?.data || error.message);
    }
  };

  if (!selectedConvo) {
    return (
      <div className="w-100 vh-100 d-flex justify-content-center align-items-center">
        <p className="fs-1">Select a conversation to start chatting</p>
      </div>
    );
  }

  // ================= CHAT NAME / AVATAR =================
  const chatName = selectedConvo.isGroup
    ? selectedConvo.conversationName
    : selectedConvo.participants.find((p) => p._id !== user._id)?.fullname;

  const chatAvatar = selectedConvo.isGroup
    ? selectedConvo.avatar || "GR"
    : selectedConvo.participants.find((p) => p._id !== user._id)?.avatar ||
      "NA";

  return (
    <div className="chat-window">
      {/* ===== Header ===== */}
      <section className="chat-header">
        <div className="chat-user">
          <span className="avatar">{chatAvatar}</span>
          <h5>{chatName}</h5>
        </div>
        <CiMenuKebab size={22} />
      </section>

      {/* ===== Messages ===== */}
      <section className="chat-area">
        {messages.map((msg) => (
          <div
            key={msg._id}
            className={`message-container ${
              msg.sender._id === user._id ? "me" : "other"
            }`}
          >
            <span className="sender">{msg.sender.username}</span>
            <p>{msg.content}</p>
            <span className="time">
              {new Date(msg.createdAt).toLocaleTimeString()}
            </span>
          </div>
        ))}
      </section>

      {/* ===== Input ===== */}
      <section className="chat-input">
        <input
          type="text"
          value={newMessage}
          placeholder="Type a message..."
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
        />
        <button onClick={handleSendMessage}>
          <LuSendHorizontal />
        </button>
      </section>
    </div>
  );
};

export default ChatWindow;
