import { useContext } from "react";
import { AppSettingsContext } from "./settings-context";

export function useAppSettings() {
  const value = useContext(AppSettingsContext);
  if (!value) throw new Error("useAppSettings must be used within AppSettingsProvider.");
  return value;
}
