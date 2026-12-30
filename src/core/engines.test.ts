import { describe, expect, it } from 'vitest';
import type { RunContext } from '../types';
import { ALL_SYMBOLS, SYMBOL_GROUPS } from './pools';
import { createRng } from './rng';
import { stripMarks } from './unicode';
import { defaultParams } from './engines/types';
import { zalgo } from './engines/zalgo';
import { mars } from './engines/mars';
import { redact } from './engines/redact';
import { glitch } from './engines/glitch';
import { flip } from './engines/flip';
import { wide } from './engines/wide';
import { enclose } from './engines/enclose';

const ctx = (seed = 1): RunContext => ({
  rng: createRng(seed),
  symbols: ALL_SYMBOLS,
  symbolGroups: new Set(SYMBOL_GROUPS),
  stripMarks: true,
});

describe('zalgo', () => {
  it('叠符后仍可无损还原，且真的长出了组合符', () => {
    const out = zalgo.apply('我会一直看着你们', defaultParams(zalgo), ctx());
    expect(stripMarks(out)).toBe('我会一直看着你们');
    expect(out.length).toBeGreaterThan(8);
  });

  it('相同种子与参数结果完全可复现', () => {
    const a = zalgo.apply('test 文本', defaultParams(zalgo), ctx(42));
    const b = zalgo.apply('test 文本', defaultParams(zalgo), ctx(42));
    expect(a).toBe(b);
  });

  it('跳过空白与 emoji', () => {
    const out = zalgo.apply('我 👁\n你', defaultParams(zalgo), ctx());
    expect(out.includes('👁')).toBe(true);
    expect(out.includes('\n')).toBe(true);
    expect(out.indexOf('👁')).toBeGreaterThan(0);
  });

  it('强度 1 时每个命中字最多 1 个组合符', () => {
    const out = zalgo.apply('AB', { ...defaultParams(zalgo), intensity: 1 }, ctx());
    expect(stripMarks(out)).toBe('AB');
    expect(out.length).toBeLessThanOrEqual(4);
  });
});

describe('mars', () => {
  it('经典模式按候选表替换', () => {
    const out = mars.apply('我爱你们', { mode: 'classic', rate: 100, skipPunct: true }, ctx());
    expect(out).toBe('涐愛伱們');
  });

  it('跳过标点', () => {
    const out = mars.apply('我，你！', { mode: 'classic', rate: 100, skipPunct: true }, ctx());
    expect(out).toBe('涐，伱！');
  });
});

describe('redact', () => {
  it('100% 涂抹时非标点全变黑条，换行保留', () => {
    const out = redact.apply('机密\nA！', { coverage: 100, mask: '█', keepPunct: true }, ctx());
    expect(out).toBe('██\n█！');
  });
});

describe('glitch', () => {
  it('只插入不删除字符，且可复现', () => {
    const p = defaultParams(glitch);
    const a = glitch.apply('abc', p, ctx(7));
    const b = glitch.apply('abc', p, ctx(7));
    expect(a).toBe(b);
    expect(a.startsWith('a')).toBe(true);
    expect(a.length).toBeGreaterThanOrEqual(3);
  });
});

describe('flip', () => {
  it('倒序 + 拉丁翻转', () => {
    expect(flip.apply('abc', defaultParams(flip), ctx())).toBe('ɔqɐ');
  });

  it('中文按码点倒序但不会被翻转', () => {
    expect(flip.apply('我会', defaultParams(flip), ctx())).toBe('会我');
  });
});

describe('wide', () => {
  it('ASCII 全角化并插入字间空格', () => {
    const out = wide.apply('AB', { fullWidth: true, spacing: 1, uppercase: true }, ctx());
    expect(out).toBe('Ａ\u3000Ｂ\u3000');
  });

  it('换行不追加空格', () => {
    const out = wide.apply('A\nB', { fullWidth: true, spacing: 2, uppercase: true }, ctx());
    expect(out.includes('\n')).toBe(true);
    expect(out.split('\n')[0]).toBe('Ａ\u3000\u3000');
  });
});

describe('enclose', () => {
  it('组合包围符属于 \\p{M}，可被还原', () => {
    const out = enclose.apply('我你', { style: 'circle', repeat: 1, skipSpace: true }, ctx());
    expect(out).toBe('我\u20dd你\u20dd');
    expect(stripMarks(out)).toBe('我你');
  });
});
