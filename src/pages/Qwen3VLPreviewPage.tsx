import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Layers, Sparkles, Clock, Cpu, ScanLine } from 'lucide-react';

export const Qwen3VLPreviewPage: React.FC = () => {
  const deltas = [
    {
      title: 'Interleaved-MRoPE（交错多模态旋转位置编码）',
      icon: <Sparkles className="h-5 w-5 text-violet-500" />,
      from: 'Qwen2-VL 将 head_dim 按连续分块 [16, 24, 24] 切给 T/H/W，导致时间轴集中在高频段，长视频外推受限。',
      to: 'Qwen3-VL 将 T、H、W 坐标在全频谱上交错分配（Interleaved），使空间与时间维度均匀享有高/低频表征，长程时空推理更稳健。',
      spatialNote: '对多视角空间推理和长视频 3D 场景重建尤其关键，减少远距离空间坐标的相位衰减。',
    },
    {
      title: 'DeepStack（多层 ViT 特征深度融合）',
      icon: <Layers className="h-5 w-5 text-amber-500" />,
      from: 'Qwen2-VL 仅提取 ViT 最后一层输出送入 PatchMerger，底层几何边缘、小物体与密集文字细节在深层易被平滑。',
      to: 'Qwen3-VL 引入 DeepStack，从 ViT 浅/中/深多个层级抽取视觉特征并融合注入 LLM，兼顾低层几何纹理与高层语义。',
      spatialNote: '直接利好细粒度空间定位、微小物体计数和遮挡边缘判断。',
    },
    {
      title: 'Text-Timestamp Alignment（显式文本时间戳对齐）',
      icon: <Clock className="h-5 w-5 text-sky-500" />,
      from: 'Qwen2-VL / 2.5-VL 主要依赖隐式的 T-RoPE 位置偏移来感知视频帧间时间跨度。',
      to: 'Qwen3-VL 将视频帧直接与显式文本时间戳 Token 对齐，实现秒级精度的事件定位与视频“大海捞针”。',
      spatialNote: '在动态时空推理（如轨迹预测、先后遮挡关系）中显著提升时间锚定精度。',
    },
    {
      title: '256K 原生上下文 & Dense/MoE 双架构',
      icon: <Cpu className="h-5 w-5 text-emerald-500" />,
      from: 'Qwen2-VL 仅提供 Dense 架构（2B/7B/72B），原生上下文 32K。',
      to: 'Qwen3-VL 基于 Qwen3 语言主干（含 QK-Norm、Dense 与 MoE 变体），原生支持 256K 上下文并可扩展至 1M。',
      spatialNote: '单次前向可容纳超高分辨率全景图或数十个多视角 RGB 帧。',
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
        <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-700 dark:text-violet-300">
          Phase 2 · 即将完整构建
        </span>
      </div>

      <div className="rounded-3xl border border-violet-200/80 bg-white p-8 shadow-sm dark:border-violet-500/30 dark:bg-[#0f172a]">
        <div className="font-mono text-xs font-bold uppercase tracking-wider text-violet-500">
          Chapter 02 · Preview
        </div>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Qwen3-VL：从单层视觉投影迈向 DeepStack 与交错 M-RoPE
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          在吃透 Chapter 1 的 Qwen2-VL 之后，你会发现 Qwen3-VL 的三大核心升级几乎全部精准回应了 Qwen2-VL 的结构瓶颈。本章节已预留完整导航框架，第二阶段将同样拉取官方源码并构建可交互架构图与差异对比沙盒。
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {deltas.map((d) => (
          <div
            key={d.title}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]/90"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                {d.icon}
                <h2 className="text-base font-bold">{d.title}</h2>
              </div>
              <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Qwen2-VL 局限：</span>
                {d.from}
              </div>
              <div className="rounded-xl bg-violet-50/70 p-3 text-xs leading-relaxed text-violet-950 dark:bg-violet-500/10 dark:text-violet-200">
                <span className="font-semibold">Qwen3-VL 升级：</span>
                {d.to}
              </div>
            </div>
            <div className="mt-4 flex items-start gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              <ScanLine className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
              <span>
                <strong>空间推理视角：</strong>
                {d.spatialNote}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-100/70 p-6 dark:border-slate-800 dark:bg-slate-900/70">
        <div>
          <h3 className="text-base font-bold">建议先完整通关 Chapter 1 (Qwen2-VL)</h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            掌握 PatchMerger、2D-RoPE 和分块 M-RoPE 后，再对比 Qwen3-VL 的 DeepStack 与 Interleaved-MRoPE 会豁然开朗。
          </p>
        </div>
        <Link
          to="/qwen2-vl"
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          前往 Qwen2-VL 完整交互章节 →
        </Link>
      </div>
    </div>
  );
};
