import type { MessageKey } from "../../platform/localization/messages";
import type { SessionPersistenceStatus } from "../../platform/session/use-persistent-session-snapshot";

export function PersistenceNotice({
  status,
  hasActiveSave,
  error,
  t,
}: {
  readonly status: SessionPersistenceStatus;
  readonly hasActiveSave: boolean;
  readonly error: boolean;
  readonly t: (key: MessageKey) => string;
}) {
  const key: MessageKey | null = error || status === "unavailable"
    ? "saveUnavailable"
    : status === "loading"
      ? "checkingSavedGame"
      : status === "recovered"
        ? "saveRecovered"
        : status === "restored" && hasActiveSave
          ? "gameRestored"
          : null;
  if (!key) return null;
  const warning = key === "saveUnavailable" || key === "saveRecovered";
  return (
    <p className={`persistence-notice${warning ? " persistence-notice--warning" : ""}`} role="status">
      {t(key)}
    </p>
  );
}
