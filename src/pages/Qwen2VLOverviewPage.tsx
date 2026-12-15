import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Film,
  Image as ImageIcon,
  Pause,
  Play,
  Sliders,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  computeQwen2VLPipeline,
  InputMode,
  ModelSize,
  QWEN2VL_MODULES,
} from '../data/qwen2vlSpecs';
import { Qwen2VLArchitectureDiagram } from '../components/Qwen2VLArchitectureDiagram';
import { Qwen2VLPaperDiagram } from '../components/Qwen2VLPaperDiagram';

export const Qwen2VLOverviewPage: React.FC = () => {
  const [modelSize, setModelSize] = useState<ModelSize>('7B');
  const [mode, setMode] = useState<InputMode>('image');
  const [phase, setPhase] = useState<'prefill' | 'decode'>('prefill');
  const [diagramStyle, setDiagramStyle] = useState<'paper' | 'flow'>('paper');
  const [rawWidth, setRawWidth] = useState<number>(640);
  const [rawHeight, setRawHeight] = useState<number>(480);
  const [videoFrames, setVideoFrames] = useState<number>(8);
  const [promptTextTokens, setPromptTextTokens] = useState<number>(18);

  const [activeStep, setActiveStep] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const shapes = useMemo(
    () =>
      computeQwen2VLPipeline({
        modelSize,
        mode,
        rawHeight,
        rawWidth,
        videoFrames,
        promptTextTokens,
      }),
    [modelSize, mode, rawHeight, rawWidth, videoFrames, promptTextTokens]
  );

  // Auto-play walkthrough
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev >= 10 ? 1 : prev + 1));
    }, 2600);
    return () => clearInterval(timer);
  }, [isPlaying]);

  const activeModule = QWEN2VL_MODULES.find((m) => m.index === activeStep) ?? QWEN2VL_MODULES[0];

  const stepExplanations: Record<number, { inputShape: string; outputShape: string; summary: string; spatialTip: string }> = {
    1: {
      inputShape:
        mode === 'image'
          ? `RGB 图像 (3, ${shapes.rawHeight}, ${shapes.rawWidth})`
          : `视频帧序列 (${videoFrames}, 3, ${shapes.rawHeight}, ${shapes.rawWidth})`,
      outputShape: `pixel_values: [${shapes.numRawPatches}, 1176], grid_thw: [${shapes.gridT}, ${shapes.gridH}, ${shapes.gridW}]`,
      summary: `smart_resize 将原始分辨率缩放为 28 的整数倍 (${shapes.resizedHeight}×${shapes.resizedWidth})，再按 14×14 空间块与 2 帧时间块切分并按 2×2 邻域重排。单图会沿时间轴复制一份，保证每个时空 Patch 都是 3×2×14×14 = 1176 维。`,
      spatialTip: '不裁切也不强行拉成正方形！桌面上红杯子与笔记本的真实长宽比和相对角度得以完整保留。',
    },
    2: {
      inputShape: `Prompt: "图中红杯子在笔记本电脑的左前方还是右后方？" + 视觉占位`,
      outputShape: `input_ids: [1, ${shapes.totalSeqLen}] (含 ${shapes.numMergedVisionTokens} 个视觉占位符)`,
      summary: `Qwen2VLProcessor 提前算出图像经 2×2 合并后将占 ${shapes.numMergedVisionTokens} 个位置，于是把单个图像标记展开为 <|vision_start|> + ${shapes.numMergedVisionTokens}×<|${mode === 'image' ? 'image' : 'video'}_pad|> + <|vision_end|>。`,
      spatialTip: '视觉 Token 和文本 Token 共享同一条一维序列骨架，使后续 Self-Attention 可以任意跨模态交互。',
    },
    3: {
      inputShape: `pixel_values: [${shapes.numRawPatches}, 1176] → view(-1, 3, 2, 14, 14)`,
      outputShape: `hidden_states: [${shapes.numRawPatches}, 1280]`,
      summary: `使用无偏置的 Conv3d(3, 1280, kernel=(2,14,14), stride=(2,14,14)) 将每个 1176 维原始像素立方体线性投影为 1280 维视觉特征向量。`,
      spatialTip: '图像和视频共用同一套 3D 卷积核权重，天然统一静态空间与动态时序的底层特征提取。',
    },
    4: {
      inputShape: `[${shapes.numRawPatches}, 1280] + 2D 坐标 position_ids: [${shapes.numRawPatches}, 2]`,
      outputShape: `[${shapes.numRawPatches}, 1280] (经过 32 层 ViT 全注意力)`,
      summary: `在 675M 共享 ViT（32层，16头，head_dim=80）中，放弃了固定尺寸的绝对位置编码，改用轴向 2D-RoPE（H/W 各占 40 维）对 Q/K 旋转，并用 cu_seqlens 实现无 Padding 打包注意力。`,
      spatialTip: '2D-RoPE 让视觉编码器能直接感知「杯子在左、电脑在右」的二维相对偏移，且泛化到任意分辨率。',
    },
    5: {
      inputShape: `[${shapes.numRawPatches}, 1280]`,
      outputShape: `[${shapes.numMergedVisionTokens}, ${shapes.config.hiddenSize}]`,
      summary: `先做 LayerNorm(1280)，再把预处理阶段已排好序的相邻 2×2 个 Patch 直接拼接为 5120 维，经 2 层 GELU MLP 映射到 LLM 维度 (${shapes.config.hiddenSize})，视觉 Token 数量直接压缩 4 倍！`,
      spatialTip: '压缩 4 倍极大降低了 LLM 显存，但每个最终视觉 Token 对应原图 28×28 像素——这也是小物体空间精度的物理下限。',
    },
    6: {
      inputShape: `text_embeds: [1, ${shapes.totalSeqLen}, ${shapes.config.hiddenSize}] & vis_embeds: [${shapes.numMergedVisionTokens}, ${shapes.config.hiddenSize}]`,
      outputShape: `inputs_embeds: [1, ${shapes.totalSeqLen}, ${shapes.config.hiddenSize}]`,
      summary: `先用 embed_tokens 查表得到整条序列的词嵌入，再通过 masked_scatter 将所有 <|${mode === 'image' ? 'image' : 'video'}_pad|> 位置原位替换成 PatchMerger 输出的视觉向量。`,
      spatialTip: '此时红杯子、笔记本和文字提问已经处于同一个 ${shapes.config.hiddenSize} 维语义空间中。',
    },
    7: {
      inputShape: `input_ids & grid_thw: [${shapes.gridT}, ${shapes.gridH}, ${shapes.gridW}]`,
      outputShape: `position_ids: [3, 1, ${shapes.totalSeqLen}] → cos/sin: [1, ${shapes.totalSeqLen}, 128]`,
      summary: `M-RoPE 将 128 维 head_dim 按 [16, 24, 24] 对（即 32/48/48 维）分别赋予 T/H/W 三轴。文本 Token 三轴相同 (p,p,p)；视觉 Token 拥有真实三维网格坐标 (t,h,w)，最大位置 ID 仅到 ${shapes.maxPositionId}（远小于序列长度 ${shapes.totalSeqLen}）。`,
      spatialTip: '这是 Qwen2-VL 空间推理的核心武器：哪怕展开成 1D 序列送进 LLM，模型依然能通过 H/W 相位差精确算清两个物体的二维相对距离！',
    },
    8: {
      inputShape: `[1, ${phase === 'prefill' ? shapes.totalSeqLen : 1}, ${shapes.config.hiddenSize}]`,
      outputShape: `[1, ${phase === 'prefill' ? shapes.totalSeqLen : 1}, ${shapes.config.hiddenSize}]`,
      summary: `每层 DecoderLayer 在 Attention 和 FFN 之前都做 Pre-Norm（RMSNorm, eps=1e-6），不减均值仅按均方根缩放，再与输入残差相加，维持 ${shapes.config.numHiddenLayers} 层深网络的数值稳定。`,
      spatialTip: '残差流像一条信息高速公路，允许深层语义推理不断回溯浅层保留的视觉空间特征。',
    },
    9: {
      inputShape: `[1, ${phase === 'prefill' ? shapes.totalSeqLen : 1}, ${shapes.config.hiddenSize}]`,
      outputShape: `Q:[1,${shapes.config.numAttentionHeads},${phase === 'prefill' ? shapes.totalSeqLen : 1},128], K/V Cache:[1,${shapes.config.numKeyValueHeads},${phase === 'prefill' ? shapes.totalSeqLen : shapes.totalSeqLen + 1},128]`,
      summary: `Qwen2 特有的带 Bias 的 Q/K/V 线性投影 + 分组查询注意力 GQA（${shapes.config.numAttentionHeads} 个 Q 头共享 ${shapes.config.numKeyValueHeads} 个 KV 头，比例 ${shapes.config.gqaRatio}:1）。注入 M-RoPE 后执行因果注意力并写入 KV Cache（当前约 ${shapes.kvCacheMB.toFixed(1)} MB）。`,
      spatialTip: '文本问题中的「左前方」通过 Cross-Token Attention 直接去检索红杯子和笔记本对应的视觉 Token 及其 M-RoPE 坐标差！',
    },
    10: {
      inputShape: `[1, ${phase === 'prefill' ? shapes.totalSeqLen : 1}, ${shapes.config.hiddenSize}]`,
      outputShape: `logits: [1, 1, ${shapes.config.vocabSize.toLocaleString()}] → "红杯子在笔记本电脑的左前方。"`,
      summary: `经过 SwiGLU 门控前馈网络（升维至 ${shapes.config.intermediateSize} 再降回 ${shapes.config.hiddenSize}）并走完 ${shapes.config.numHiddenLayers} 层后，末位 Token 经 Final RMSNorm 与 LM Head 投影到 ${shapes.config.vocabSize.toLocaleString()} 维词表，采样输出回答。`,
      spatialTip: '在 Decode 阶段，每生成一个新词只需计算 1 个 Token 的 Q，复用全部视觉 KV Cache，极速完成空间推理解答。',
    },
  };

  const currentInfo = stepExplanations[activeStep];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Header + Global Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm lg:flex-row lg:items-center dark:border-slate-800 dark:bg-[#0f172a]">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-indigo-600 px-2 py-0.5 font-mono text-xs font-bold text-white">
              Chapter 01
            </span>
            <span className="font-mono text-xs text-slate-400">arXiv:2409.12191 · Official Verified</span>
          </div>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Qwen2-VL 全景交互架构与张量数据流
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            点击架构图中的任意模块查看实时张量维度，或通过下方沙盒调节分辨率/帧数观察全链路变化。
          </p>
        </div>

        {/* Switchers */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Model Size */}
          <div className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            {(['2B', '7B', '72B'] as ModelSize[]).map((sz) => (
              <button
                key={sz}
                onClick={() => setModelSize(sz)}
                className={`rounded-lg px-3 py-1.5 transition ${
                  modelSize === sz
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-indigo-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>

          {/* Input Mode */}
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

          {/* Prefill / Decode */}
          <div className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
            <button
              onClick={() => setPhase('prefill')}
              className={`rounded-lg px-3 py-1.5 transition ${
                phase === 'prefill'
                  ? 'bg-white text-sky-600 shadow-sm dark:bg-sky-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Prefill
            </button>
            <button
              onClick={() => setPhase('decode')}
              className={`rounded-lg px-3 py-1.5 transition ${
                phase === 'decode'
                  ? 'bg-white text-emerald-600 shadow-sm dark:bg-emerald-500 dark:text-slate-950'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Decode
            </button>
          </div>
        </div>
      </div>

      {/* Concrete Spatial Reasoning Example Strip */}
      <div className="grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm md:grid-cols-12 dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="md:col-span-4">
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-900">
            {/* Custom SVG Spatial Reasoning Desk Scene */}
            <svg viewBox="0 0 320 190" className="h-auto w-full">
              {/* Room Wall & Desk Surface */}
              <rect x="0" y="0" width="320" height="95" className="fill-slate-200 dark:fill-slate-800" />
              <polygon points="0,95 320,95 320,190 0,190" className="fill-amber-100/80 dark:fill-amber-950/40" />
              <line x1="0" y1="95" x2="320" y2="95" stroke="#94a3b8" strokeWidth="1.5" />
              {/* Subtle perspective grid lines */}
              <line x1="80" y1="95" x2="20" y2="190" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="160" y1="95" x2="160" y2="190" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
              <line x1="240" y1="95" x2="300" y2="190" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />

              {/* Silver Laptop (Back-Right) */}
              <g transform="translate(155, 42)">
                <rect x="8" y="0" width="96" height="58" rx="4" fill="#334155" stroke="#64748b" strokeWidth="2" />
                <rect x="13" y="5" width="86" height="48" rx="2" fill="#0ea5e9" fillOpacity="0.25" />
                <polygon points="8,58 104,58 118,80 -6,80" fill="#cbd5e1" stroke="#64748b" strokeWidth="1.5" />
                <text x="56" y="34" textAnchor="middle" className="fill-sky-200 font-mono text-[9px] font-bold">
                  Laptop (后右)
                </text>
              </g>

              {/* Red Coffee Mug (Front-Left) */}
              <g transform="translate(64, 112)">
                <ellipse cx="24" cy="48" rx="26" ry="8" fill="#000" fillOpacity="0.12" />
                <rect x="4" y="8" width="40" height="40" rx="6" fill="#ef4444" stroke="#b91c1c" strokeWidth="1.5" />
                <path d="M 44 16 C 56 16, 56 38, 44 38" fill="none" stroke="#b91c1c" strokeWidth="4" />
                <ellipse cx="24" cy="8" rx="20" ry="6" fill="#fca5a5" stroke="#b91c1c" strokeWidth="1.2" />
                <ellipse cx="24" cy="8" rx="14" ry="3.5" fill="#7c2d12" />
                <text x="24" y="32" textAnchor="middle" className="fill-white font-mono text-[8.5px] font-bold">
                  红杯子
                </text>
              </g>

              {/* Coordinate overlay */}
              <text x="10" y="18" className="fill-slate-600 font-mono text-[9px] font-semibold dark:fill-slate-300">
                {mode === 'image'
                  ? `输入单图: ${rawWidth}×${rawHeight}`
                  : `输入视频: ${videoFrames} 帧 · ${rawWidth}×${rawHeight}`}
              </text>
              {mode === 'video' && (
                <g>
                  <rect x="234" y="6" width="78" height="18" rx="4" fill="#f59e0b" />
                  <text x="273" y="18" textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                    T = {shapes.gridT} 块
                  </text>
                </g>
              )}
            </svg>
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-3 md:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> 贯穿案例：桌面三维空间关系推理
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {shapes.config.name} ({shapes.config.totalParams}) · 总序列长度 L ={' '}
              <strong className="text-indigo-600 dark:text-indigo-400">{shapes.totalSeqLen}</strong>
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/70">
              <div className="font-semibold text-slate-500 dark:text-slate-400">User Prompt（文本 + 视觉）</div>
              <p className="mt-1 font-medium text-slate-800 dark:text-slate-100">
                「图中红杯子在笔记本电脑的左前方还是右后方？」
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/60 p-3 text-xs dark:border-emerald-500/25 dark:bg-emerald-500/10">
              <div className="font-semibold text-emerald-700 dark:text-emerald-300">Model Output（自回归生成）</div>
              <p className="mt-1 font-medium text-emerald-950 dark:text-emerald-100">
                「红杯子位于笔记本电脑的<strong>左前方</strong>（更靠近镜头且偏左）。」
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900">
              <div className="text-[10px] text-slate-400">缩放后尺寸</div>
              <div className="font-mono text-xs font-bold">
                {shapes.resizedHeight}×{shapes.resizedWidth}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900">
              <div className="text-[10px] text-slate-400">ViT Patch → 合并后</div>
              <div className="font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                {shapes.numRawPatches} → {shapes.numMergedVisionTokens}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900">
              <div className="text-[10px] text-slate-400">M-RoPE 最大位置 ID</div>
              <div className="font-mono text-xs font-bold text-violet-600 dark:text-violet-400">
                {shapes.maxPositionId} <span className="font-normal text-slate-400">/ {shapes.totalSeqLen}</span>
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-900">
              <div className="text-[10px] text-slate-400">BF16 KV Cache</div>
              <div className="font-mono text-xs font-bold text-sky-600 dark:text-sky-400">
                {shapes.kvCacheMB.toFixed(2)} MB
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive SVG Architecture Diagram */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition ${
                isPlaying
                  ? 'bg-rose-600 text-white hover:bg-rose-700'
                  : 'bg-indigo-600 text-white hover:bg-indigo-700'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? '暂停自动推演' : '自动播放推理流'}</span>
            </button>
            <div className="flex items-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
              <button
                onClick={() => setActiveStep((s) => (s <= 1 ? 10 : s - 1))}
                className="p-2 text-slate-600 hover:text-indigo-600 dark:text-slate-300"
                title="上一步"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-2 font-mono text-xs font-bold">
                Step {activeStep} / 10
              </span>
              <button
                onClick={() => setActiveStep((s) => (s >= 10 ? 1 : s + 1))}
                className="p-2 text-slate-600 hover:text-indigo-600 dark:text-slate-300"
                title="下一步"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
              <button
                onClick={() => setDiagramStyle('paper')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  diagramStyle === 'paper'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-indigo-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                经典论文架构图 (Transformer 风格)
              </button>
              <button
                onClick={() => setDiagramStyle('flow')}
                className={`rounded-lg px-3 py-1.5 transition ${
                  diagramStyle === 'flow'
                    ? 'bg-white text-indigo-600 shadow-sm dark:bg-indigo-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                横向张量流图
              </button>
            </div>
          </div>
        </div>

        {diagramStyle === 'paper' ? (
          <Qwen2VLPaperDiagram
            shapes={shapes}
            activeStep={activeStep}
            phase={phase}
            onSelectStep={(s) => {
              setIsPlaying(false);
              setActiveStep(s);
            }}
          />
        ) : (
          <Qwen2VLArchitectureDiagram
            shapes={shapes}
            activeStep={activeStep}
            phase={phase}
            onSelectStep={(s) => {
              setIsPlaying(false);
              setActiveStep(s);
            }}
          />
        )}
      </div>

      {/* Active Step Inspector Panel */}
      <div className="rounded-2xl border-2 border-indigo-200/80 bg-white p-6 shadow-sm dark:border-indigo-500/35 dark:bg-[#0f172a]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-indigo-600 px-2.5 py-0.5 font-mono text-xs font-bold text-white">
                Step {String(activeModule.index).padStart(2, '0')}
              </span>
              <h2 className="text-xl font-extrabold">{activeModule.title}</h2>
              <span className="hidden font-mono text-xs text-slate-400 sm:inline">
                {activeModule.enTitle}
              </span>
            </div>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {currentInfo.summary}
            </p>
          </div>
          <Link
            to={`/qwen2-vl/${activeModule.id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-600 dark:bg-white dark:text-slate-950 dark:hover:bg-indigo-400 dark:hover:text-white"
          >
            <span>进入本模块深度精讲</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">输入张量 (Input)</div>
            <div className="mt-1 font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
              {currentInfo.inputShape}
            </div>
          </div>
          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/60 p-3.5 dark:border-indigo-500/25 dark:bg-indigo-500/10">
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
              输出张量 (Output)
            </div>
            <div className="mt-1 font-mono text-xs font-semibold text-indigo-950 dark:text-indigo-100">
              {currentInfo.outputShape}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200/70 bg-amber-50/60 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-200">
          <Zap className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            <strong>空间推理视角：</strong>
            {currentInfo.spatialTip}
          </span>
        </div>
      </div>

      {/* Live Tensor Dimension Sandbox */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Sliders className="h-5 w-5 text-indigo-500" />
              <span>交互式张量维度沙盒 (Live Tensor Sandbox)</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              拖动滑块改变输入分辨率、视频帧数或文本长度，上方架构图与下方全链路矩阵维度表将实时联动重算。
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: '448×448', w: 448, h: 448 },
              { label: '640×480', w: 640, h: 480 },
              { label: '1024×768', w: 1024, h: 768 },
              { label: '1920×1080', w: 1920, h: 1080 },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setRawWidth(preset.w);
                  setRawHeight(preset.h);
                }}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                  rawWidth === preset.w && rawHeight === preset.h
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>原始图像宽度 W</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{rawWidth} px</span>
            </div>
            <input
              type="range"
              min={224}
              max={1920}
              step={16}
              value={rawWidth}
              onChange={(e) => setRawWidth(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </label>

          <label className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>原始图像高度 H</span>
              <span className="font-mono text-indigo-600 dark:text-indigo-400">{rawHeight} px</span>
            </div>
            <input
              type="range"
              min={224}
              max={1080}
              step={16}
              value={rawHeight}
              onChange={(e) => setRawHeight(Number(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </label>

          <label className={`space-y-2 ${mode === 'image' ? 'opacity-45' : ''}`}>
            <div className="flex justify-between text-xs font-semibold">
              <span>视频输入帧数 F</span>
              <span className="font-mono text-amber-600 dark:text-amber-400">
                {mode === 'image' ? '1 (单图复制为 2)' : `${videoFrames} 帧`}
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={32}
              step={2}
              disabled={mode === 'image'}
              value={videoFrames}
              onChange={(e) => setVideoFrames(Number(e.target.value))}
              className="w-full accent-amber-500"
            />
          </label>

          <label className="space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>提问文本 Token 数</span>
              <span className="font-mono text-sky-600 dark:text-sky-400">{promptTextTokens} tokens</span>
            </div>
            <input
              type="range"
              min={8}
              max={256}
              step={2}
              value={promptTextTokens}
              onChange={(e) => setPromptTextTokens(Number(e.target.value))}
              className="w-full accent-sky-500"
            />
          </label>
        </div>

        {/* Full Tensor Trace Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200/80 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 font-semibold text-slate-500 dark:bg-slate-900/80 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5">阶段</th>
                <th className="px-4 py-2.5">模块 / 算子</th>
                <th className="px-4 py-2.5">输出张量形状 ({shapes.config.size})</th>
                <th className="px-4 py-2.5">关键说明</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 font-mono dark:divide-slate-800">
              <tr>
                <td className="px-4 py-2.5 font-sans font-semibold text-amber-600">Vision 1</td>
                <td className="px-4 py-2.5">smart_resize + patchify</td>
                <td className="px-4 py-2.5 font-bold">[{shapes.numRawPatches}, 1176]</td>
                <td className="px-4 py-2.5 font-sans text-slate-500">
                  grid_thw = [{shapes.gridT}, {shapes.gridH}, {shapes.gridW}], 1176 = 3×2×14×14
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans font-semibold text-amber-600">Vision 2</td>
                <td className="px-4 py-2.5">PatchEmbed (Conv3d) → ViT×32</td>
                <td className="px-4 py-2.5 font-bold">[{shapes.numRawPatches}, 1280]</td>
                <td className="px-4 py-2.5 font-sans text-slate-500">
                  2B/7B/72B 完全共享 675M ViT，16 头 × 80 维
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans font-semibold text-violet-600">Bridge 1</td>
                <td className="px-4 py-2.5">PatchMerger (2×2 MLP)</td>
                <td className="px-4 py-2.5 font-bold">
                  [{shapes.numMergedVisionTokens}, {shapes.config.hiddenSize}]
                </td>
                <td className="px-4 py-2.5 font-sans text-slate-500">
                  5120 → {shapes.config.hiddenSize}，Token 数从 {shapes.numRawPatches} 压缩 4 倍至 {shapes.numMergedVisionTokens}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans font-semibold text-violet-600">Bridge 2</td>
                <td className="px-4 py-2.5">masked_scatter + M-RoPE</td>
                <td className="px-4 py-2.5 font-bold">
                  [1, {shapes.totalSeqLen}, {shapes.config.hiddenSize}]
                </td>
                <td className="px-4 py-2.5 font-sans text-slate-500">
                  3D pos_ids [3, 1, {shapes.totalSeqLen}]，最大位置编号仅 {shapes.maxPositionId}
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans font-semibold text-sky-600">LLM 1</td>
                <td className="px-4 py-2.5">
                  GQA Attention (×{shapes.config.numHiddenLayers})
                </td>
                <td className="px-4 py-2.5 font-bold">
                  Q:[1,{shapes.config.numAttentionHeads},{phase === 'prefill' ? shapes.totalSeqLen : 1},128]
                </td>
                <td className="px-4 py-2.5 font-sans text-slate-500">
                  KV 头数 {shapes.config.numKeyValueHeads}，每 Token KV Cache {shapes.kvCachePerTokenKB.toFixed(1)} KB
                </td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-sans font-semibold text-sky-600">LLM 2</td>
                <td className="px-4 py-2.5">SwiGLU → LM Head</td>
                <td className="px-4 py-2.5 font-bold">
                  [1, 1, {shapes.config.vocabSize.toLocaleString()}]
                </td>
                <td className="px-4 py-2.5 font-sans text-slate-500">
                  中间维度 {shapes.config.intermediateSize}，
                  {shapes.config.tieWordEmbeddings ? '词表权重与 Embedding 共享' : '独立 LM Head 权重'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 2B / 7B / 72B Quick Spec Comparison */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0f172a]">
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold">
          <Cpu className="h-4 w-4 text-sky-500" />
          <span>Qwen2-VL 三种官方规格核心参数对照（核对自 HuggingFace config.json）</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2 pr-4">配置项</th>
                <th className="py-2 pr-4">Qwen2-VL-2B</th>
                <th className="py-2 pr-4 text-indigo-600 dark:text-indigo-400">Qwen2-VL-7B (默认)</th>
                <th className="py-2">Qwen2-VL-72B</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono dark:divide-slate-800/70">
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">ViT 视觉编码器</td>
                <td className="py-2 pr-4">32层 · 1280维 · 675M</td>
                <td className="py-2 pr-4 font-semibold">32层 · 1280维 · 675M</td>
                <td className="py-2">32层 · 1280维 · 675M</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">LLM 隐藏维度 hidden_size</td>
                <td className="py-2 pr-4">1536</td>
                <td className="py-2 pr-4 font-semibold">3584</td>
                <td className="py-2">8192</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">LLM 层数 num_hidden_layers</td>
                <td className="py-2 pr-4">28</td>
                <td className="py-2 pr-4 font-semibold">28</td>
                <td className="py-2">80</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">注意力头 Q / KV (head_dim)</td>
                <td className="py-2 pr-4">12 / 2 (128, 6:1)</td>
                <td className="py-2 pr-4 font-semibold">28 / 4 (128, 7:1)</td>
                <td className="py-2">64 / 8 (128, 8:1)</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">SwiGLU 中间维度</td>
                <td className="py-2 pr-4">8960</td>
                <td className="py-2 pr-4 font-semibold">18944</td>
                <td className="py-2">29568</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-sans text-slate-500">词表大小 / 权重绑定</td>
                <td className="py-2 pr-4">151,936 (Tied)</td>
                <td className="py-2 pr-4 font-semibold">152,064 (Untied)</td>
                <td className="py-2">152,064 (Untied)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
