import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { UserProvider } from "./contexts/UserContext";
import { RunTrackingProvider } from "./contexts/RunTrackingContext";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <UserProvider>
      <RunTrackingProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </RunTrackingProvider>
    </UserProvider>
  </React.StrictMode>
);