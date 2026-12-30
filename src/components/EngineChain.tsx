import { useContext, type CSSProperties } from 'react';
import { ENGINE_ORDER, ENGINES } from '../core/engines';
import { useLabStore } from '../store/useLabStore';
import { ToastContext } from './toast-context';
import { ParamPanel } from './ParamPanel';
import { SectionTitle } from './ui';

export function EngineChain() {
  const notify = useContext(ToastContext);
  const steps = useLabStore((s) => s.steps);
  const addEngine = useLabStore((s) => s.addEngine);
  const removeStep = useLabStore((s) => s.removeStep);
  const moveStep = useLabStore((s) => s.moveStep);
  const toggleStep = useLabStore((s) => s.toggleStep);
  const setParam = useLabStore((s) => s.setParam);

  return (
    <section className="card">
      <SectionTitle title="② 引擎链" hint="按顺序依次作用，顺序不同结果不同" />

      <div className="engine-picker">
        {ENGINE_ORDER.map((id) => {
          const spec = ENGINES[id];
          return (
            <button
              key={id}
              className="chip"
              style={{ '--chip': spec.accent } as CSSProperties}
              onClick={() => {
                addEngine(id);
                notify(`已添加「${spec.name}」`);
              }}
              title={spec.tagline}
            >
              <span className="chip-icon">{spec.icon}</span>
              {spec.name}
              <span className="chip-plus">+</span>
            </button>
          );
        })}
      </div>

      {steps.length === 0 && <p className="note">链是空的，点上面的引擎把它加进来。</p>}

      <div className="chain">
        {steps.map((step, i) => {
          const spec = ENGINES[step.engine];
          return (
            <div
              key={step.uid}
              className={'step' + (step.enabled ? '' : ' disabled')}
              style={{ '--accent': spec.accent } as CSSProperties}
            >
              <div className="step-head">
                <span className="step-idx">{String(i + 1).padStart(2, '0')}</span>
                <span className="step-icon">{spec.icon}</span>
                <div className="step-title">
                  <strong>{spec.name}</strong>
                  <small>{spec.tagline}</small>
                </div>
                <div className="step-tools">
                  <button
                    className={'icon-btn' + (step.enabled ? ' on' : '')}
                    onClick={() => toggleStep(step.uid)}
                    title={step.enabled ? '停用' : '启用'}
                    aria-label={step.enabled ? '停用引擎' : '启用引擎'}
                  >
                    ⏻
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => moveStep(step.uid, -1)}
                    disabled={i === 0}
                    title="上移"
                  >
                    ↑
                  </button>
                  <button
                    className="icon-btn"
                    onClick={() => moveStep(step.uid, 1)}
                    disabled={i === steps.length - 1}
                    title="下移"
                  >
                    ↓
                  </button>
                  <button
                    className="icon-btn danger"
                    onClick={() => removeStep(step.uid)}
                    title="移除"
                  >
                    ×
                  </button>
                </div>
              </div>
              {step.enabled && (
                <ParamPanel step={step} spec={spec} onChange={(k, v) => setParam(step.uid, k, v)} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
