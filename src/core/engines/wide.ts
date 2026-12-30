import { chars, isMark, toFullWidth } from '../unicode';
import { bool, num, type EngineSpec } from './types';

export const wide: EngineSpec = {
  id: 'wide',
  name: '全角蒸汽',
  icon: 'Ａ',
  tagline: 'Ａ Ｅ Ｓ Ｔ Ｈ Ｅ Ｔ Ｉ Ｃ，全角化与字间距',
  accent: '#7ef0c2',
  params: [
    { kind: 'switch', key: 'fullWidth', label: 'ASCII 转全角', default: true },
    {
      kind: 'range',
      key: 'spacing',
      label: '字间插入空格',
      min: 0,
      max: 3,
      step: 1,
      default: 1,
      unit: '个',
    },
    { kind: 'switch', key: 'uppercase', label: '拉丁字母大写', default: true },
  ],
  apply(text, params, ctx) {
    const useFull = bool(params, 'fullWidth', true);
    const spacing = Math.max(0, Math.round(num(params, 'spacing', 1)));
    const upper = bool(params, 'uppercase', true);
    const pad = '\u3000'.repeat(spacing);

    let out = '';
    for (const ch of chars(text)) {
      if (ctx.stripMarks && isMark(ch)) continue;
      if (ch === '\n') {
        out += ch;
        continue;
      }
      let c = ch;
      if (upper) c = c.toUpperCase();
      if (useFull) c = toFullWidth(c);
      out += c + pad;
    }
    return out;
  },
};
