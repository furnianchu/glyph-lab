import { useContext } from 'react';
import { useLabStore } from '../store/useLabStore';
import { ToastContext } from './toast-context';

export function Header() {
  const notify = useContext(ToastContext);
  const seed = useLabStore((s) => s.seed);
  const setSeed = useLabStore((s) => s.setSeed);
  const reroll = useLabStore((s) => s.reroll);
  const restorePlain = useLabStore((s) => s.restorePlain);
  const reset = useLabStore((s) => s.reset);
  const stripMarks = useLabStore((s) => s.stripMarks);
  const setStripMarks = useLabStore((s) => s.setStripMarks);

  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">
          G<span>̷</span>
        </div>
        <div>
          <h1>
            Glyph Lab <em>文字特效实验室</em>
          </h1>
          <p>Unicode 文字特效工作台 · 纯前端 · 不上传任何文字</p>
        </div>
      </div>

      <div className="top-actions">
        <label className="seed">
          <span>种子</span>
          <input
            type="number"
            value={seed}
            onChange={(e) => setSeed(Number(e.target.value))}
            aria-label="随机种子"
          />
        </label>
        <button
          className="btn"
          onClick={() => {
            reroll();
            notify('换了一版随机效果');
          }}
          title="重掷种子"
        >
          🎲 重掷
        </button>
        <button
          className="btn"
          onClick={() => {
            restorePlain();
            notify('已还原纯文字');
          }}
        >
          还原纯文字
        </button>
        <label
          className={'switch-field compact' + (stripMarks ? ' on' : '')}
          title="运行前剥离已有组合符"
        >
          <input
            type="checkbox"
            checked={stripMarks}
            onChange={(e) => setStripMarks(e.target.checked)}
          />
          <span>剥离旧符</span>
        </label>
        <button
          className="btn subtle"
          onClick={() => {
            reset();
            notify('已重置工作台');
          }}
          title="恢复初始状态"
        >
          重置
        </button>
      </div>
    </header>
  );
}
