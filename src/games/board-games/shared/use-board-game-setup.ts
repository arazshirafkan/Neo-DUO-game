import { useMemo, useState } from "react";
import type { Player } from "../../../platform/games/game-types";
import { useAppSettings } from "../../../app/providers/use-app-settings";

export function useBoardGameSetup(playerOneLabel: string, playerTwoLabel: string) {
  const { settings } = useAppSettings();
  const [customNames, setCustomNames] = useState<[string | null, string | null]>([null, null]);
  const nameOne = customNames[0] ?? playerOneLabel;
  const nameTwo = customNames[1] ?? playerTwoLabel;
  const names: [string, string] = [nameOne, nameTwo];
  const players = useMemo<readonly Player[]>(() => [
    { id: "player-one", name: nameOne.trim() || playerOneLabel },
    { id: "player-two", name: nameTwo.trim() || playerTwoLabel },
  ], [nameOne, nameTwo, playerOneLabel, playerTwoLabel]);
  const updateName = (index: 0 | 1, value: string) => {
    setCustomNames((current) => {
      const next: [string | null, string | null] = [...current];
      next[index] = value;
      return next;
    });
  };
  return { settings, players, names, updateName };
}
