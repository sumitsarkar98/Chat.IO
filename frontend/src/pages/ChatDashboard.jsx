import React from "react";
import useUser from "../contexts/user/useUser.js";

import Login from "../pages/Login.jsx";

import UserProfile from "../components/UserProfile.jsx";
import ChatWindow from "../components/ChatWindow.jsx";
import UserChatLists from "../components/UserChatLists.jsx";

const ChatDashboard = () => {
  const { user } = useUser();

  if (!user) return <Login />;

  return (
    <div className="container-fluid">
      <div className="row vh-100 p-2">
        {/* user profile */}
        <div className="col-2">
          <UserProfile />
        </div>
        {/* chat window */}
        <div className="col-7 border-end border-start">
          <ChatWindow />
        </div>
        {/* chat list */}
        <div className="col-3">
          <UserChatLists />
        </div>
      </div>
    </div>
  );
};

export default ChatDashboard;
