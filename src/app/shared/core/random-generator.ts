/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

export type RandomState = [number, number, number, number];

/**
 * Random number generator with state get and set (unlike the js built-in).
 * Not cryptographically secure.
 */
export class RandomGenerator {
  /** Constructs a new RNG with given state: four 32-bit non-negative numbers. */
  constructor(
    private a: number,
    private b: number,
    private c: number,
    private d: number,
  ) {
    // Convert to 32-bit int.
    this.a |= 0;
    this.b |= 0;
    this.c |= 0;
    this.d |= 0;
  }

  /**
   * Returns the current RNG state as a tuple.
   *
   * Can be used to construct a new RNG via interpolation:
   * `new RandomGenerator(...existingGenerator.state);`
   */
  public get state(): RandomState {
    return [this.a, this.b, this.c, this.d];
  }

  /** Mutates the RNG's state to the given one. */
  public set state(value: RandomState) {
    [this.a, this.b, this.c, this.d] = value;
  }

  /** Returns the next 32-bit random in the RNG stream. */
  public get next32bits(): number {
    const t = (((this.a + this.b) | 0) + this.d) | 0;
    this.d = (this.d + 1) | 0;
    this.a = this.b ^ (this.b >>> 9);
    this.b = (this.c + (this.c << 3)) | 0;
    this.c = (this.c << 21) | (this.c >>> 11);
    this.c = (this.c + t) | 0;
    return t >>> 0;
  }

  /** Returns the next float in [0..1) from the RNG stream. */
  public get next(): number {
    return this.next32bits / 4294967296.0;
  }
}
