import { chars, isMark, isWhitespace } from '../unicode';
import { bool, num, str, type EngineSpec } from './types';

const ENCLOSING: Record<string, string> = {
  circle: '\u20dd', // COMBINING ENCLOSING CIRCLE
  square: '\u20de', // COMBINING ENCLOSING SQUARE
  diamond: '\u20df', // COMBINING ENCLOSING DIAMOND
  keycap: '\u20e3', // COMBINING ENCLOSING KEYCAP
  screen: '\u20e2', // COMBINING ENCLOSING SCREEN
};

/** 用 Unicode 组合包围符给每个字套圈，与剥离逻辑同属 \p{M} 体系 */
export const enclose: EngineSpec = {
  id: 'enclose',
  name: '圈字套框',
  icon: 'ⓒ',
  tagline: '用组合包围符给每个字套上圆框、方框或键帽',
  accent: '#ff9f6e',
  params: [
    {
      kind: 'select',
      key: 'style',
      label: '外框样式',
      options: [
        { value: 'circle', label: '◯ 圆圈' },
        { value: 'square', label: '□ 方框' },
        { value: 'diamond', label: '◇ 菱形' },
        { value: 'keycap', label: '⌨ 键帽' },
        { value: 'screen', label: '▣ 屏幕' },
      ],
      default: 'circle',
    },
    {
      kind: 'range',
      key: 'repeat',
      label: '套几层',
      min: 1,
      max: 3,
      step: 1,
      default: 1,
      unit: '层',
    },
    { kind: 'switch', key: 'skipSpace', label: '跳过空格换行', default: true },
  ],
  apply(text, params, ctx) {
    const mark = ENCLOSING[str(params, 'style', 'circle')] ?? ENCLOSING.circle;
    const repeat = Math.max(1, Math.min(3, Math.round(num(params, 'repeat', 1))));
    const skipSpace = bool(params, 'skipSpace', true);

    let out = '';
    for (const ch of chars(text)) {
      if (ctx.stripMarks && isMark(ch)) continue;
      out += ch;
      if (skipSpace && isWhitespace(ch)) continue;
      out += mark.repeat(repeat);
    }
    return out;
  },
};
