import { useContext, useMemo, useState } from 'react';
import type { RunContext, SymbolGroup } from '../types';
import { ALL_SYMBOLS, GROUP_LABELS, POOLS, SYMBOL_GROUPS } from '../core/pools';
import { createRng } from '../core/rng';
import { zalgo } from '../core/engines/zalgo';
import { codePointLabel } from '../core/unicode';
import { useLabStore } from '../store/useLabStore';
import { ToastContext } from './toast-context';
import { SectionTitle } from './ui';

export function SymbolLab() {
  const notify = useContext(ToastContext);
  const [tab, setTab] = useState<SymbolGroup>('up');
  const [trial, setTrial] = useState<string | null>(null);

  const symbols = useLabStore((s) => s.symbols);
  const symbolGroups = useLabStore((s) => s.symbolGroups);
  const toggleSymbol = useLabStore((s) => s.toggleSymbol);
  const setSymbols = useLabStore((s) => s.setSymbols);
  const toggleGroup = useLabStore((s) => s.toggleGroup);
  const trialChar = useLabStore((s) => s.trialChar);
  const setTrialChar = useLabStore((s) => s.setTrialChar);
  const text = useLabStore((s) => s.text);
  const seed = useLabStore((s) => s.seed);

  const list = POOLS[tab];
  const chosen = useMemo(() => new Set(symbols), [symbols]);
  const activeCount = useMemo(() => {
    const groups = new Set(symbolGroups);
    return symbols.filter((c) => SYMBOL_GROUPS.some((g) => groups.has(g) && POOLS[g].includes(c)))
      .length;
  }, [symbols, symbolGroups]);

  /** 选中单个符号时，直接拿当前原文跑一遍 Zalgo，预览完整组合效果 */
  const combo = useMemo(() => {
    if (!trial) return '';
    const ctx: RunContext = {
      rng: createRng(seed),
      symbols: [trial],
      symbolGroups: new Set(symbolGroups),
      stripMarks: true,
    };
    return zalgo.apply(
      text.slice(0, 90),
      { intensity: 4, density: 85, skipSpace: true, skipEmoji: true },
      ctx,
    );
  }, [trial, text, seed, symbolGroups]);

  const setGroupSelection = (on: boolean) => {
    const set = new Set(symbols);
    list.forEach((c) => (on ? set.add(c) : set.delete(c)));
    setSymbols([...set]);
  };

  const randomPick = () => {
    const next = new Set(symbols);
    list.forEach((c) => next.delete(c));
    const want = Math.min(12, list.length);
    let added = 0;
    while (added < want) {
      const c = list[Math.floor(Math.random() * list.length)];
      if (!next.has(c)) {
        next.add(c);
        added += 1;
      }
    }
    setSymbols([...next]);
    notify('已随机抽 12 个符号');
  };

  const sample = (trialChar || '我').slice(0, 6);

  return (
    <section className="card">
      <SectionTitle
        title="③ 符号池 · 试叠台"
        hint={`启用 ${activeCount} / ${ALL_SYMBOLS.length} 个符号`}
      />

      <div className="group-bar">
        {SYMBOL_GROUPS.map((g) => (
          <button
            key={g}
            className={'chip small' + (symbolGroups.includes(g) ? ' on' : '')}
            onClick={() => toggleGroup(g)}
            title="开关整组符号"
          >
            {GROUP_LABELS[g]}
          </button>
        ))}
      </div>

      <div className="tabs">
        {SYMBOL_GROUPS.map((g) => (
          <button key={g} className={tab === g ? 'on' : ''} onClick={() => setTab(g)}>
            {GROUP_LABELS[g]} <small>{POOLS[g].length}</small>
          </button>
        ))}
      </div>

      <div className="symbol-grid">
        {list.map((c) => (
          <button
            key={c}
            className={
              'symbol-cell' + (chosen.has(c) ? ' on' : '') + (trial === c ? ' trying' : '')
            }
            title={codePointLabel(c)}
            onMouseEnter={() => setTrial(c)}
            onFocus={() => setTrial(c)}
            onClick={() => {
              toggleSymbol(c);
              setTrial(c);
            }}
          >
            {'A' + c}
            {chosen.has(c) && <span className="cell-tick">✓</span>}
          </button>
        ))}
      </div>

      <div className="row wrap">
        <button className="btn" onClick={() => setGroupSelection(true)}>
          全选本组
        </button>
        <button className="btn" onClick={() => setGroupSelection(false)}>
          清空本组
        </button>
        <button className="btn" onClick={randomPick}>
          随机抽 12 个
        </button>
      </div>

      <div className="trial-pad">
        <div className="trial-top">
          <span>试叠样字</span>
          <input
            value={trialChar}
            maxLength={6}
            onChange={(e) => setTrialChar(e.target.value)}
            aria-label="试叠样字"
          />
          {trial && <span className="hint">{codePointLabel(trial)} × 8</span>}
        </div>
        <div className="trial-big">{trial ? sample + trial.repeat(8) : sample}</div>
        {trial ? (
          <>
            <div className="trial-combo">{combo || '（原文为空）'}</div>
            <p className="note">
              上方是单符号放大试叠，这一行是把它组合进当前原文的样子。点格子即可加入/移出符号集。
            </p>
          </>
        ) : (
          <p className="note">把鼠标移到（或点一下）上面的符号，先看单个符号叠起来长啥样。</p>
        )}
      </div>
      <p className="note">符号池作用于 Zalgo 与赛博故障引擎；分组开关优先于单个勾选。</p>
    </section>
  );
}
