import { chars, isMark, isWhitespace } from '../unicode';
import { pick } from '../rng';
import { bool, num, type EngineSpec } from './types';

const ZERO_WIDTH = ['\u200b', '\u200c', '\u200d', '\ufeff'];
const VARIATION = ['\ufe0e', '\ufe0f'];

/** 插入不可见控制符 + 稀疏叠符，制造「信号不稳」的错觉 */
export const glitch: EngineSpec = {
  id: 'glitch',
  name: '赛博故障',
  icon: '▚',
  tagline: '零宽字符、变体选择符与稀疏叠符，信号不稳感',
  accent: '#5ce1ff',
  params: [
    {
      kind: 'range',
      key: 'density',
      label: '干扰密度',
      min: 1,
      max: 10,
      step: 1,
      default: 4,
      unit: '/10',
    },
    { kind: 'switch', key: 'zeroWidth', label: '插入零宽字符', default: true },
    { kind: 'switch', key: 'variation', label: '插入变体选择符', default: true },
    { kind: 'switch', key: 'jitter', label: '稀疏叠符抖动', default: true },
  ],
  apply(text, params, ctx) {
    const density = Math.min(10, Math.max(1, num(params, 'density', 4))) / 10;
    const useZero = bool(params, 'zeroWidth', true);
    const useVar = bool(params, 'variation', true);
    const useJitter = bool(params, 'jitter', true);

    const pool = [
      ...(useZero ? ZERO_WIDTH : []),
      ...(useVar ? VARIATION : []),
      ...(useJitter ? ctx.symbols : []),
    ];
    if (!pool.length) return text;

    let out = '';
    for (const ch of chars(text)) {
      if (ctx.stripMarks && isMark(ch)) continue;
      out += ch;
      if (isWhitespace(ch)) continue;
      if (ctx.rng() < density) out += pick(ctx.rng, pool);
      if (ctx.rng() < density / 3) out += pick(ctx.rng, pool);
    }
    return out;
  },
};
