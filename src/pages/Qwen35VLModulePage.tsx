import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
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
import { QWEN35VL_MODULES } from '../data/qwen35vlSpecs';
import { QWEN35VL_MODULE_CONTENTS } from '../data/qwen35vlModuleContents';
import { Qwen35ModuleDiagram } from '../components/Qwen35ModuleDiagrams';
import {
  Hybrid3to1Widget,
  GatedDeltaNetWidget,
  GatedAttentionWidget,
  Qwen35MoEWidget,
  MTPDecodeWidget,
} from '../components/widgets/Qwen35Widgets';

export const Qwen35VLModulePage: React.FC = () => {
  const { moduleId } = useParams<{ moduleId: string }>();
  const idx = QWEN35VL_MODULES.findIndex((m) => m.id === moduleId);
  const meta = idx >= 0 ? QWEN35VL_MODULES[idx] : null;

  if (!meta || !moduleId || !QWEN35VL_MODULE_CONTENTS[moduleId]) {
    return <Navigate to="/qwen3.5-vl" replace />;
  }

  const content = QWEN35VL_MODULE_CONTENTS[moduleId];
  const prevMod = idx > 0 ? QWEN35VL_MODULES[idx - 1] : null;
  const nextMod = idx < QWEN35VL_MODULES.length - 1 ? QWEN35VL_MODULES[idx + 1] : null;

  const widgetMap: Record<string, React.ReactNode> = {
    'hybrid-3to1': <Hybrid3to1Widget />,
    'gated-deltanet': <GatedDeltaNetWidget />,
    'gated-attention-partial-rope': <GatedAttentionWidget />,
    'shared-sparse-moe': <Qwen35MoEWidget />,
    'native-early-fusion-mtp': <MTPDecodeWidget />,
  };

  return (
    <article className="mx-auto max-w-4xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/qwen3.5-vl" className="inline-flex items-center gap-1.5 font-medium hover:text-cyan-600 dark:hover:text-cyan-400">
          <Compass className="h-3.5 w-3.5" />
          <span>返回 Qwen3.5-VL 全景架构图</span>
        </Link>
        <span className="font-mono">
          {meta.sourceFile} · <strong className="text-slate-700 dark:text-slate-200">{meta.sourceClass}</strong>
        </span>
      </div>

      <header className="rounded-3xl border border-cyan-200/80 bg-white p-6 shadow-sm sm:p-8 dark:border-cyan-500/30 dark:bg-[#0f172a]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-cyan-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
            Qwen3.5-VL · Module 0{meta.index} / 05
          </span>
          <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-300">
            {meta.badge}
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{meta.title}</h1>
        <p className="mt-1 font-mono text-xs text-slate-400 sm:text-sm">{meta.enTitle}</p>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{meta.shortDesc}</p>
      </header>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
            <GitFork className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Architecture Blueprint · Transformer Paper Style
            </div>
            <h2 className="text-lg font-bold">模块内部架构图</h2>
          </div>
        </div>
        <Qwen35ModuleDiagram moduleId={moduleId} />
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Layer 01 · Intuition &amp; Qwen3 → Qwen3.5 Breakthrough
            </div>
            <h2 className="text-lg font-bold">直观理解：革新了什么？为什么这么设计？</h2>
          </div>
        </div>
        {content.layer1Intuition}
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
            <Sigma className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Layer 02 · Math &amp; Formulation
            </div>
            <h2 className="text-lg font-bold">数学公式与复杂度推导</h2>
          </div>
        </div>
        <div className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {content.layer2Math}
        </div>
      </section>

      <section className="rounded-2xl border-2 border-cyan-200/80 bg-white p-6 shadow-sm dark:border-cyan-500/30 dark:bg-[#0f172a]">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
            <FlaskConical className="h-4 w-4" />
          </div>
          <div>
            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-cyan-600">
              Layer 03 · Interactive Micro-Lab
            </div>
            <h2 className="text-lg font-bold">动手交互实验</h2>
          </div>
        </div>
        {widgetMap[moduleId]}
      </section>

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
        {content.layer4Code}

        <div className="mt-6 rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50/80 to-indigo-50/60 p-5 dark:border-cyan-500/30 dark:from-cyan-950/40 dark:to-indigo-950/30">
          <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-cyan-800 dark:text-cyan-200">
            <Sparkles className="h-4 w-4 text-cyan-500" />
            <span>空间推理科研视角（Spatial Reasoning Lens）</span>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-cyan-950/90 dark:text-cyan-100/90">
            {content.spatialLens.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <BookOpen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <nav className="grid gap-3 pt-2 sm:grid-cols-2">
        {prevMod ? (
          <Link to={`/qwen3.5-vl/${prevMod.id}`} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-cyan-400 dark:border-slate-800 dark:bg-[#0f172a]">
            <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" />
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400">上一模块</div>
              <div className="truncate text-sm font-bold">0{prevMod.index}. {prevMod.title}</div>
            </div>
          </Link>
        ) : (
          <Link to="/qwen3.5-vl" className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 transition hover:border-cyan-400 dark:border-slate-800 dark:bg-[#0f172a]">
            <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">返回总览</div>
              <div className="text-sm font-bold">Qwen3.5-VL 全景架构图</div>
            </div>
          </Link>
        )}
        {nextMod ? (
          <Link to={`/qwen3.5-vl/${nextMod.id}`} className="flex items-center justify-end gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 text-right transition hover:border-cyan-400 dark:border-slate-800 dark:bg-[#0f172a]">
            <div className="min-w-0">
              <div className="text-[11px] text-slate-400">下一模块</div>
              <div className="truncate text-sm font-bold">0{nextMod.index}. {nextMod.title}</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-cyan-500" />
          </Link>
        ) : (
          <Link to="/" className="flex items-center justify-end gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4 text-right transition hover:border-emerald-500 dark:border-emerald-500/40 dark:bg-emerald-500/10">
            <div>
              <div className="text-[11px] text-emerald-600">全三代通关</div>
              <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">返回三代演进总览首页</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-emerald-500" />
          </Link>
        )}
      </nav>
    </article>
  );
};
