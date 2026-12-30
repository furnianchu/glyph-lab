import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { EngineId, HistoryItem, LabSnapshot, ParamValue, Preset, SymbolGroup } from '../types';
import { ALL_SYMBOLS, SYMBOL_GROUPS } from '../core/pools';
import { initialSnapshot } from '../core/pipeline';
import { makeStep } from '../core/engines';
import { stripMarks } from '../core/unicode';

const HISTORY_LIMIT = 12;

export interface LabStore extends LabSnapshot {
  history: HistoryItem[];
  /** 输入区当前选中的文字，只用于选段预览，不持久化 */
  selection: string;
  setSelection: (value: string) => void;
  setText: (text: string) => void;
  setSeed: (seed: number) => void;
  setStripMarks: (value: boolean) => void;
  setTrialChar: (value: string) => void;
  setSymbols: (list: string[]) => void;
  toggleSymbol: (ch: string) => void;
  toggleGroup: (group: SymbolGroup) => void;
  addEngine: (id: EngineId) => void;
  removeStep: (uid: string) => void;
  moveStep: (uid: string, dir: -1 | 1) => void;
  toggleStep: (uid: string) => void;
  setParam: (uid: string, key: string, value: ParamValue) => void;
  loadPreset: (preset: Preset) => void;
  hydrate: (snapshot: Partial<LabSnapshot>) => void;
  clearText: () => void;
  restorePlain: () => void;
  reroll: () => void;
  reset: () => void;
  addHistory: (item: Omit<HistoryItem, 'id' | 'ts'>) => void;
  clearHistory: () => void;
}

export const useLabStore = create<LabStore>()(
  persist(
    (set) => ({
      ...initialSnapshot(),
      history: [],
      selection: '',

      setSelection: (selection) => set({ selection }),
      setText: (text) => set({ text }),
      setSeed: (seed) => set({ seed: Number.isFinite(seed) ? Math.trunc(seed) : 1 }),
      setStripMarks: (stripMarks) => set({ stripMarks }),
      setTrialChar: (trialChar) => set({ trialChar }),

      setSymbols: (symbols) => set({ symbols }),
      toggleSymbol: (ch) =>
        set((s) => ({
          symbols: s.symbols.includes(ch) ? s.symbols.filter((c) => c !== ch) : [...s.symbols, ch],
        })),
      toggleGroup: (group) =>
        set((s) => ({
          symbolGroups: s.symbolGroups.includes(group)
            ? s.symbolGroups.filter((g) => g !== group)
            : SYMBOL_GROUPS.filter((g) => s.symbolGroups.includes(g) || g === group),
        })),

      addEngine: (id) => set((s) => ({ steps: [...s.steps, makeStep(id)] })),
      removeStep: (uid) => set((s) => ({ steps: s.steps.filter((st) => st.uid !== uid) })),
      moveStep: (uid, dir) =>
        set((s) => {
          const i = s.steps.findIndex((st) => st.uid === uid);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= s.steps.length) return s;
          const steps = [...s.steps];
          [steps[i], steps[j]] = [steps[j], steps[i]];
          return { steps };
        }),
      toggleStep: (uid) =>
        set((s) => ({
          steps: s.steps.map((st) => (st.uid === uid ? { ...st, enabled: !st.enabled } : st)),
        })),
      setParam: (uid, key, value) =>
        set((s) => ({
          steps: s.steps.map((st) =>
            st.uid === uid ? { ...st, params: { ...st.params, [key]: value } } : st,
          ),
        })),

      loadPreset: (preset) =>
        set({
          text: preset.text,
          seed: preset.seed,
          steps: preset.steps.map((st) => makeStep(st.engine, st.params)),
          symbols: [...ALL_SYMBOLS],
          symbolGroups: [...SYMBOL_GROUPS],
          stripMarks: true,
        }),
      hydrate: (snapshot) =>
        set((s) => ({
          text: typeof snapshot.text === 'string' ? snapshot.text : s.text,
          seed: typeof snapshot.seed === 'number' ? snapshot.seed : s.seed,
          steps: Array.isArray(snapshot.steps) ? snapshot.steps : s.steps,
          symbols: Array.isArray(snapshot.symbols) ? snapshot.symbols : s.symbols,
          symbolGroups: Array.isArray(snapshot.symbolGroups)
            ? snapshot.symbolGroups
            : s.symbolGroups,
          stripMarks: typeof snapshot.stripMarks === 'boolean' ? snapshot.stripMarks : s.stripMarks,
          trialChar: typeof snapshot.trialChar === 'string' ? snapshot.trialChar : s.trialChar,
        })),
      clearText: () => set({ text: '' }),
      restorePlain: () => set((s) => ({ text: stripMarks(s.text) })),
      reroll: () => set({ seed: Math.floor(Math.random() * 999999) + 1 }),
      reset: () => set({ ...initialSnapshot(), history: [] }),

      addHistory: (item) =>
        set((s) => ({
          history: [
            {
              ...item,
              id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
              ts: Date.now(),
            },
            ...s.history,
          ].slice(0, HISTORY_LIMIT),
        })),
      clearHistory: () => set({ history: [] }),
    }),
    {
      name: 'glyph-lab:v1',
      version: 1,
      partialize: (s) => ({
        text: s.text,
        steps: s.steps,
        seed: s.seed,
        symbols: s.symbols,
        symbolGroups: s.symbolGroups,
        stripMarks: s.stripMarks,
        trialChar: s.trialChar,
        history: s.history,
      }),
    },
  ),
);
