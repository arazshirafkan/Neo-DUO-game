import { useMemo, useState } from "react";
import type { Player } from "../../../platform/games/game-types";
import { useAppSettings } from "../../../app/providers/use-app-settings";

export function useBoardGameSetup(playerOneLabel: string, playerTwoLabel: string) {
  const { settings } = useAppSettings();
  const [customNames, setCustomNames] = useState<[string | null, string | null]>([null, null]);
  const names: [string, string] = [
    customNames[0] ?? playerOneLabel,
    customNames[1] ?? playerTwoLabel,
  ];
  const players = useMemo<readonly Player[]>(() => [
    { id: "player-one", name: names[0].trim() || playerOneLabel },
    { id: "player-two", name: names[1].trim() || playerTwoLabel },
  ], [names[0], names[1], playerOneLabel, playerTwoLabel]);
  const updateName = (index: 0 | 1, value: string) => {
    setCustomNames((current) => {
      const next: [string | null, string | null] = [...current];
      next[index] = value;
      return next;
    });
  };
  return { settings, players, names, updateName };
}
