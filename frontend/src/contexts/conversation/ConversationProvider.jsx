import React, { useEffect, useState } from "react";
import { ConversationContext } from "./conversationContext.js";
import socket from "../../socket.js";
import useUser from "../user/useUser.js";

const ConversationProvider = ({ children }) => {
  const { user } = useUser();

  const [convoList, setConvoList] = useState([]);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [messages, setMessages] = useState([]);

  /* ================= USER SOCKET SETUP ================= */
  useEffect(() => {
    if (!user?._id) return;

    // join personal room (IMPORTANT)
    socket.emit("setup", user._id);

    return () => {
      socket.off("chat_updated");
    };
  }, [user?._id]);

  /* ================= CHAT LIST UPDATES ================= */
  useEffect(() => {
    const handleChatUpdated = (msg) => {
      setConvoList((prev) =>
        prev.map((c) =>
          c._id === msg.chatId
            ? {
                ...c,
                lastMessage: msg,
                lastMessageAt: msg.createdAt,
              }
            : c
        )
      );
    };

    socket.on("chat_updated", handleChatUpdated);

    return () => socket.off("chat_updated", handleChatUpdated);
  }, []);

  return (
    <ConversationContext.Provider
      value={{
        convoList,
        setConvoList,
        selectedConvo,
        setSelectedConvo,
        messages,
        setMessages,
      }}
    >
      {children}
    </ConversationContext.Provider>
  );
};

export default ConversationProvider;
