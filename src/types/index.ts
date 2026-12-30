/** 全部引擎标识 */
export type EngineId = 'zalgo' | 'mars' | 'redact' | 'glitch' | 'flip' | 'wide' | 'enclose';

export type SymbolGroup = 'up' | 'mid' | 'down' | 'cyr';

export interface RangeParam {
  kind: 'range';
  key: string;
  label: string;
  hint?: string;
  min: number;
  max: number;
  step: number;
  default: number;
  unit?: string;
}

export interface SwitchParam {
  kind: 'switch';
  key: string;
  label: string;
  hint?: string;
  default: boolean;
}

export interface SelectParam {
  kind: 'select';
  key: string;
  label: string;
  hint?: string;
  options: { value: string; label: string }[];
  default: string;
}

export type ParamSpec = RangeParam | SwitchParam | SelectParam;
export type ParamValue = number | boolean | string;
export type ParamValues = Record<string, ParamValue>;

/** 流水线中的一个引擎实例 */
export interface EngineStep {
  uid: string;
  engine: EngineId;
  enabled: boolean;
  params: ParamValues;
}

/** 引擎执行时共享的上下文 */
export interface RunContext {
  rng: () => number;
  /** 当前启用的组合符（受符号池与分组开关影响） */
  symbols: string[];
  symbolGroups: Set<SymbolGroup>;
  stripMarks: boolean;
}

export interface LabSnapshot {
  text: string;
  steps: EngineStep[];
  seed: number;
  /** 已勾选的符号码位字符串 */
  symbols: string[];
  symbolGroups: SymbolGroup[];
  stripMarks: boolean;
  trialChar: string;
}

export interface HistoryItem {
  id: string;
  ts: number;
  text: string;
  result: string;
  label: string;
}

export interface Preset {
  id: string;
  name: string;
  emoji: string;
  desc: string;
  text: string;
  seed: number;
  steps: { engine: EngineId; params?: ParamValues }[];
}
