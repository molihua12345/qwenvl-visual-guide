import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  Film,
  Image as ImageIcon,
  Layers,
  Sliders,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  computeQwen3VLPipeline,
  QWEN3_VL_CONFIGS,
  QWEN3VL_MODULES,
  Qwen3ModelSize,
} from '../data/qwen3vlSpecs';
import { InputMode } from '../data/qwen2vlSpecs';
import { Qwen3VLPaperDiagram } from '../components/Qwen3VLPaperDiagram';

export const Qwen3VLOverviewPage: React.FC = () => {
  const [modelSize, setModelSize] = useState<Qwen3ModelSize>('8B');
  const [mode, setMode] = useState<InputMode>('image');
  const [rawWidth, setRawWidth] = useState(640);
  const [rawHeight, setRawHeight] = useState(480);
  const [videoFrames, setVideoFrames] = useState(8);
  const [promptTextTokens, setPromptTextTokens] = useState(18);
  const [activeModuleIdx, setActiveModuleIdx] = useState(2); // Default highlight DeepStack

  const shapes = useMemo(
    () =>
      computeQwen3VLPipeline({
        modelSize,
        mode,
        rawHeight,
        rawWidth,
        videoFrames,
        promptTextTokens,
      }),
    [modelSize, mode, rawHeight, rawWidth, videoFrames, promptTextTokens]
  );

  const activeModule = QWEN3VL_MODULES.find((m) => m.index === activeModuleIdx) ?? QWEN3VL_MODULES[1];

  const moduleDetails: Record<number, { qwen2: string; qwen3: string; spatialTip: string }> = {
    1: {
      qwen2: 'patch_size=14（28px对齐）、675M DFN-ViT（32层/1280维），完全移除绝对位置编码仅留 2D-RoPE。',
      qwen3: `patch_size=16（32px对齐），同分辨率视觉 Token 直降 ${shapes.tokenReductionPct.toFixed(1)}%（${shapes.qwen2MergedTokens} → ${shapes.numMergedVisionTokens}）；27层 SigLIP-2 风格 ViT，融合 48×48 双线性插值绝对位置 + 2D-RoPE。`,
      spatialTip: '双模位置编码（插值绝对位置 + 2D-RoPE）同时增强了绝对画布方位感（「画面左上角」）与相对位移感（「红杯子在笔记本左侧」）。',
    },
    2: {
      qwen2: '仅取 ViT 最后一层输出经 1 个 PatchMerger 送入 LLM 输入层，浅层几何边缘与小物体纹理在深层容易被平滑。',
      qwen3: `DeepStack 从 ViT 第 [${shapes.config.deepstackIndexes.join(', ')}] 层抽取多级视觉特征，各自经独立 PatchMerger(use_postshuffle_norm=True)，原位残差相加注入 LLM 第 0、1、2 层——零额外序列长度！`,
      spatialTip: '这是空间推理与细粒度 OCR 的最大利器：浅层 ViT 保留的锐利物体轮廓、遮挡边界和小物体坐标直接喂进 LLM 前三层！',
    },
    3: {
      qwen2: '分块 M-RoPE [16, 24, 24]（base=1M）：T 独占最高频 0:16，W 独占最低频 40:64，三轴感受野不对称。',
      qwen3: 'Interleaved-MRoPE [24, 20, 20]（base=5M, 256K上下文）：前 60 对按 T-H-W-T-H-W 严格交错，三轴均分高中低频！',
      spatialTip: '消除 H/W 频谱偏科后，横向左右距离与纵向前后/上下距离在长距离外推时精度更均衡。',
    },
    4: {
      qwen2: '视频作为一整块视觉 Token 输入，依赖隐式 T-RoPE 时间跨度编号感知秒数。',
      qwen3: '显式文本时间戳对齐：将视频按时间块拆开，在每块前直接插入 "<0.0 seconds>" 等文本时间戳，video_grid_thw 拆分为多段 T=1 独立网格。',
      spatialTip: '在动态 3D 场景与视频时空推理（如「第 3 秒时杯子被挪到了哪里」）中实现秒级精准锚定。',
    },
    5: {
      qwen2: '纯 Dense Qwen2 主干（2B/7B/72B），保留 QKV Bias，无 QK-Norm，32K 上下文。',
      qwen3: `Qwen3 主干取消 QKV Bias、新增头内 QK-Norm 稳住 256K 长程注意力；提供 Dense (4B/8B) 与 128 专家 Top-8 稀疏 MoE (30B-A3B / 235B-A22B) 双线。`,
      spatialTip: '30B-A3B 每 Token 仅激活 3.3B 参数却拥有 30B 知识容量，非常适合高吞吐空间推理实验与多视角长上下文任务。',
    },
  };

  const detail = moduleDetails[activeModuleIdx];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header + Model Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-violet-200/80 bg-white p-6 shadow-sm lg:flex-row lg:items-center dark:border-violet-500/30 dark:bg-[#0f172a]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-violet-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
              Chapter 02
            </span>
            <span className="font-mono text-xs text-slate-400">
              Official Verified · transformers modeling_qwen3_vl.py
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Qwen3-VL 全景交互架构与演进解析
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            从 Qwen2-VL 的单层投影与分块 M-RoPE，跃升至 <strong>DeepStack 多层注入</strong>、<strong>交错 M-RoPE</strong> 与 <strong>Dense/MoE 双主干</strong>。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            {(['4B', '8B', '30B-A3B', '235B-A22B'] as Qwen3ModelSize[]).map((sz) => (
              <button
                key={sz}
                onClick={() => setModelSize(sz)}
                className={`rounded-lg px-2.5 py-1.5 transition ${
                  modelSize === sz
                    ? 'bg-white text-violet-600 shadow-sm dark:bg-violet-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          <div className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            <button
              onClick={() => setMode('image')}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                mode === 'image'
                  ? 'bg-white text-amber-600 shadow-sm dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" /> 单图
            </button>
            <button
              onClick={() => setMode('video')}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                mode === 'video'
                  ? 'bg-white text-amber-600 shadow-sm dark:bg-amber-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Film className="h-3.5 w-3.5" /> 视频
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics Strip comparing Qwen3-VL vs Qwen2-VL */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="text-[11px] text-slate-400">当前架构与激活参数</div>
          <div className="mt-1 font-mono text-base font-extrabold text-violet-600 dark:text-violet-400">
            {shapes.config.activeParams} <span className="text-xs font-normal text-slate-400">/ {shapes.config.totalParams}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">{shapes.config.archType} · 256K Context</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="text-[11px] text-slate-400">Patch16 压缩后视觉 Token</div>
          <div className="mt-1 font-mono text-base font-extrabold text-amber-600 dark:text-amber-400">
            {shapes.numMergedVisionTokens}{' '}
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              (省 {shapes.tokenReductionPct.toFixed(0)}%)
            </span>
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-500">Qwen2-VL 同图需 {shapes.qwen2MergedTokens}</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="text-[11px] text-slate-400">DeepStack 注入层</div>
          <div className="mt-1 font-mono text-base font-extrabold text-fuchsia-600 dark:text-fuchsia-400">
            ViT [{shapes.config.deepstackIndexes.join(',')}]
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">→ 残差注入 LLM L0/L1/L2</div>
        </div>
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
          <div className="text-[11px] text-slate-400">BF16 KV Cache ({shapes.totalSeqLen} tok)</div>
          <div className="mt-1 font-mono text-base font-extrabold text-sky-600 dark:text-sky-400">
            {shapes.kvCacheMB.toFixed(2)} MB
          </div>
          <div className="mt-0.5 font-mono text-[11px] text-slate-500">
            {shapes.config.numAttentionHeads}Q / {shapes.config.numKeyValueHeads}KV · QK-Norm
          </div>
        </div>
      </div>

      {/* Transformer-Paper-Style Full Architecture Diagram */}
      <Qwen3VLPaperDiagram
        shapes={shapes}
        activeModuleIdx={activeModuleIdx}
        onSelectModule={setActiveModuleIdx}
      />

      {/* Active Upgrade Inspector Card */}
      <div className="rounded-2xl border-2 border-violet-200/80 bg-white p-6 shadow-sm dark:border-violet-500/35 dark:bg-[#0f172a]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-violet-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                Upgrade 0{activeModule.index}
              </span>
              <h2 className="text-xl font-extrabold">{activeModule.title}</h2>
              <span className="rounded-full bg-fuchsia-500/15 px-2.5 py-0.5 font-mono text-xs font-semibold text-fuchsia-700 dark:text-fuchsia-300">
                {activeModule.deltaBadge}
              </span>
            </div>
            <p className="mt-1 font-mono text-xs text-slate-400">{activeModule.enTitle}</p>
          </div>
          <Link
            to={`/qwen3-vl/${activeModule.id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-600 dark:bg-white dark:text-slate-950 dark:hover:bg-violet-400 dark:hover:text-white"
          >
            <span>进入本模块深度精讲</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-xs leading-relaxed dark:border-slate-800 dark:bg-slate-900/70">
            <div className="font-bold text-slate-500">Qwen2-VL 做法</div>
            <p className="mt-1 text-slate-700 dark:text-slate-300">{detail.qwen2}</p>
          </div>
          <div className="rounded-xl border border-violet-200/80 bg-violet-50/60 p-3.5 text-xs leading-relaxed dark:border-violet-500/25 dark:bg-violet-500/10">
            <div className="font-bold text-violet-700 dark:text-violet-300">Qwen3-VL 升级</div>
            <p className="mt-1 text-violet-950 dark:text-violet-100">{detail.qwen3}</p>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/60 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            <strong>空间推理视角：</strong>
            {detail.spatialTip}
          </span>
        </div>
      </div>

      {/* Live Resolution Sandbox */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-bold">
            <Sliders className="h-4 w-4 text-violet-500" />
            <span>Qwen3-VL 实时张量沙盒（32px 对齐 · 与 Qwen2-VL 对比）</span>
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '640×480', w: 640, h: 480 },
              { label: '1024×768', w: 1024, h: 768 },
              { label: '1920×1080', w: 1920, h: 1080 },
            ].map((p) => (
              <button
                key={p.label}
                onClick={() => {
                  setRawWidth(p.w);
                  setRawHeight(p.h);
                }}
                className="rounded-lg border border-slate-200 px-2.5 py-1 font-mono text-[11px] hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>原始宽 W</span>
              <span className="font-mono text-violet-600">{rawWidth} → {shapes.resizedWidth} px</span>
            </div>
            <input type="range" min={256} max={1920} step={32} value={rawWidth} onChange={(e) => setRawWidth(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>原始高 H</span>
              <span className="font-mono text-violet-600">{rawHeight} → {shapes.resizedHeight} px</span>
            </div>
            <input type="range" min={256} max={1080} step={32} value={rawHeight} onChange={(e) => setRawHeight(Number(e.target.value))} className="w-full accent-violet-600" />
          </label>
          <label className={`space-y-1.5 text-xs ${mode === 'image' ? 'opacity-45' : ''}`}>
            <div className="flex justify-between font-semibold">
              <span>视频帧数 F</span>
              <span className="font-mono text-amber-600">{mode === 'image' ? '单图 (T=1)' : `${videoFrames} 帧 (${shapes.gridT} 块)`}</span>
            </div>
            <input type="range" min={2} max={32} step={2} disabled={mode === 'image'} value={videoFrames} onChange={(e) => setVideoFrames(Number(e.target.value))} className="w-full accent-amber-500" />
          </label>
          <label className="space-y-1.5 text-xs">
            <div className="flex justify-between font-semibold">
              <span>提问 Token 数</span>
              <span className="font-mono text-sky-600">{promptTextTokens}</span>
            </div>
            <input type="range" min={8} max={256} step={2} value={promptTextTokens} onChange={(e) => setPromptTextTokens(Number(e.target.value))} className="w-full accent-sky-500" />
          </label>
        </div>
      </section>

      {/* 5 Core Upgrade Modules Grid */}
      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold">
          <Layers className="h-5 w-5 text-violet-500" />
          <span>Chapter 2 · Qwen3-VL 五大核心升级精讲子页</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {QWEN3VL_MODULES.map((m) => (
            <Link
              key={m.id}
              to={`/qwen3-vl/${m.id}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-violet-500 hover:shadow-sm dark:border-slate-800 dark:bg-[#0f172a]"
            >
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-slate-400">0{m.index}</span>
                  <span className="rounded bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                    {m.deltaBadge}
                  </span>
                </div>
                <h3 className="text-sm font-bold group-hover:text-violet-600 dark:group-hover:text-violet-400">
                  {m.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {m.shortDesc}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] text-slate-400">
                <span className="truncate">{m.sourceClass}</span>
                <ArrowRight className="h-3 w-3 shrink-0 group-hover:translate-x-0.5 group-hover:text-violet-500" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4 Official Checkpoints Comparison Table */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
          <Cpu className="h-4 w-4 text-violet-500" />
          <span>Qwen3-VL 四大官方规格对照（核对自 HuggingFace config.json）</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-4">配置项</th>
                {(['4B', '8B', '30B-A3B', '235B-A22B'] as Qwen3ModelSize[]).map((sz) => (
                  <th key={sz} className={`py-2 pr-4 ${sz === modelSize ? 'text-violet-600 dark:text-violet-400' : ''}`}>
                    {sz}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800/70">
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">架构类型 / 激活参数</td>
                {(['4B', '8B', '30B-A3B', '235B-A22B'] as Qwen3ModelSize[]).map((sz) => (
                  <td key={sz} className="py-2 pr-4">
                    {QWEN3_VL_CONFIGS[sz].archType} ({QWEN3_VL_CONFIGS[sz].activeParams})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">ViT 深度 / 维度 / DeepStack</td>
                {(['4B', '8B', '30B-A3B', '235B-A22B'] as Qwen3ModelSize[]).map((sz) => {
                  const c = QWEN3_VL_CONFIGS[sz];
                  return (
                    <td key={sz} className="py-2 pr-4">
                      {c.vitDepth}L · {c.vitHiddenSize}d · [{c.deepstackIndexes.join(',')}]
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">LLM 层数 / 维度</td>
                {(['4B', '8B', '30B-A3B', '235B-A22B'] as Qwen3ModelSize[]).map((sz) => {
                  const c = QWEN3_VL_CONFIGS[sz];
                  return (
                    <td key={sz} className="py-2 pr-4">
                      {c.numHiddenLayers}L · {c.hiddenSize}d
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">注意力 Q / KV (QK-Norm)</td>
                {(['4B', '8B', '30B-A3B', '235B-A22B'] as Qwen3ModelSize[]).map((sz) => {
                  const c = QWEN3_VL_CONFIGS[sz];
                  return (
                    <td key={sz} className="py-2 pr-4">
                      {c.numAttentionHeads}Q / {c.numKeyValueHeads}KV (No Bias)
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">M-RoPE / 上下文</td>
                <td colSpan={4} className="py-2">
                  全系 Interleaved-MRoPE [24, 20, 20] · rope_theta = 5,000,000 · 原生 262,144 (256K)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
