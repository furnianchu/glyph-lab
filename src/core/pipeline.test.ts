import { describe, expect, it } from 'vitest';
import { initialSnapshot, runPipeline, runSelection } from './pipeline';
import { makeStep } from './engines';
import { stripMarks } from './unicode';

describe('runPipeline', () => {
  it('默认快照能产生叠符且可复现', () => {
    const snap = initialSnapshot();
    const a = runPipeline(snap);
    const b = runPipeline({ ...snap });
    expect(a).toBe(b);
    expect(stripMarks(a)).toBe(snap.text);
    expect(a.length).toBeGreaterThan(snap.text.length);
  });

  it('换种子得到不同结果', () => {
    const snap = initialSnapshot();
    expect(runPipeline(snap, 1)).not.toBe(runPipeline(snap, 999));
  });

  it('停用所有步骤时等于剥离后的原文', () => {
    const snap = initialSnapshot();
    snap.steps = snap.steps.map((s) => ({ ...s, enabled: false }));
    expect(runPipeline(snap)).toBe(snap.text);
  });

  it('关闭全部分组后 Zalgo 不再叠加任何符号', () => {
    const snap = initialSnapshot();
    snap.symbolGroups = [];
    expect(runPipeline(snap)).toBe(snap.text);
  });

  it('引擎顺序不同，结果不同', () => {
    const base = initialSnapshot();
    const first = { ...base, steps: [makeStep('zalgo'), makeStep('mars')] };
    const second = { ...base, steps: [makeStep('mars'), makeStep('zalgo')] };
    expect(runPipeline(first)).not.toBe(runPipeline(second));
  });

  it('运行前会剥离原文里已有的组合符', () => {
    const snap = initialSnapshot();
    snap.text = '我\u0301会';
    snap.steps = [];
    expect(runPipeline(snap)).toBe('我会');
  });
});

describe('runSelection', () => {
  it('选段预览可复现，且不修改原文', () => {
    const snap = initialSnapshot();
    snap.text = 'ABCDE';
    const a = runSelection(snap, 'BCD', 3);
    const b = runSelection(snap, 'BCD', 3);
    expect(a).toBe(b);
    expect(snap.text).toBe('ABCDE');
    expect(stripMarks(a)).toBe('BCD');
  });
});
