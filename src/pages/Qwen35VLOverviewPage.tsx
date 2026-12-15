import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Cpu, Layers, Sliders, Zap } from 'lucide-react';
import {
  computeQwen35Memory,
  QWEN35_VL_CONFIGS,
  QWEN35VL_MODULES,
  Qwen35ModelSize,
} from '../data/qwen35vlSpecs';
import { Qwen35VLPaperDiagram } from '../components/Qwen35VLPaperDiagram';

export const Qwen35VLOverviewPage: React.FC = () => {
  const [modelSize, setModelSize] = useState<Qwen35ModelSize>('35B-A3B');
  const [seqLen, setSeqLen] = useState<number>(65536); // 64K default to showcase memory savings!
  const [activeModuleIdx, setActiveModuleIdx] = useState<number>(2);

  const mem = useMemo(() => computeQwen35Memory(modelSize, seqLen), [modelSize, seqLen]);
  const activeMod = QWEN35VL_MODULES.find((m) => m.index === activeModuleIdx) ?? QWEN35VL_MODULES[1];

  const comparisons: Record<number, { qwen3: string; qwen35: string; spatialTip: string }> = {
    1: {
      qwen3: '100% 全注意力层，每层都要维护随序列长度线性增长的 KV Cache，超长多视角视频显存吃紧。',
      qwen35: `3:1 混合架构（${mem.config.numLinearLayers} 层 Gated DeltaNet + ${mem.config.numFullAttnLayers} 层 Full Gated Attention），在 64K~256K 长序列下显存直降 ~${mem.memorySavedPct.toFixed(0)}%。`,
      spatialTip: '可以轻松在单机吞下几十个视角或超长环绕视频的空间流，不再被 KV Cache OOM 拦路。',
    },
    2: {
      qwen3: '无线性状态层，依赖 Softmax 注意力完成全部跨 Token 聚合。',
      qwen35: `Gated DeltaNet 使用短卷积 Conv1d(k=4) + 固定大小 FP32 循环状态矩阵 S (${mem.config.linearNumVHeads}×128×128)，通过遗忘门 α 与写入步长 β 执行 Delta Rule 增量更新。`,
      spatialTip: '固定大小的状态矩阵 S 像一个「持续更新的 3D 空间工作记忆」，边看视频流边压缩记住场景布局。',
    },
    3: {
      qwen3: 'head_dim=128，全维度旋转 Interleaved-MRoPE [24,20,20]，无输出门控。',
      qwen35: 'head_dim 翻倍至 256，引入 Sigmoid Output Gate 消除 Attention Sink；仅前 25%(64维) 做 [11,11,10] 交错 M-RoPE (θ=10M)，后 75%(192维) 纯 NoPE 强化超长外推。',
      spatialTip: '消除 Attention Sink 后，视觉注意力分布更干净，不再把大量无意义权重浪费在开头系统提示词上！',
    },
    4: {
      qwen3: 'MoE 变体采用 128 专家 Top-8 路由，无常驻共享专家。',
      qwen35: 'MoE 升级为 256 选 8（35B-A3B）或 512 选 10（397B-A17B）超细粒度路由，并增加 1 个常驻 Shared Expert 兜底通用跨模态能力！',
      spatialTip: 'Shared Expert 稳定承接基础几何与语言语法，512 个细粒度路由专家专精复杂空间推理与工具调用。',
    },
    5: {
      qwen3: '词表 151,936；借助 DeepStack 在 LLM 前 3 层额外补注 ViT 中间层特征。',
      qwen35: '原生早期融合联合预训练（deepstack_visual_indexes=[]，架构更干净），词表扩至 248,320，内置 MTP (Multi-Token Prediction) 加速投机解码！',
      spatialTip: '原生早期融合消除了后期拼装的跨模态鸿沟，视觉坐标与语言空间推理从底层表征就长在一起。',
    },
  };

  const info = comparisons[activeModuleIdx];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header + Model Switcher */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-cyan-200/80 bg-white p-6 shadow-sm lg:flex-row lg:items-center dark:border-cyan-500/30 dark:bg-[#0f172a]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-cyan-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
              Chapter 03
            </span>
            <span className="font-mono text-xs text-slate-400">
              Official Verified · transformers modeling_qwen3_5.py
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Qwen3.5-VL：3:1 混合线性注意力与原生多模态时代
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            打破纯 Transformer 的 O(L²) 显存墙：<strong>75% Gated DeltaNet</strong> + <strong>25% Full Gated Attention</strong> + <strong>Shared/Routed MoE</strong> + <strong>248K 词表与 MTP</strong>。
          </p>
        </div>

        <div className="flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
          {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => (
            <button
              key={sz}
              onClick={() => setModelSize(sz)}
              className={`rounded-lg px-2.5 py-1.5 transition ${
                modelSize === sz
                  ? 'bg-white text-cyan-700 shadow-sm dark:bg-cyan-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Live Long-Context Memory Wall Sandbox */}
      <section className="rounded-2xl border border-cyan-200/80 bg-white p-6 shadow-sm dark:border-cyan-500/30 dark:bg-[#0f172a]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Sliders className="h-4 w-4 text-cyan-500" />
              <span>长上下文显存墙对比沙盒：Qwen3.5 3:1 混合显存 vs 纯 Transformer KV Cache</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              拖动上下文长度 L（从 4K 到 256K），直观感受 75% Gated DeltaNet 固定状态矩阵 S 带来的惊人显存节省！
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[4096, 32768, 65536, 131072, 262144].map((preset) => (
              <button
                key={preset}
                onClick={() => setSeqLen(preset)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
                  seqLen === preset
                    ? 'border-cyan-500 bg-cyan-50 text-cyan-700 dark:bg-cyan-500/20 dark:text-cyan-300'
                    : 'border-slate-200 text-slate-500 dark:border-slate-700'
                }`}
              >
                {preset >= 1024 ? `${preset / 1024}K` : preset}
              </button>
            ))}
          </div>
        </div>

        <label className="mb-4 block space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>当前多模态序列长度 L（高分辨率多图 / 长视频）</span>
            <span className="font-mono text-cyan-600 dark:text-cyan-400">{seqLen.toLocaleString()} Tokens</span>
          </div>
          <input
            type="range"
            min={4096}
            max={262144}
            step={4096}
            value={seqLen}
            onChange={(e) => setSeqLen(Number(e.target.value))}
            className="w-full accent-cyan-600"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl bg-cyan-50/70 p-3.5 dark:bg-cyan-950/35">
            <div className="text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
              DeltaNet 固定状态 S ({mem.config.numLinearLayers}层)
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-cyan-700 dark:text-cyan-300">
              {mem.deltaNetStateMB.toFixed(1)} MB
            </div>
            <div className="text-[10px] text-slate-500">恒定 O(1)！与长度 L 无关</div>
          </div>
          <div className="rounded-xl bg-sky-50/70 p-3.5 dark:bg-sky-950/35">
            <div className="text-[10px] font-semibold text-sky-700 dark:text-sky-300">
              Full Attn KV Cache ({mem.config.numFullAttnLayers}层)
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-sky-700 dark:text-sky-300">
              {mem.fullAttnKvCacheMB.toFixed(1)} MB
            </div>
            <div className="text-[10px] text-slate-500">仅 25% 层随 L 增长</div>
          </div>
          <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5 dark:border-emerald-500/40 dark:bg-emerald-950/35">
            <div className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
              Qwen3.5 混合总缓存
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
              {mem.hybridTotalMB.toFixed(1)} MB
            </div>
            <div className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              比同等纯 Transformer 省 {mem.memorySavedPct.toFixed(1)}%！
            </div>
          </div>
          <div className="rounded-xl bg-rose-50/70 p-3.5 dark:bg-rose-950/30">
            <div className="text-[10px] font-semibold text-rose-700 dark:text-rose-300">
              若 100% 全注意力 KV Cache
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold text-rose-600 dark:text-rose-400">
              {mem.pureTransformerKvMB.toFixed(1)} MB
            </div>
            <div className="text-[10px] text-slate-500">4 倍 KV 显存压力</div>
          </div>
        </div>
      </section>

      {/* Full Transformer-Paper-Style Architecture Diagram */}
      <Qwen35VLPaperDiagram
        mem={mem}
        activeModuleIdx={activeModuleIdx}
        onSelectModule={setActiveModuleIdx}
      />

      {/* Active Upgrade Inspector */}
      <div className="rounded-2xl border-2 border-cyan-200/80 bg-white p-6 shadow-sm dark:border-cyan-500/35 dark:bg-[#0f172a]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-cyan-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                Breakthrough 0{activeMod.index}
              </span>
              <h2 className="text-xl font-extrabold">{activeMod.title}</h2>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-300">
                {activeMod.badge}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-400">{activeMod.enTitle}</p>
          </div>
          <Link
            to={`/qwen3.5-vl/${activeMod.id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-cyan-600 dark:bg-white dark:text-slate-950 dark:hover:bg-cyan-400 dark:hover:text-white"
          >
            <span>进入本模块深度精讲</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/70">
            <div className="font-bold text-slate-500">Qwen3-VL 做法</div>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{info.qwen3}</p>
          </div>
          <div className="rounded-xl border border-cyan-200/80 bg-cyan-50/60 p-3.5 text-xs leading-relaxed dark:border-cyan-500/25 dark:bg-cyan-500/10">
            <div className="font-bold text-cyan-700 dark:text-cyan-300">Qwen3.5-VL 革新</div>
            <p className="mt-1 text-cyan-950 dark:text-cyan-100">{info.qwen35}</p>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/60 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            <strong>空间推理视角：</strong>
            {info.spatialTip}
          </span>
        </div>
      </div>

      {/* 5 Core Modules Grid */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Layers className="h-5 w-5 text-cyan-500" />
          <span>Chapter 3 · Qwen3.5-VL 五大核心革新精讲子页</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QWEN35VL_MODULES.map((m) => (
            <Link
              key={m.id}
              to={`/qwen3.5-vl/${m.id}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-cyan-500 hover:shadow-sm dark:border-slate-800 dark:bg-[#0f172a]"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">0{m.index}</span>
                  <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                    {m.badge}
                  </span>
                </div>
                <h3 className="text-sm font-bold group-hover:text-cyan-600 dark:group-hover:text-cyan-400">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {m.shortDesc}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-slate-400">
                <span className="truncate">{m.sourceClass}</span>
                <ArrowRight className="h-3 w-3 shrink-0 group-hover:translate-x-0.5 group-hover:text-cyan-500" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4 Official Checkpoints Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
          <Cpu className="h-4 w-4 text-cyan-500" />
          <span>Qwen3.5 四大官方规格对照（核对自 HuggingFace config.json）</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-4">配置项</th>
                {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => (
                  <th key={sz} className={`py-2 pr-4 ${sz === modelSize ? 'text-cyan-600 dark:text-cyan-400' : ''}`}>
                    {sz}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800/70">
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">类型 / 激活参数</td>
                {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => (
                  <td key={sz} className="py-2 pr-4">
                    {QWEN35_VL_CONFIGS[sz].archType} ({QWEN35_VL_CONFIGS[sz].activeParams})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">3:1 层数 (Linear + Full)</td>
                {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => {
                  const c = QWEN35_VL_CONFIGS[sz];
                  return (
                    <td key={sz} className="py-2 pr-4">
                      {c.numHiddenLayers}L ({c.numLinearLayers} + {c.numFullAttnLayers})
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">Full Attn (head_dim=256)</td>
                {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => {
                  const c = QWEN35_VL_CONFIGS[sz];
                  return (
                    <td key={sz} className="py-2 pr-4">
                      {c.numAttentionHeads}Q / {c.numKeyValueHeads}KV + Gate
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">MoE 专家配置</td>
                {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => {
                  const c = QWEN35_VL_CONFIGS[sz];
                  return (
                    <td key={sz} className="py-2 pr-4">
                      {c.isMoe ? `1 Shared + Top-${c.numExpertsPerTok}/${c.numExperts}` : 'Dense SwiGLU'}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">词表 / Partial M-RoPE / MTP</td>
                <td colSpan={4} className="py-2">
                  Vocab 248,320 · Partial 25% [11, 11, 10] (θ=10M) · 75% NoPE · MTP = 1
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
