import { MARS_MAP } from '../../data/maps';
import { chars, isMark, isWhitespace } from '../unicode';
import { num, str, type EngineSpec } from './types';

const MODES = ['classic', 'radical', 'mixed'] as const;

export const mars: EngineSpec = {
  id: 'mars',
  name: '火星文',
  icon: '涐',
  tagline: '繁体、异体、偏旁拆字与符号替换，千禧年 QQ 签名味',
  accent: '#ff8ad8',
  params: [
    {
      kind: 'select',
      key: 'mode',
      label: '风格',
      options: [
        { value: 'classic', label: '经典繁体 / 异体' },
        { value: 'radical', label: '偏旁拆字' },
        { value: 'mixed', label: '符号混搭' },
      ],
      default: 'classic',
    },
    {
      kind: 'range',
      key: 'rate',
      label: '替换率',
      min: 5,
      max: 100,
      step: 5,
      default: 70,
      unit: '%',
    },
    { kind: 'switch', key: 'skipPunct', label: '跳过标点空格', default: true },
  ],
  apply(text, params, ctx) {
    const mode = str(params, 'mode', 'classic');
    const idx = Math.max(0, MODES.indexOf(mode as (typeof MODES)[number]));
    const rate = Math.min(100, Math.max(0, num(params, 'rate', 70))) / 100;
    const skipPunct = params['skipPunct'] !== false;

    let out = '';
    for (const ch of chars(text)) {
      if (ctx.stripMarks && isMark(ch)) continue;
      if (skipPunct && (isWhitespace(ch) || /[\p{P}\p{S}]/u.test(ch))) {
        out += ch;
        continue;
      }
      const candidates = MARS_MAP[ch];
      if (!candidates || ctx.rng() > rate) {
        out += ch;
        continue;
      }
      // mixed 模式在可用候选里随机挑，其余模式按列取、取不到则回退
      const choice =
        mode === 'mixed'
          ? candidates.filter(Boolean)[Math.floor(ctx.rng() * candidates.filter(Boolean).length)]
          : candidates[idx] || candidates.find(Boolean) || ch;
      out += choice || ch;
    }
    return out;
  },
};
