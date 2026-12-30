import { chars, isMark, isWhitespace } from '../unicode';
import { num, str, type EngineSpec } from './types';

export const redact: EngineSpec = {
  id: 'redact',
  name: '绝密打码',
  icon: '█',
  tagline: '随机把字涂成黑条，档案泄露感',
  accent: '#ffd166',
  params: [
    {
      kind: 'range',
      key: 'coverage',
      label: '涂抹率',
      min: 5,
      max: 100,
      step: 5,
      default: 45,
      unit: '%',
    },
    {
      kind: 'select',
      key: 'mask',
      label: '马赛克字符',
      options: [
        { value: '█', label: '█ 实心黑条' },
        { value: '▓', label: '▓ 深灰' },
        { value: '░', label: '░ 浅灰' },
        { value: '▇', label: '▇ 粗条' },
        { value: '■', label: '■ 方块' },
      ],
      default: '█',
    },
    { kind: 'switch', key: 'keepPunct', label: '保留标点换行', default: true },
  ],
  apply(text, params, ctx) {
    const coverage = Math.min(100, Math.max(0, num(params, 'coverage', 45))) / 100;
    const mask = str(params, 'mask', '█') || '█';
    const keepPunct = params['keepPunct'] !== false;

    let out = '';
    for (const ch of chars(text)) {
      if (ctx.stripMarks && isMark(ch)) continue;
      if (keepPunct && (isWhitespace(ch) || /[\p{P}]/u.test(ch))) {
        out += ch;
        continue;
      }
      out += ctx.rng() < coverage ? mask : ch;
    }
    return out;
  },
};
