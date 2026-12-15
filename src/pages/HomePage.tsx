import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Box,
  Compass,
  Cpu,
  GitBranch,
  Layers,
  ScanEye,
  Sparkles,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { QWEN2VL_MODULES } from '../data/qwen2vlSpecs';

export const HomePage: React.FC = () => {
  const generations = [
    {
      chapter: 'Chapter 01',
      name: 'Qwen2-VL',
      year: '2024.09 · arXiv:2409.12191',
      status: 'complete',
      path: '/qwen2-vl',
      tagline: '奠定动态分辨率与三维位置编码的现代 VLM 范式',
      accent: 'from-amber-500 via-violet-500 to-sky-500',
      border: 'border-indigo-300 dark:border-indigo-500/50',
      highlights: [
        'Naive Dynamic Resolution：任意分辨率不裁切、按 28 像素对齐',
        '共享 675M ViT + 轴向 2D-RoPE + 3D Conv 统一图/视频',
        '2×2 PatchMerger 空间压缩（Token 数立减 4 倍）',
        'M-RoPE 三维旋转位置编码（[16, 24, 24] 分段 T/H/W）',
      ],
    },
    {
      chapter: 'Chapter 02',
      name: 'Qwen3-VL',
      year: '2025 · 细粒度视觉与长视频升级',
      status: 'complete',
      path: '/qwen3-vl',
      tagline: 'DeepStack 多层注入 + Interleaved-MRoPE + Dense/MoE 双主干',
      accent: 'from-violet-500 to-fuchsia-500',
      border: 'border-violet-300 dark:border-violet-500/50',
      highlights: [
        'Patch16（32px 对齐）Token 直降 23%，27层 ViT 融合 48×48 插值绝对位置 + 2D-RoPE',
        'DeepStack：抽取 ViT 第 [8,16,24] 层经独立 Merger 原位残差注入 LLM 前 3 层',
        'Interleaved-MRoPE [24,20,20]：前 60 对按 T-H-W 全频谱交错，base=5M',
        '显式文本时间戳对齐视频 + QK-Norm + 256K 上下文 + 128 专家 Top-8 MoE',
      ],
    },
    {
      chapter: 'Chapter 03',
      name: 'Qwen3.5-VL',
      year: '2026 · 原生多模态与 3:1 混合线性注意力',
      status: 'complete',
      path: '/qwen3.5-vl',
      tagline: 'Gated DeltaNet 3:1 混合注意力 + Shared/512 MoE + 原生早期融合',
      accent: 'from-cyan-500 to-emerald-500',
      border: 'border-cyan-300 dark:border-cyan-500/50',
      highlights: [
        '3:1 混合注意力：75% Gated DeltaNet 固定状态 S + 25% Full Gated Attention (256d)',
        'Output Gate 消灭 Attention Sink + 25% Partial M-RoPE [11,11,10] (θ=10M) + 75% NoPE',
        'Shared Expert + 256/512 超细粒度路由 MoE（35B-A3B / 397B-A17B）',
        '原生早期融合 (deepstack=[]) + 248,320 扩容词表 + 内置 MTP 多词预测',
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-14">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-8 shadow-sm sm:p-12 dark:border-slate-800 dark:bg-[#0f172a]/80">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gradient-to-br from-amber-400/20 via-violet-500/20 to-sky-500/20 blur-3xl" />
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>专为多模态初学者 & 空间推理方向研究生打造的可视化教科书</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl sm:leading-[1.15] dark:text-white">
            看懂 <span className="bg-gradient-to-r from-amber-500 via-violet-500 to-sky-500 bg-clip-text text-transparent">Qwen-VL</span> 三代架构演进与每一个张量的旅程
          </h1>
          <p className="text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            从原始像素 <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm dark:bg-slate-800">(3, H, W)</code> 出发，亲眼追踪它如何经过动态缩放、3D 卷积切块、2D-RoPE 视觉编码、2×2 PatchMerger 压缩、M-RoPE 三维坐标注入，最终在 Qwen2 解码器的 28 层 GQA 与 SwiGLU 中推理出「红杯子在笔记本电脑的左前方」。
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to="/qwen2-vl"
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-400 dark:hover:text-white"
            >
              <Compass className="h-4 w-4" />
              <span>开始学习 Chapter 1: Qwen2-VL</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/qwen2-vl/mrope"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Box className="h-4 w-4 text-violet-500" />
              <span>直达核心：M-RoPE 交互实验</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Three Generations Cards */}
      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
              <GitBranch className="h-6 w-6 text-indigo-500" />
              <span>三代模型演进路线图</span>
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              系统掌握每一代核心痛点与架构创新，第一阶段已完整交付 Qwen2-VL 全景交互图与 10 大组件深度子页。
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {generations.map((gen) => (
            <div
              key={gen.name}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:bg-[#0f172a]/90 ${gen.border}`}
            >
              <div>
                <div className={`mb-4 h-1.5 w-16 rounded-full bg-gradient-to-r ${gen.accent}`} />
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-400">
                    {gen.chapter}
                  </span>
                  {gen.status === 'complete' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> 已完整上线
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" /> 架构预告页
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight">{gen.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-slate-400">{gen.year}</p>
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {gen.tagline}
                </p>
                <ul className="mt-4 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {gen.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link
                  to={gen.path}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    gen.status === 'complete'
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{gen.status === 'complete' ? `进入 ${gen.name} 交互课堂` : '查看架构演进预告'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Evolution Comparison Matrix */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0f172a]/90">
        <div className="border-b border-slate-200/80 px-6 py-4 dark:border-slate-800">
          <h2 className="text-lg font-bold">三代核心架构演进对照表</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            从视觉编码、位置编码、跨模态融合到注意力机制，一眼看清每一代究竟改了什么。
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3 font-semibold">架构维度</th>
                <th className="px-6 py-3 font-semibold text-indigo-600 dark:text-indigo-400">Qwen2-VL (2024)</th>
                <th className="px-6 py-3 font-semibold text-violet-600 dark:text-violet-400">Qwen3-VL (2025)</th>
                <th className="px-6 py-3 font-semibold text-cyan-600 dark:text-cyan-400">Qwen3.5-VL (2026)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-xs sm:text-sm dark:divide-slate-800">
              <tr>
                <td className="px-6 py-3.5 font-semibold">分辨率处理</td>
                <td className="px-6 py-3.5">Naive Dynamic Resolution (28px 对齐)</td>
                <td className="px-6 py-3.5">动态分辨率增强 + 更精细空间对齐</td>
                <td className="px-6 py-3.5">原生早期融合多模态视觉 Token 化</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold">视觉→语言特征融合</td>
                <td className="px-6 py-3.5">仅取 ViT 末层 + 2×2 PatchMerger MLP</td>
                <td className="px-6 py-3.5"><strong>DeepStack</strong>：融合 ViT 多层特征</td>
                <td className="px-6 py-3.5"><strong>Early Fusion</strong>：底层联合预训练</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold">多模态位置编码</td>
                <td className="px-6 py-3.5">分块 <strong>M-RoPE</strong> ([16, 24, 24])</td>
                <td className="px-6 py-3.5"><strong>Interleaved-MRoPE</strong>（全频谱交错）</td>
                <td className="px-6 py-3.5">适配混合线性/全局注意力的多模态位置编码</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold">视频时间对齐</td>
                <td className="px-6 py-3.5">隐式时间步 T-RoPE (stride=2 帧)</td>
                <td className="px-6 py-3.5"><strong>Text-Timestamp Alignment</strong>（显式时间戳）</td>
                <td className="px-6 py-3.5">超长视频流式状态记忆</td>
              </tr>
              <tr>
                <td className="px-6 py-3.5 font-semibold">LLM 注意力主干</td>
                <td className="px-6 py-3.5">纯 Dense Transformer + GQA (带 QKV Bias)</td>
                <td className="px-6 py-3.5">Dense & MoE 双线 + QK-Norm + 256K 上下文</td>
                <td className="px-6 py-3.5"><strong>3:1 混合架构</strong>（75% Gated DeltaNet + 25% Full Attention）+ 稀疏 MoE</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick jump to Qwen2-VL 10 modules */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold">
              <Layers className="h-5 w-5 text-amber-500" />
              <span>Chapter 1 · Qwen2-VL 十大细粒度组件导航</span>
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              每个子页面均包含：直观类比 → 数学公式与手算小例 → 交互微实验 → 官方 PyTorch 源码对照 + 空间推理视角。
            </p>
          </div>
          <Link
            to="/qwen2-vl"
            className="hidden text-sm font-semibold text-indigo-600 hover:underline sm:inline dark:text-indigo-400"
          >
            先看全景架构图 →
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QWEN2VL_MODULES.map((m) => {
            const badgeColor =
              m.modality === 'vision'
                ? 'border-amber-200 bg-amber-50/60 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                : m.modality === 'fusion'
                  ? 'border-violet-200 bg-violet-50/60 text-violet-800 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300'
                  : 'border-sky-200 bg-sky-50/60 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300';
            return (
              <Link
                key={m.id}
                to={`/qwen2-vl/${m.id}`}
                className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-indigo-400 hover:shadow-sm dark:border-slate-800 dark:bg-[#0f172a]/90 dark:hover:border-indigo-500"
              >
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      #{String(m.index).padStart(2, '0')}
                    </span>
                    <span className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${badgeColor}`}>
                      {m.modality === 'vision' ? '视觉' : m.modality === 'fusion' ? '融合' : '语言'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                    {m.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {m.shortDesc}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-slate-400">
                  <span className="truncate">{m.sourceClass}</span>
                  <ArrowRight className="h-3 w-3 shrink-0 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why Spatial Reasoning Needs Architecture Mastery */}
      <section className="grid gap-4 rounded-2xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/70 p-6 sm:grid-cols-3 dark:border-indigo-500/20 dark:from-indigo-950/40 dark:via-[#0f172a] dark:to-violet-950/30">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-indigo-700 dark:text-indigo-300">
            <ScanEye className="h-4 w-4" />
            <span>几何保真度从哪来？</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            空间推理最怕图像被强行拉伸或裁切。理解 <code>smart_resize</code> 与 <code>PatchMerger</code>，你就能精确控制实验中的 <code>min_pixels/max_pixels</code> 与空间分辨率上限。
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-violet-700 dark:text-violet-300">
            <BookOpen className="h-4 w-4" />
            <span>模型如何感知「上下左右」？</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            ViT 的轴向 2D-RoPE 与 LLM 的三维 M-RoPE 是空间坐标的数学载体。看懂它们的旋转矩阵和频段分配，才能设计更好的空间位置注入或微调策略。
          </p>
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-sky-700 dark:text-sky-300">
            <Cpu className="h-4 w-4" />
            <span>训练显存瓶颈在哪？</span>
          </div>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            高分辨率图像或多视角视频会让视觉 Token 数飙升。通过张量沙盒提前算清 <code>L</code>、<code>KV Cache</code> 和 LoRA 目标层，调参不再盲人摸象。
          </p>
        </div>
      </section>
    </div>
  );
};
