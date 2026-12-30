import { chars, isEmojiLike, isMark, isWhitespace } from '../unicode';
import { pick } from '../rng';
import { bool, num, type EngineSpec } from './types';

export const zalgo: EngineSpec = {
  id: 'zalgo',
  name: 'Zalgo 叠符',
  icon: '̷',
  tagline: '往每个字后面堆组合附加符号，字会「长毛发抖」',
  accent: '#b8ff5c',
  params: [
    {
      kind: 'range',
      key: 'intensity',
      label: '每字叠加上限',
      hint: '单个字最多吸附多少个组合符',
      min: 1,
      max: 30,
      step: 1,
      default: 7,
      unit: '个',
    },
    {
      kind: 'range',
      key: 'density',
      label: '命中密度',
      hint: '有多大比例的字会被叠符',
      min: 5,
      max: 100,
      step: 5,
      default: 100,
      unit: '%',
    },
    { kind: 'switch', key: 'skipSpace', label: '跳过空格换行', default: true },
    { kind: 'switch', key: 'skipEmoji', label: '不叠 emoji', default: true },
  ],
  apply(text, params, ctx) {
    const intensity = Math.max(1, Math.round(num(params, 'intensity', 7)));
    const density = Math.min(100, Math.max(0, num(params, 'density', 100))) / 100;
    const skipSpace = bool(params, 'skipSpace', true);
    const skipEmoji = bool(params, 'skipEmoji', true);
    if (!ctx.symbols.length) return text;

    let out = '';
    for (const ch of chars(text)) {
      if (ctx.stripMarks && isMark(ch)) continue;
      if (skipSpace && isWhitespace(ch)) {
        out += ch;
        continue;
      }
      if (skipEmoji && isEmojiLike(ch)) {
        out += ch;
        continue;
      }
      if (ctx.rng() > density) {
        out += ch;
        continue;
      }
      const count = 1 + Math.floor(ctx.rng() * intensity);
      let tail = '';
      for (let i = 0; i < count; i += 1) tail += pick(ctx.rng, ctx.symbols);
      out += ch + tail;
    }
    return out;
  },
};
