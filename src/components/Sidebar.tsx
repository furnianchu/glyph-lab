import { useRef, useContext } from 'react';
import { PRESETS } from '../data/presets';
import { useLabStore } from '../store/useLabStore';
import { stripMarks } from '../core/unicode';
import { ToastContext } from './toast-context';
import { SectionTitle } from './ui';

export function Sidebar() {
  const notify = useContext(ToastContext);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const text = useLabStore((s) => s.text);
  const setText = useLabStore((s) => s.setText);
  const setSelection = useLabStore((s) => s.setSelection);
  const clearText = useLabStore((s) => s.clearText);
  const loadPreset = useLabStore((s) => s.loadPreset);
  const history = useLabStore((s) => s.history);
  const clearHistory = useLabStore((s) => s.clearHistory);

  const syncSelection = () => {
    window.setTimeout(() => {
      const el = taRef.current;
      if (!el) return;
      setSelection(el.value.slice(el.selectionStart, el.selectionEnd));
    }, 0);
  };

  return (
    <div className="stack">
      <section className="card">
        <SectionTitle
          title="① 原文"
          hint={`${Array.from(stripMarks(text)).length} 字 / ${text.split('\n').length} 行`}
        />
        <textarea
          ref={taRef}
          className="editor"
          value={text}
          spellCheck={false}
          placeholder="在这里写点什么…"
          onChange={(e) => {
            setText(e.target.value);
            setSelection('');
          }}
          onSelect={syncSelection}
          onMouseUp={syncSelection}
          onTouchEnd={syncSelection}
          onKeyUp={syncSelection}
          onClick={syncSelection}
        />
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              setText(PRESETS[0].text);
              notify('已填入示例文字');
            }}
          >
            填入示例
          </button>
          <button
            className="btn"
            onClick={() => {
              clearText();
              setSelection('');
              taRef.current?.focus();
            }}
          >
            清空
          </button>
        </div>
        <p className="note">划选一段文字，右侧会单独给出该片段的特效预览。</p>
      </section>

      <section className="card">
        <SectionTitle title="预设配方" hint="一键载入原文 + 引擎链" />
        <div className="preset-list">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              className="preset"
              onClick={() => {
                loadPreset(p);
                setSelection('');
                notify(`已载入「${p.name}」`);
              }}
            >
              <span className="preset-emoji">{p.emoji}</span>
              <span className="preset-body">
                <strong>{p.name}</strong>
                <small>{p.desc}</small>
              </span>
              <span className="preset-count">{p.steps.length} 引擎</span>
            </button>
          ))}
        </div>
      </section>

      <section className="card">
        <SectionTitle title="最近产物" hint={`${history.length} 条 · 本地保存`} />
        {history.length === 0 ? (
          <p className="note">复制、下载或分享时，会自动记一条到这里。</p>
        ) : (
          <>
            <div className="history-list">
              {history.map((h) => (
                <button
                  key={h.id}
                  className="history"
                  onClick={() => {
                    setText(h.text);
                    notify('已恢复该条原文');
                  }}
                  title="点击恢复原文"
                >
                  <span className="history-label">{h.label}</span>
                  <span className="history-preview">{stripMarks(h.result).slice(0, 28)}</span>
                </button>
              ))}
            </div>
            <button className="btn subtle" onClick={clearHistory}>
              清空记录
            </button>
          </>
        )}
      </section>
    </div>
  );
}
