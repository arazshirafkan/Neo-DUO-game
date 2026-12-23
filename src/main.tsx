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

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
    }).catch((error: unknown) => {
      console.error("ARAZ DUO offline support could not be registered.", error);
    });
  }, { once: true });
}
