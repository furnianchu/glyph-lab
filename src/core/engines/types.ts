import type { EngineId, ParamSpec, ParamValues, RunContext } from '../../types';

export interface EngineSpec {
  id: EngineId;
  name: string;
  icon: string;
  tagline: string;
  accent: string;
  params: ParamSpec[];
  apply: (text: string, params: ParamValues, ctx: RunContext) => string;
}

export function defaultParams(spec: EngineSpec): ParamValues {
  const out: ParamValues = {};
  for (const p of spec.params) out[p.key] = p.default;
  return out;
}

/** 参数读取助手，带类型收窄，避免各引擎里反复断言 */
export const num = (p: ParamValues, key: string, fallback = 0): number =>
  typeof p[key] === 'number' ? (p[key] as number) : fallback;

export const bool = (p: ParamValues, key: string, fallback = false): boolean =>
  typeof p[key] === 'boolean' ? (p[key] as boolean) : fallback;

export const str = (p: ParamValues, key: string, fallback = ''): string =>
  typeof p[key] === 'string' ? (p[key] as string) : fallback;
