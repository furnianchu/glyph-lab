import { describe, expect, it } from 'vitest';
import { analyse, codePointLabel, isEmojiLike, isMark, stripMarks, toFullWidth } from './unicode';
import { ALL_SYMBOLS } from './pools';

describe('组合符识别', () => {
  it('符号池里的每个字符都是 \\p{M}', () => {
    expect(ALL_SYMBOLS.every(isMark)).toBe(true);
  });

  it('普通汉字与 emoji 不是组合符', () => {
    expect(isMark('我')).toBe(false);
    expect(isEmojiLike('👁')).toBe(true);
  });

  it('西里尔组合符 U+0488 属于符号池', () => {
    expect(ALL_SYMBOLS).toContain('\u0488');
    expect(codePointLabel('\u0488')).toBe('U+0488');
  });
});

describe('stripMarks', () => {
  it('把叠符字还原为纯文字', () => {
    const messy = '我\u0301\u0347\u0488会\u0323\u0489一直看着你们';
    expect(stripMarks(messy)).toBe('我会一直看着你们');
  });

  it('纯文字保持不变', () => {
    expect(stripMarks('hello 世界')).toBe('hello 世界');
  });
});

describe('analyse', () => {
  it('统计组合符与膨胀率', () => {
    const r = analyse('我\u0301\u0323会');
    expect(r.visible).toBe(2);
    expect(r.marks).toBe(2);
    expect(r.total).toBe(4);
    expect(r.ratio).toBe(2);
  });

  it('空串不产生 NaN', () => {
    expect(analyse('').ratio).toBe(0);
  });
});

describe('toFullWidth', () => {
  it('ASCII 与空格正确转换', () => {
    expect(toFullWidth('A')).toBe('Ａ');
    expect(toFullWidth(' ')).toBe('\u3000');
    expect(toFullWidth('我')).toBe('我');
  });
});
