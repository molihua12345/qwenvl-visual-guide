import React from 'react';
import { AlertTriangle, CheckCircle2, BookmarkCheck } from 'lucide-react';

export interface WalkthroughStep {
  step: number;
  title: string;
  desc: string;
  visual: React.ReactNode;
}

interface IntuitionGuideProps {
  analogyTitle: string;
  analogyBody: string;
  oldWayTitle: string;
  oldWayDesc: string;
  qwenWayTitle: string;
  qwenWayDesc: string;
  steps: WalkthroughStep[];
  takeaway: string;
}

export const IntuitionGuide: React.FC<IntuitionGuideProps> = ({
  analogyTitle,
  analogyBody,
  oldWayTitle,
  oldWayDesc,
  qwenWayTitle,
  qwenWayDesc,
  steps,
  takeaway,
}) => {
  return (
    <div className="space-y-6">
      {/* Analogy Lead */}
      <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4 dark:border-amber-500/25 dark:bg-amber-950/25">
        <div className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
          核心直觉 · {analogyTitle}
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
          {analogyBody}
        </p>
      </div>

      {/* Why Designed This Way: Old vs Qwen2-VL */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-4 dark:border-rose-500/25 dark:bg-rose-950/20">
          <div className="flex items-center gap-1.5 text-xs font-bold text-rose-700 dark:text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>为什么不能用传统做法？· {oldWayTitle}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {oldWayDesc}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-500/25 dark:bg-emerald-950/20">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Qwen2-VL 的破局设计 · {qwenWayTitle}</span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {qwenWayDesc}
          </p>
        </div>
      </div>

      {/* Step-by-step Concrete Visual Walkthrough */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
            跟着真实案例（640×480 桌面空间推理），一步步看懂内部发生了什么：
          </h3>
        </div>

        <div className="relative space-y-4 pl-0 sm:pl-2">
          {steps.map((s, idx) => (
            <div
              key={s.step}
              className="relative rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-indigo-500/50"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 font-mono text-xs font-bold text-white shadow-sm">
                  {s.step}
                </div>
                <div className="min-w-0 flex-1 space-y-2.5">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {s.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {s.desc}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-[#0c1322]">
                    {s.visual}
                  </div>
                </div>
              </div>
              {idx < steps.length - 1 && (
                <div className="mt-2 flex justify-center text-xs font-bold text-indigo-400">
                  ↓
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Takeaway Box */}
      <div className="flex items-start gap-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-4 py-3 text-xs leading-relaxed text-indigo-950 dark:border-indigo-500/30 dark:bg-indigo-950/30 dark:text-indigo-200">
        <BookmarkCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
        <span>
          <strong>初学者一句话速记：</strong>
          {takeaway}
        </span>
      </div>
    </div>
  );
};
