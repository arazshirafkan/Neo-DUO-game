export interface AuthoredStatement {
  readonly id: string;
  readonly text: string;
  readonly isLie: boolean;
}
export interface ShuffledStatement {
  readonly id: string;
  readonly text: string;
  readonly position: number;
}
export interface PreparedLieRound {
  readonly statements: readonly ShuffledStatement[];
  readonly liePosition: number;
}

export function validateLieStatements(values: readonly string[], lieIndex: number): boolean {
  return values.length === 3 &&
    values.every((value) => typeof value === "string" && value.trim().length > 0 && value.trim().length <= 160) &&
    new Set(values.map((value) => value.trim().toLocaleLowerCase())).size === 3 &&
    Number.isInteger(lieIndex) && lieIndex >= 0 && lieIndex < 3;
}

export function prepareLieRound(
  values: readonly string[],
  lieIndex: number,
  random: () => number = Math.random,
): PreparedLieRound | null {
  if (!validateLieStatements(values, lieIndex)) return null;
  const items = values.map((text, index) => ({ id: `statement-${index + 1}`, text: text.trim(), isLie: index === lieIndex }));
  for (let index = items.length - 1; index > 0; index -= 1) {
    const raw = random();
    const safe = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), 0.999999999) : 0;
    const target = Math.floor(safe * (index + 1));
    [items[index], items[target]] = [items[target]!, items[index]!];
  }
  const statements = items.map((item, index) => ({ id: item.id, text: item.text, position: index }));
  const liePosition = items.findIndex((item) => item.isLie);
  return { statements, liePosition };
}

export function scoreLieGuess(selectedPosition: number, liePosition: number): boolean {
  return Number.isInteger(selectedPosition) && selectedPosition >= 0 && selectedPosition < 3 && selectedPosition === liePosition;
}
