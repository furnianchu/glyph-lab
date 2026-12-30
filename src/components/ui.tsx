import type { ParamSpec, ParamValue } from '../types';

interface FieldProps {
  spec: ParamSpec;
  value: ParamValue | undefined;
  onChange: (value: ParamValue) => void;
}

export function Field({ spec, value, onChange }: FieldProps) {
  if (spec.kind === 'range') {
    const n = typeof value === 'number' ? value : spec.default;
    return (
      <label className="field">
        <span className="field-top">
          <span className="field-label">{spec.label}</span>
          <span className="field-value">
            {n}
            {spec.unit ?? ''}
          </span>
        </span>
        <input
          type="range"
          min={spec.min}
          max={spec.max}
          step={spec.step}
          value={n}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {spec.hint && <span className="field-hint">{spec.hint}</span>}
      </label>
    );
  }

  if (spec.kind === 'select') {
    return (
      <label className="field">
        <span className="field-label">{spec.label}</span>
        <select
          value={typeof value === 'string' ? value : spec.default}
          onChange={(e) => onChange(e.target.value)}
        >
          {spec.options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        {spec.hint && <span className="field-hint">{spec.hint}</span>}
      </label>
    );
  }

  const on = typeof value === 'boolean' ? value : spec.default;
  return (
    <label className={'switch-field' + (on ? ' on' : '')}>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span>{spec.label}</span>
      {spec.hint && <span className="field-hint">{spec.hint}</span>}
    </label>
  );
}

export function SectionTitle({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="section-title">
      <span>{title}</span>
      {hint && <span className="hint">{hint}</span>}
    </div>
  );
}
