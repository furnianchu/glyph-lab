import { FLIP_MAP } from '../../data/maps';
import { chars, isMark } from '../unicode';
import { bool, type EngineSpec } from './types';

export const flip: EngineSpec = {
  id: 'flip',
  name: '倒带翻转',
  icon: '⊥',
  tagline: '整段倒序 + 拉丁字母上下翻转（uʍop ǝpᴉsdn）',
  accent: '#c8a2ff',
  params: [
    { kind: 'switch', key: 'reverse', label: '整段倒序', default: true },
    { kind: 'switch', key: 'flipChars', label: '翻转拉丁字母', default: true },
    { kind: 'switch', key: 'wordOrder', label: '按词倒序（保留词内顺序）', default: false },
  ],
  apply(text, params, ctx) {
    const reverse = bool(params, 'reverse', true);
    const flipChars = bool(params, 'flipChars', true);
    const wordOrder = bool(params, 'wordOrder', false);
    let arr = chars(text).filter((c) => !(ctx.stripMarks && isMark(c)));

    if (wordOrder) {
      const words = arr.join('').split(/(\s+)/u);
      arr = chars(words.reverse().join(''));
    } else if (reverse) {
      arr.reverse();
    }
    if (flipChars) arr = arr.map((c) => FLIP_MAP[c] ?? c);
    return arr.join('');
  },
};
