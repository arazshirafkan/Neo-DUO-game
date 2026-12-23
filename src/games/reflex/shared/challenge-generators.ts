export interface TimedChallengeOption {
  readonly id: string;
  readonly label: string;
  readonly color?: string;
}

export interface TimedChallenge {
  readonly prompt: string;
  readonly options: readonly TimedChallengeOption[];
  readonly answerId: string;
}

export type RandomSource = () => number;

const PATTERN_SYMBOLS = [
  { id: "circle", label: "●", color: "#d7ff63" },
  { id: "triangle", label: "▲", color: "#81d8f5" },
  { id: "square", label: "■", color: "#ff83b1" },
  { id: "diamond", label: "◆", color: "#a397ff" },
] as const;

function randomIndex(length: number, random: RandomSource): number {
  const value = random();
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError("Random source must return a finite number in [0, 1).");
  }
  return Math.floor(value * length);
}

function shuffle<Value>(values: readonly Value[], random: RandomSource): Value[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1, random);
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

export function createMathChallenge(random: RandomSource = Math.random): TimedChallenge {
  const operator = ["+", "−", "×"][randomIndex(3, random)]!;
  const first = randomIndex(operator === "×" ? 9 : 12, random) + 1;
  const secondRaw = randomIndex(operator === "×" ? 9 : 12, random) + 1;
  const second = operator === "−" ? Math.min(first, secondRaw) : secondRaw;
  const answer = operator === "+" ? first + second : operator === "−" ? first - second : first * second;
  const distractors = shuffle(
    [1, -1, 2, -2, 3, -3, 4, -4]
      .map((offset) => answer + offset)
      .filter((value) => value >= 0 && value !== answer),
    random,
  ).slice(0, 3);
  const options = shuffle([answer, ...distractors], random).map((value) => ({
    id: String(value),
    label: String(value),
  }));
  return {
    prompt: `${first} ${operator} ${second} = ?`,
    options,
    answerId: String(answer),
  };
}

export function createPatternChallenge(random: RandomSource = Math.random): TimedChallenge {
  const [first, second, third, fourth] = shuffle(PATTERN_SYMBOLS, random) as [
    (typeof PATTERN_SYMBOLS)[number],
    (typeof PATTERN_SYMBOLS)[number],
    (typeof PATTERN_SYMBOLS)[number],
    (typeof PATTERN_SYMBOLS)[number],
  ];
  const patterns = [
    { sequence: [first, second, first, second, first], answer: second },
    { sequence: [first, first, second, second, first], answer: first },
    { sequence: [first, second, third, first, second], answer: third },
    { sequence: [first, second, second, first, second], answer: second },
  ];
  const selected = patterns[randomIndex(patterns.length, random)]!;
  return {
    prompt: `${selected.sequence.map((symbol) => symbol.label).join(" ")}  ?`,
    options: shuffle([first, second, third, fourth], random).map((symbol) => ({
      id: symbol.id,
      label: symbol.label,
      color: symbol.color,
    })),
    answerId: selected.answer.id,
  };
}
