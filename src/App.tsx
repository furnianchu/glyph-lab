import { useContext, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { EngineChain } from './components/EngineChain';
import { SymbolLab } from './components/SymbolLab';
import { Preview } from './components/Preview';
import { ToastContext } from './components/toast-context';
import { useLabStore } from './store/useLabStore';
import { readSharePayload } from './utils/exporters';

export default function App() {
  const notify = useContext(ToastContext);
  const hydrate = useLabStore((s) => s.hydrate);

  useEffect(() => {
    const payload = readSharePayload();
    if (payload) {
      hydrate(payload);
      notify('已从分享链接载入配方');
    }
  }, [hydrate, notify]);

  return (
    <div className="app">
      <Header />
      <main className="layout">
        <div className="col col-left">
          <Sidebar />
        </div>
        <div className="col col-mid">
          <EngineChain />
          <SymbolLab />
        </div>
        <div className="col col-right">
          <Preview />
        </div>
      </main>
      <footer className="site-footer">
        <span>Glyph Lab v0.1.0 · MITNC-1.0 · NO CLAUDE</span>
        <span>组合符属于 Unicode \p{'{M}'}，剥离它们即可还原原文；不同系统字体渲染略有差异</span>
      </footer>
    </div>
  );
}
