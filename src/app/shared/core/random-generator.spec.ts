/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { RandomGenerator, RandomState } from './random-generator';

describe('makeRandomGenerator', () => {
  it('should have reasonable distribution', () => {
    const binCount = 10;
    const bins = new Uint32Array(binCount);
    const generator = new RandomGenerator(42, 48509403, 3098410783, 5958759387);
    for (let i = 0; i < 1000; ++i) {
      const value = generator.next;
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      ++bins[Math.trunc(value * binCount)];
    }
    bins.forEach((value, index) => expect(value).withContext(`index: ${index}`).toBeGreaterThan(10));
  });

  it('should rewind stream based on state', () => {
    const state: RandomState = [42, 48509403, 98410783, 58759387] as const;
    const stateBuffer: RandomState = [0, 0, 0, 0];
    const generator = new RandomGenerator(...state);
    expect(generator.getState(stateBuffer)).toEqual(state);
    const firstRandom = generator.next32bits;
    expect(generator.getState(stateBuffer)).not.toEqual(state);
    generator.state = state;
    expect(generator.next32bits).toEqual(firstRandom);
  });
});
