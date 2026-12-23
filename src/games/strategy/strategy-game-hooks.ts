import { useMemo, useState } from "react";
import type { GameModule, Player } from "../../platform/games/game-types";
import { useAppSettings } from "../../app/providers/use-app-settings";
import { usePersistentGameSession } from "../../platform/session/use-persistent-game-session";
import { strategyCopy } from "./strategy-copy";

export function useStrategySetup() {
  const { settings } = useAppSettings();
  const copy = strategyCopy[settings.locale];
  const [names, setNames] = useState<[string, string]>(() => [copy.playerOne, copy.playerTwo]);
  const players = useMemo<readonly Player[]>(() => [
    { id: "player-one", name: names[0].trim() || copy.playerOne },
    { id: "player-two", name: names[1].trim() || copy.playerTwo },
  ], [names, copy.playerOne, copy.playerTwo]);
  const updateName = (index: 0 | 1, value: string) => {
    setNames((current) => {
      const next: [string, string] = [...current];
      next[index] = value;
      return next;
    });
  };
  return { settings, copy, names, updateName, players };
}

export function useStrategySession<State, Action>(
  module: GameModule<State, Action>,
  players: readonly Player[],
) {
  return usePersistentGameSession(module, players);
}
