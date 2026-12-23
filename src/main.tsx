import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./app/app";
import { AppSettingsProvider } from "./app/providers/app-settings-provider";
import { FavoritesProvider } from "./app/providers/favorites-provider";
import "./app/styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppSettingsProvider><FavoritesProvider><App /></FavoritesProvider></AppSettingsProvider>
  </React.StrictMode>,
);
