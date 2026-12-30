/** 组合附加符号（Mn / Me / Mc），Zalgo 叠符的本质 */
export const MARK_RE = /\p{M}/u;

/** emoji 与象形符号，通常不该被叠符 */
export const EMOJI_RE = /[\p{Extended_Pictographic}\p{Emoji_Presentation}]/u;

export const isMark = (ch: string): boolean => MARK_RE.test(ch);
export const isEmojiLike = (ch: string): boolean => EMOJI_RE.test(ch);
export const isWhitespace = (ch: string): boolean => /\s/u.test(ch);

/** 按码点切分（组合符会单独成为一项，便于逐字处理） */
export const chars = (text: string): string[] => Array.from(text);

/** 剥掉所有组合符，还原纯文字 */
export function stripMarks(text: string): string {
  return chars(text)
    .filter((c) => !isMark(c))
    .join('');
}

/** 统计组合符数量与膨胀率，用于预览区的信息栏 */
export function analyse(text: string) {
  const all = chars(text);
  const marks = all.filter(isMark).length;
  const visible = all.length - marks;
  return {
    total: all.length,
    marks,
    visible,
    ratio: visible === 0 ? 0 : all.length / visible,
  };
}

/** ASCII 可打印字符 → 全角形式 */
export function toFullWidth(ch: string): string {
  const cp = ch.codePointAt(0);
  if (cp === undefined) return ch;
  if (cp === 0x20) return '\u3000';
  if (cp >= 0x21 && cp <= 0x7e) return String.fromCodePoint(cp + 0xfee0);
  return ch;
}

export function codePointLabel(ch: string): string {
  return 'U+' + (ch.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, '0');
}
