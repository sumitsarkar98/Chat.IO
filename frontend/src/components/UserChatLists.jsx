import React, { useEffect } from "react";
import useUser from "../contexts/user/useUser.js";
import useConversation from "../contexts/conversation/useConversation.js";
import axios from "axios";
import socket from "../socket.js";

import SearchBox from "./SearchBox";
import { LuAlignStartVertical } from "react-icons/lu";

const UserChatLists = () => {
  const { user } = useUser();
  const { convoList = [], setConvoList, setSelectedConvo } = useConversation();

  // fetch user's conversations
  useEffect(() => {
    if (!user?._id) return;
    const fetchChats = async () => {
      try {
        const res = await axios.get("http://localhost:5000/chatapp/v1/chats/", {
          withCredentials: true,
        });
        setConvoList(res.data.data);
      } catch (error) {
        console.error(
          "Can't fetch user's conversations!",
          error.response?.data || error.message
        );
      }
    };

    fetchChats();
  }, [user?._id]);

  // handle chat update to move updated chat to top
  useEffect(() => {
    if (!user?._id) return;

    socket.emit("join", user._id);

    const handleChatUpdate = (message) => {
      setConvoList((prev) => {
        const updatedChat = prev.find((chat) => chat._id === message.chatId);

        if (!updatedChat) return prev;

        const updated = {
          ...updatedChat,
          lastMessage: message,
          lastMessageAt: message.createdAt,
        };

        return [updated, ...prev.filter((chat) => chat._id !== message.chatId)];
      });
    };

    socket.on("chat_updated", handleChatUpdate);

    return () => {
      socket.off("chat_updated", handleChatUpdate);
    };
  }, [user?._id, setConvoList]);

  if (!user) return <p>Loading...</p>;

  return (
    <div className="py-4 user-chat-lists">
      {/* Search box */}
      <div>
        <SearchBox />
      </div>

      {/* My Chats */}
      <div>
        <h2
          style={{ color: "var(--secondary-color)" }}
          className="d-flex align-items-center ms-3 mt-5 fs-3 smooth-slideIn"
        >
          <LuAlignStartVertical
            style={{ color: "var(--primary-color)" }}
            className="me-2"
          />
          My Chats
        </h2>

        <ul className="list-unstyled d-flex flex-column gap-3 py-4">
          {convoList.map((chat) => {
            const otherUser = chat.participants?.find(
              (p) => p._id !== user._id
            );

            const chatName = chat.isGroup
              ? chat.conversationName
              : otherUser?.fullname || "Unknown";

            const chatAvatar = chat.isGroup
              ? chat.avatar || "GR"
              : otherUser?.avatar || "NA";

            const lastMsgContent =
              chat.lastMessage?.content ?? "No messages yet";

            const lastMsgTime = chat.lastMessageAt
              ? new Date(chat.lastMessageAt).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "";

            return (
              <li
                key={chat._id}
                className="d-flex justify-content-between align-items-center"
                onClick={() => setSelectedConvo(chat)}
                style={{ cursor: "pointer" }}
              >
                <div className="d-flex align-items-center">
                  <span className="avatar fs-5">{chatAvatar}</span>
                  <div className="d-flex flex-column ms-2">
                    <h5
                      style={{ color: "var(--secondary-color)" }}
                      className="lh-1 m-0"
                    >
                      {chatName}
                    </h5>
                    <span className="last-msg text-muted lh-1">
                      {lastMsgContent || "No messages yet"}
                    </span>
                  </div>
                </div>

                <span className="time text-muted d-flex align-items-center">
                  {lastMsgTime}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default UserChatLists;
