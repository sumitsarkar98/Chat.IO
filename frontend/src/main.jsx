import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "react-toastify/dist/ReactToastify.css";
import "./index.css";
import "./animation.css";

import App from "./App.jsx";
import Providers from "./contexts/Providers.jsx";
import { ToastContainer } from "react-toastify";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Providers>
      <App />
      <ToastContainer
        position="top-center"
        autoClose={2000}
        pauseOnHover
        closeOnClick
        draggable
      />
    </Providers>
  </StrictMode>
);
