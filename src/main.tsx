import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/app";
import { AppSettingsProvider } from "./app/providers/app-settings-provider";
import "./app/styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppSettingsProvider><App /></AppSettingsProvider>
  </React.StrictMode>,
);
