import { useContext } from 'react';
import type { LabSnapshot } from '../types';
import { analyse } from '../core/unicode';
import { runPipeline, runSelection } from '../core/pipeline';
import { useLabStore } from '../store/useLabStore';
import { buildShareUrl, copyText, downloadText, exportPng } from '../utils/exporters';
import { ToastContext } from './toast-context';
import { SectionTitle } from './ui';

export function Preview() {
  const notify = useContext(ToastContext);
  const state = useLabStore();
  const snap: LabSnapshot = {
    text: state.text,
    steps: state.steps,
    seed: state.seed,
    symbols: state.symbols,
    symbolGroups: state.symbolGroups,
    stripMarks: state.stripMarks,
    trialChar: state.trialChar,
  };

  const result = runPipeline(snap);
  const stats = analyse(result);
  const selection = state.selection;
  const selected = selection ? runSelection(snap, selection, selection.length * 7) : '';

  const record = (label: string) => {
    if (!state.text) return;
    state.addHistory({ text: state.text, result, label });
  };

  const onCopy = async () => {
    if (!result) return notify('先写点字');
    const ok = await copyText(result);
    notify(ok ? '已复制到剪贴板' : '复制失败，请手动选中预览');
    if (ok) record('复制');
  };

  const onDownload = () => {
    if (!result) return notify('先写点字');
    downloadText(result);
    record('TXT');
    notify('已下载 .txt');
  };

  const onPng = async () => {
    if (!result) return notify('先写点字');
    const ok = await exportPng(result);
    notify(ok ? '已导出 PNG' : '导出失败，可改用 TXT');
    if (ok) record('PNG');
  };

  const onShare = async () => {
    const url = buildShareUrl(snap);
    const ok = await copyText(url);
    notify(ok ? '分享链接已复制' : '复制失败，请手动复制地址栏');
    if (ok) record('链接');
  };

  return (
    <section className="card preview-card">
      <SectionTitle
        title="④ 实时预览"
        hint={`${state.steps.filter((s) => s.enabled).length} 个引擎生效`}
      />

      <div className={'preview' + (result ? '' : ' empty')}>
        {result || '左边写点字，这里就会长出毛来～'}
      </div>

      <div className="stats">
        <span>
          可见字符 <b>{stats.visible}</b>
        </span>
        <span>
          组合符 <b>{stats.marks}</b>
        </span>
        <span>
          膨胀 <b>{stats.ratio.toFixed(1)}×</b>
        </span>
      </div>

      {selection && (
        <div className="selection-preview">
          <div className="selection-label">仅看选中片段 · {Array.from(selection).length} 字</div>
          <div className="selection-box">{selected}</div>
        </div>
      )}

      <div className="export-grid">
        <button className="btn primary" onClick={onCopy}>
          复制结果
        </button>
        <button className="btn" onClick={onDownload}>
          下载 .txt
        </button>
        <button className="btn" onClick={onPng}>
          导出 PNG
        </button>
        <button className="btn" onClick={onShare}>
          分享链接
        </button>
      </div>

      <p className="note">
        分享链接把原文、引擎链、参数、种子与符号集编码进
        URL，对方打开即可复现同一版效果；除此之外所有数据只留在本机。
      </p>
    </section>
  );
}
