import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  FlaskConical,
  GitFork,
  Lightbulb,
  Sigma,
  Sparkles,
} from 'lucide-react';
import { ComponentModuleMeta, QWEN2VL_MODULES } from '../data/qwen2vlSpecs';

interface ModulePageShellProps {
  meta: ComponentModuleMeta;
  architectureDiagram: React.ReactNode;
  layer1Intuition: React.ReactNode;
  layer2Math: React.ReactNode;
  layer3Widget: React.ReactNode;
  layer4Code: React.ReactNode;
  spatialLens: string[];
}

export const ModulePageShell: React.FC<ModulePageShellProps> = ({
  meta,
  architectureDiagram,
  layer1Intuition,
  layer2Math,
  layer3Widget,
  layer4Code,
  spatialLens,
}) => {
  const idx = QWEN2VL_MODULES.findIndex((m) => m.id === meta.id);
  const prevMod = idx > 0 ? QWEN2VL_MODULES[idx - 1] : null;
  const nextMod = idx < QWEN2VL_MODULES.length - 1 ? QWEN2VL_MODULES[idx + 1] : null;

  const modalityBadge =
    meta.modality === 'vision'
      ? { label: '视觉通路 · Vision', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300/60 dark:border-amber-500/30' }
      : meta.modality === 'fusion'
        ? { label: '跨模态融合 · Bridge', cls: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-300/60 dark:border-violet-500/30' }
        : { label: '语言主干 · LLM', cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-300/60 dark:border-sky-500/30' };

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link
          to="/qwen2-vl"
          className="inline-flex items-center gap-1.5 font-medium hover:text-indigo-600 dark:hover:text-indigo-400"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>返回 Qwen2-VL 全景架构图</span>
        </Link>
        <span className="font-mono">
          {meta.sourceFile} · <strong className="text-slate-700 dark:text-slate-200">{meta.sourceClass}</strong>
        </span>
      </div>

      {/* Hero Title */}
      <header className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-slate-900 px-2.5 py-0.5 font-mono text-xs font-bold text-white dark:bg-white dark:text-slate-950">
            Module {String(meta.index).padStart(2, '0')} / 10
          </span>
          <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${modalityBadge.cls}`}>
            {modalityBadge.label}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{meta.title}</h1>
        <p className="mt-1 font-mono text-xs text-slate-400 sm:text-sm">{meta.enTitle}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {meta.shortDesc}
        </p>
      </header>

      {/* Module Architecture Blueprint (Transformer Paper Style) */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900/10 text-slate-700 dark:bg-slate-100/10 dark:text-slate-200">
            <GitFork className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Architecture Blueprint · Transformer Paper Style
            </div>
            <h2 className="text-lg font-bold">模块内部架构图（自底向上数据流）</h2>
          </div>
        </div>
        {architectureDiagram}
      </section>

      {/* Layer 1: Intuition */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Layer 01 · Intuition & Design Why
            </div>
            <h2 className="text-lg font-bold">直观理解：它在干什么？为什么这么设计？</h2>
          </div>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {layer1Intuition}
        </div>
      </section>

      {/* Layer 2: Formulas & Concrete Hand Example */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
            <Sigma className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Layer 02 · Math & Worked Example
            </div>
            <h2 className="text-lg font-bold">数学公式与小数字手算推演</h2>
          </div>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {layer2Math}
        </div>
      </section>

      {/* Layer 3: Interactive Micro-Widget */}
      <section className="rounded-2xl border-2 border-indigo-200/80 bg-white p-6 shadow-sm dark:border-indigo-500/30 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-600 dark:text-violet-400">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-violet-500">
              Layer 03 · Interactive Micro-Lab
            </div>
            <h2 className="text-lg font-bold">动手交互实验</h2>
          </div>
        </div>
        {layer3Widget}
      </section>

      {/* Layer 4: Official Source Code + Spatial Reasoning Lens */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Layer 04 · Official HuggingFace Transformers Code
            </div>
            <h2 className="text-lg font-bold">官方 PyTorch 源码逐行对照</h2>
          </div>
        </div>
        {layer4Code}

        {/* Spatial Reasoning Lens */}
        <div className="mt-6 rounded-2xl border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 to-violet-50/60 p-5 dark:border-indigo-500/30 dark:from-indigo-950/40 dark:to-violet-950/30">
          <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-indigo-800 dark:text-indigo-200">
            <Sparkles className="h-4 w-4 text-indigo-500" />
            <span>空间推理科研视角（Spatial Reasoning Lens）</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-indigo-950/90 dark:text-indigo-100/90">
            {spatialLens.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Prev / Next Navigation */}
      <nav className="grid gap-3 pt-2 sm:grid-cols-2">
        {prevMod ? (
          <Link
            to={`/qwen2-vl/${prevMod.id}`}
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-[#0f172a]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400">上一模块</div>
              <div className="truncate text-sm font-bold">
                {String(prevMod.index).padStart(2, '0')}. {prevMod.title}
              </div>
            </div>
          </Link>
        ) : (
          <Link
            to="/qwen2-vl"
            className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-indigo-400 dark:border-slate-800 dark:bg-[#0f172a]"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">返回总览</div>
              <div className="text-sm font-bold">Qwen2-VL 全景架构图</div>
            </div>
          </Link>
        )}

        {nextMod ? (
          <Link
            to={`/qwen2-vl/${nextMod.id}`}
            className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-right transition hover:border-indigo-400 dark:border-slate-800 dark:bg-[#0f172a]"
          >
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400">下一模块</div>
              <div className="truncate text-sm font-bold">
                {String(nextMod.index).padStart(2, '0')}. {nextMod.title}
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-indigo-500" />
          </Link>
        ) : (
          <Link
            to="/qwen3-vl"
            className="flex items-center justify-end gap-3 rounded-2xl border border-violet-300 bg-violet-50/70 p-4 text-right transition hover:border-violet-500 dark:border-violet-500/40 dark:bg-violet-500/10"
          >
            <div>
              <div className="text-[11px] text-violet-500">下一章节</div>
              <div className="text-sm font-bold text-violet-900 dark:text-violet-200">
                Chapter 2 · Qwen3-VL 演进预告
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-violet-500" />
          </Link>
        )}
      </nav>
    </article>
  );
};
