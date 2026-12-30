import type { Preset } from '../types';

export const PRESETS: Preset[] = [
  {
    id: 'newyear',
    name: '跨年发疯',
    emoji: '🎏',
    desc: '先装委屈再黑化，重度叠符 + 稀疏故障',
    text: '1天后就是2027了\n感谢大家2026年对我的忽视\n很温馨的一个圈子，我很欣慰\n希望大家继续加油，我会一直和你们耗下去',
    seed: 2027,
    steps: [
      { engine: 'zalgo', params: { intensity: 16, density: 100 } },
      { engine: 'glitch', params: { density: 2, jitter: false } },
    ],
  },
  {
    id: 'yandere',
    name: '病娇注视',
    emoji: '👁',
    desc: '中强度叠符，句尾 emoji 保留',
    text: '感觉你有点受欢迎了\n你朋友好多啊，跟他们绝交吧\n我觉得你有我就够了\n我会一直看着你们…👁👁…',
    seed: 666,
    steps: [{ engine: 'zalgo', params: { intensity: 10, density: 85, skipEmoji: true } }],
  },
  {
    id: 'dossier',
    name: '绝密档案',
    emoji: '🗂',
    desc: '大面积涂抹 + 全角字距，文件泄露感',
    text: '项目编号：GL-2027\n目标状态：已被持续观察\n备注：该对象从未被回复，但始终在线',
    seed: 404,
    steps: [
      { engine: 'redact', params: { coverage: 40, mask: '█' } },
      { engine: 'wide', params: { spacing: 1, fullWidth: true } },
    ],
  },
  {
    id: 'qq',
    name: '千禧年签名',
    emoji: '💿',
    desc: '火星文 + 全角字距，QQ 空间复活',
    text: '我爱你，就像老鼠爱大米\n不回调侃涐们旳青春',
    seed: 2008,
    steps: [
      { engine: 'mars', params: { mode: 'mixed', rate: 85 } },
      { engine: 'wide', params: { spacing: 0, fullWidth: false } },
    ],
  },
  {
    id: 'cyber',
    name: '赛博故障',
    emoji: '▚',
    desc: '零宽干扰 + 轻叠符，信号不稳',
    text: 'SIGNAL LOST // RECONNECTING\n我会一直看着你们',
    seed: 1337,
    steps: [
      { engine: 'glitch', params: { density: 6, jitter: true } },
      { engine: 'zalgo', params: { intensity: 3, density: 30 } },
    ],
  },
  {
    id: 'rewind',
    name: '倒带圈字',
    emoji: '⊥',
    desc: '整段倒序后逐字套圈',
    text: 'THE END IS NEVER THE END\n再见 2026',
    seed: 99,
    steps: [
      { engine: 'flip', params: { reverse: true, flipChars: true } },
      { engine: 'enclose', params: { style: 'circle', repeat: 1 } },
    ],
  },
];
