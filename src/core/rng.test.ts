import { describe, expect, it } from 'vitest';
import { createRng, hashString, pick } from './rng';

describe('createRng', () => {
  it('同种子产生完全相同的序列', () => {
    const a = createRng(2027);
    const b = createRng(2027);
    expect(Array.from({ length: 20 }, () => a())).toEqual(Array.from({ length: 20 }, () => b()));
  });

  it('不同种子序列不同', () => {
    expect(createRng(1)()).not.toBe(createRng(2)());
  });

  it('输出始终落在 [0, 1)', () => {
    const r = createRng(99);
    for (let i = 0; i < 500; i += 1) {
      const n = r();
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(1);
    }
  });

  it('0 也能正常工作（内部回退为 1）', () => {
    expect(Number.isFinite(createRng(0)())).toBe(true);
  });
});

describe('hashString / pick', () => {
  it('hash 稳定且为无符号整数', () => {
    expect(hashString('glyph')).toBe(hashString('glyph'));
    expect(hashString('glyph')).toBeGreaterThanOrEqual(0);
  });

  it('pick 只返回列表内元素', () => {
    const r = createRng(7);
    for (let i = 0; i < 50; i += 1) expect(['a', 'b', 'c']).toContain(pick(r, ['a', 'b', 'c']));
  });
});
