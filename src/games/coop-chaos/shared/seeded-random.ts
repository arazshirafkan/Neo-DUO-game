/**
 * Deterministic randomness for local co-op and chaos games.
 * A seed is stored with the session so bug reports and tests can replay a round.
 */
export type RandomSource = () => number;

export function createSeededRandom(seed: number): RandomSource {
  if (!Number.isSafeInteger(seed)) throw new TypeError("Seed must be a safe integer.");
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export interface WeightedOption<Value> {
  readonly value: Value;
  readonly weight: number;
}

export function pickWeighted<Value>(
  options: readonly WeightedOption<Value>[],
  random: RandomSource,
): Value {
  if (options.length === 0) throw new RangeError("At least one weighted option is required.");
  let total = 0;
  for (const option of options) {
    if (!Number.isFinite(option.weight) || option.weight < 0) {
      throw new RangeError("Weights must be finite non-negative numbers.");
    }
    total += option.weight;
  }
  if (!Number.isFinite(total) || total <= 0) {
    throw new RangeError("At least one option must have a positive weight.");
  }
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError("Random source must return a value in [0, 1).");
  }
  let threshold = sample * total;
  for (const option of options) {
    threshold -= option.weight;
    if (threshold < 0) return option.value;
  }
  // Floating point rounding can leave a tiny positive remainder.
  return options[options.length - 1]!.value;
}

export function seededShuffle<Value>(
  values: readonly Value[],
  random: RandomSource,
): Value[] {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const sample = random();
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
      throw new RangeError("Random source must return a value in [0, 1).");
    }
    const target = Math.floor(sample * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target]!, shuffled[index]!];
  }
  return shuffled;
}
