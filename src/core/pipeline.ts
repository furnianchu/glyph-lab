import type { EngineStep, LabSnapshot, RunContext } from '../types';
import { ALL_SYMBOLS, SYMBOL_GROUPS, groupOf } from './pools';
import { createRng } from './rng';
import { stripMarks } from './unicode';
import { ENGINES, defaultParams, makeStep } from './engines';

export function buildContext(snap: LabSnapshot, seed: number = snap.seed): RunContext {
  const groups = new Set(snap.symbolGroups);
  const symbols = snap.symbols.filter((c) => {
    const g = groupOf(c);
    return g !== undefined && groups.has(g);
  });
  return { rng: createRng(seed), symbols, symbolGroups: groups, stripMarks: snap.stripMarks };
}

/** 依次执行启用的引擎；共享同一个 rng，保证顺序影响可复现 */
export function runText(text: string, steps: EngineStep[], ctx: RunContext): string {
  let out = ctx.stripMarks ? stripMarks(text) : text;
  for (const step of steps) {
    if (!step.enabled) continue;
    const spec = ENGINES[step.engine];
    out = spec.apply(out, { ...defaultParams(spec), ...step.params }, ctx);
  }
  return out;
}

export function runPipeline(snap: LabSnapshot, seed: number = snap.seed): string {
  return runText(snap.text, snap.steps, buildContext(snap, seed));
}

/** 选段预览：独立 rng，避免与主预览互相消耗随机序列 */
export function runSelection(snap: LabSnapshot, selection: string, offset = 0): string {
  return runText(selection, snap.steps, buildContext(snap, snap.seed + offset));
}

export function initialSnapshot(): LabSnapshot {
  return {
    text: '我会一直看着你们…👁👁…',
    seed: 2027,
    steps: [makeStep('zalgo')],
    symbols: [...ALL_SYMBOLS],
    symbolGroups: [...SYMBOL_GROUPS],
    stripMarks: true,
    trialChar: '我',
  };
}
