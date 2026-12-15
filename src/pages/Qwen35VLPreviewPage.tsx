import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Cpu, Zap, Layers, Network } from 'lucide-react';

export const Qwen35VLPreviewPage: React.FC = () => {
  const pillars = [
    {
      title: '3:1 混合注意力：Gated DeltaNet + Full Gated Attention',
      icon: <Zap className="h-5 w-5 text-cyan-500" />,
      desc: '打破纯 Transformer 的 O(L²) 复杂度瓶颈：每 4 层中有 3 层使用基于 Delta Rule 门控状态更新的线性注意力（Gated DeltaNet），仅 1 层保留全注意力作为全局锚点。',
      impact: '高分辨率图像与超长视频的 KV Cache 显存占用大幅下降，推理吞吐成倍提升。',
    },
    {
      title: '原生早期融合（Native Early Fusion）',
      icon: <Layers className="h-5 w-5 text-emerald-500" />,
      desc: '不再是「先训纯文本 LLM 再外挂 ViT 适配器」的后期拼接范式，而是从底层预训练阶段就将视觉与文本 Token 纳入统一的早期融合架构。',
      impact: '大幅缩窄跨模态表征鸿沟，复杂空间推理、GUI 操作与视觉编程能力质变。',
    },
    {
      title: '超大规模稀疏 MoE（如 397B-A17B）',
      icon: <Network className="h-5 w-5 text-indigo-500" />,
      desc: '将混合注意力主干与稀疏专家混合前馈网络（Sparse MoE）结合，每个 Token 仅激活极小比例专家参数（如 397B 总参数仅激活 17B）。',
      impact: '兼具超大模型世界知识与轻量级推理延迟，更适合端到端多模态智能体。',
    },
    {
      title: '百万级上下文与全模态扩展',
      icon: <Cpu className="h-5 w-5 text-amber-500" />,
      desc: '借助线性循环状态矩阵 S 与稀疏路由，原生支持 264K+ 上下文并平滑扩展至 1M Token，支撑长视频、多视角三维场景流与音视频统一处理。',
      impact: '为具身智能与长时序空间记忆（Spatial Memory）提供底层架构基石。',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 dark:text-slate-400"
        >
          <ArrowLeft className="h-4 w-4" /> 返回演进总览
        </Link>
        <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-700 dark:text-cyan-300">
          Phase 3 · 架构演进预告
        </span>
      </div>

      <div className="rounded-3xl border border-cyan-200/80 bg-white p-8 shadow-sm dark:border-cyan-500/30 dark:bg-[#0f172a]">
        <div className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-500">
          Chapter 03 · Preview
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Qwen3.5-VL：混合线性注意力与原生多模态时代
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          当纯 Softmax 注意力在高分辨率多图和长视频上撞上 KV Cache 显存墙，Qwen3.5 迈出了颠覆性一步：用 3:1 的 Gated DeltaNet 混合注意力 + 稀疏 MoE + 原生早期融合重构整个多模态底座。第三阶段我们将深入拆解 Delta Rule 状态更新矩阵与混合层数据流。
        </p>
      </div>

      {/* Visual 3:1 Pattern Strip */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]/90">
        <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Qwen3.5 典型 3:1 混合层排布示意
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {['Layer 4k+1', 'Layer 4k+2', 'Layer 4k+3', 'Layer 4k+4'].map((label, idx) => {
            const isFull = idx === 3;
            return (
              <div
                key={label}
                className={`rounded-xl border p-4 text-center ${
                  isFull
                    ? 'border-indigo-400 bg-indigo-50 text-indigo-900 dark:border-indigo-500/60 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'border-cyan-300 bg-cyan-50/70 text-cyan-900 dark:border-cyan-500/40 dark:bg-cyan-500/10 dark:text-cyan-200'
                }`}
              >
                <div className="font-mono text-[11px] opacity-70">{label}</div>
                <div className="mt-1 text-sm font-bold">
                  {isFull ? 'Full Gated Attention' : 'Gated DeltaNet'}
                </div>
                <div className="mt-1 text-[11px] opacity-80">
                  {isFull ? 'O(L²) 全局检索锚点' : 'O(L) 固定状态矩阵 S'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {pillars.map((p) => (
          <div
            key={p.title}
            className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]/90"
          >
            <div className="mb-3 flex items-center gap-2.5">
              {p.icon}
              <h2 className="text-base font-bold">{p.title}</h2>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">{p.desc}</p>
            <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-300">
              <strong>核心收益：</strong> {p.impact}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
