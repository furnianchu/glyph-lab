import type { EngineStep, ParamValue } from '../types';
import type { EngineSpec } from '../core/engines';
import { Field } from './ui';

interface Props {
  step: EngineStep;
  spec: EngineSpec;
  onChange: (key: string, value: ParamValue) => void;
}

export function ParamPanel({ step, spec, onChange }: Props) {
  if (!spec.params.length) return <p className="note">该引擎无需参数。</p>;
  return (
    <div className="params">
      {spec.params.map((p) => (
        <Field
          key={p.key}
          spec={p}
          value={step.params[p.key]}
          onChange={(v) => onChange(p.key, v)}
        />
      ))}
    </div>
  );
}
