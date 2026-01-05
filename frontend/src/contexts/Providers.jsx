import UserProvider from "./user/UserProvider.jsx";
import ConversationProvider from "./conversation/ConversationProvider.jsx";

import React from "react";

const Providers = ({ children }) => {
  return (
    <UserProvider>
      <ConversationProvider>{children}</ConversationProvider>
    </UserProvider>
  );
};

export default Providers;
