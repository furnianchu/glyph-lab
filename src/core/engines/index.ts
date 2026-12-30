import type { EngineId, EngineStep, ParamValues } from '../../types';
import { defaultParams, type EngineSpec } from './types';
import { zalgo } from './zalgo';
import { mars } from './mars';
import { redact } from './redact';
import { glitch } from './glitch';
import { flip } from './flip';
import { wide } from './wide';
import { enclose } from './enclose';

export const ENGINES: Record<EngineId, EngineSpec> = {
  zalgo,
  mars,
  redact,
  glitch,
  flip,
  wide,
  enclose,
};

/** 决定「添加引擎」菜单里的展示顺序 */
export const ENGINE_ORDER: EngineId[] = [
  'zalgo',
  'glitch',
  'enclose',
  'mars',
  'redact',
  'wide',
  'flip',
];

let seq = 0;
export function makeStep(engine: EngineId, overrides?: ParamValues): EngineStep {
  seq += 1;
  return {
    uid: `step-${Date.now().toString(36)}-${seq}`,
    engine,
    enabled: true,
    params: { ...defaultParams(ENGINES[engine]), ...(overrides ?? {}) },
  };
}

export { defaultParams } from './types';
export type { EngineSpec } from './types';
