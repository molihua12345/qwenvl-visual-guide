import React from 'react';
import { Qwen3PipelineShapes } from '../data/qwen3vlSpecs';

interface Qwen3DiagramProps {
  shapes: Qwen3PipelineShapes;
  activeModuleIdx: number; // 1..5
  onSelectModule: (idx: number) => void;
}

/**
 * Classic Transformer-Paper-Style (Bottom-to-Top) Architecture Diagram for Qwen3-VL,
 * highlighting DeepStack multi-level residual injection, Interleaved-MRoPE,
 * Text-Timestamp Alignment, and QK-Norm / Sparse MoE backbone.
 */
export const Qwen3VLPaperDiagram: React.FC<Qwen3DiagramProps> = ({
  shapes,
  activeModuleIdx,
  onSelectModule,
}) => {
  const { config } = shapes;
  const dsIdx = config.deepstackIndexes; // [8, 16, 24] or [5, 11, 17]

  const isAct = (idx: number) => activeModuleIdx === idx;
  const strokeOf = (idx: number, normal: string) => (isAct(idx) ? '#7c3aed' : normal);
  const swOf = (idx: number) => (isAct(idx) ? 2.8 : 1.5);

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0c1322]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Figure: Qwen3-VL Full Architecture（经典 Transformer 论文风格 · 点击任意模块查看 Qwen2→3 升级详解）
        </span>
        <span className="font-mono">
          {config.name} ({config.archType}) · DeepStack [{dsIdx.join(',')}] → LLM L0/L1/L2
        </span>
      </div>

      <svg
        viewBox="0 0 940 760"
        className="mx-auto h-auto w-full min-w-[760px] select-none"
        role="img"
        aria-label="Qwen3-VL Transformer Paper Style Full Architecture Diagram"
      >
        <defs>
          <marker id="q3-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" className="fill-slate-600 dark:fill-slate-300" />
          </marker>
          <marker id="q3-arrow-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#7c3aed" />
          </marker>
          <marker id="q3-arrow-fuchsia" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#c026d3" />
          </marker>
        </defs>

        {/* ============================================================== */}
        {/* LEFT COLUMN: SIGLIP-2 STYLE ViT + DEEPSTACK TAPS               */}
        {/* ============================================================== */}
        <text x="190" y="742" textAnchor="middle" className="fill-slate-700 text-[11.5px] font-bold dark:fill-slate-200">
          {shapes.mode === 'image'
            ? `Image (3, ${shapes.rawHeight}, ${shapes.rawWidth}) → 32px 对齐 ${shapes.resizedHeight}×${shapes.resizedWidth}`
            : `Video (${shapes.framesInput}f, ${shapes.rawHeight}×${shapes.rawWidth}) → grid_t=${shapes.gridT}`}
        </text>
        <line x1="190" y1="724" x2="190" y2="690" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />

        {/* Module 1: Patch16 Conv3d + Bilinear PosEmbed */}
        <g onClick={() => onSelectModule(1)} className="cursor-pointer">
          <rect
            x="64"
            y="622"
            width="252"
            height="66"
            rx="10"
            className="fill-amber-100/90 dark:fill-amber-950/60"
            stroke={strokeOf(1, '#f59e0b')}
            strokeWidth={swOf(1)}
          />
          <text x="190" y="644" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
            1. Patch16 Conv3d + 48×48 PosEmbed
          </text>
          <text x="190" y="661" textAnchor="middle" className="fill-amber-900 font-mono text-[9.5px] dark:fill-amber-300">
            Conv3d(2×16×16 → {config.vitHiddenSize}) + 双线性绝对位置
          </text>
          <text x="190" y="677" textAnchor="middle" className="fill-amber-700 font-mono text-[9.5px] font-bold dark:fill-amber-200">
            [{shapes.numRawPatches}, {config.vitHiddenSize}] (比 Qwen2 省 {shapes.tokenReductionPct.toFixed(0)}% Token)
          </text>
        </g>
        <line x1="190" y1="622" x2="190" y2="578" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />

        {/* ViT Multi-Stage Stack showing DeepStack Tap Layers */}
        <g onClick={() => onSelectModule(1)} className="cursor-pointer">
          <rect
            x="54"
            y="224"
            width="272"
            height="352"
            rx="16"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-900/70 dark:stroke-slate-700"
            strokeWidth="1.6"
          />
          <text x="28" y="405" textAnchor="middle" className="fill-amber-600 font-mono text-[14px] font-extrabold dark:fill-amber-400">
            {config.vitDepth}×
          </text>
          <text x="68" y="242" className="fill-slate-500 font-mono text-[9.5px] font-bold dark:fill-slate-400">
            Qwen3VLVisionModel ({config.vitHiddenSize}d · 16H · 2D-RoPE)
          </text>

          {/* 4 Visual Stages corresponding to DeepStack taps */}
          {[
            { y: 500, label: `ViT Layers 0 .. ${dsIdx[0]}`, sub: '底层边缘 / 几何纹理 / 小字', tap: `Tap #0 (L${dsIdx[0]})` },
            { y: 416, label: `ViT Layers ${dsIdx[0] + 1} .. ${dsIdx[1]}`, sub: '中层物体部件 / 局部空间关系', tap: `Tap #1 (L${dsIdx[1]})` },
            { y: 332, label: `ViT Layers ${dsIdx[1] + 1} .. ${dsIdx[2]}`, sub: '高层物体布局 / 全局语义', tap: `Tap #2 (L${dsIdx[2]})` },
            { y: 256, label: `ViT Layers ${dsIdx[2] + 1} .. ${config.vitDepth - 1}`, sub: '最终视觉抽象表征', tap: null },
          ].map((st, i) => (
            <g key={st.label}>
              <rect
                x="72"
                y={st.y}
                width="236"
                height="56"
                rx="9"
                className={
                  st.tap
                    ? 'fill-amber-100/85 stroke-amber-500 dark:fill-amber-950/50 dark:stroke-amber-600'
                    : 'fill-orange-100/90 stroke-orange-500 dark:fill-orange-950/55 dark:stroke-orange-500'
                }
                strokeWidth="1.4"
              />
              <text x="190" y={st.y + 22} textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-amber-100">
                {st.label}
              </text>
              <text x="190" y={st.y + 39} textAnchor="middle" className="fill-amber-900 font-mono text-[9.5px] dark:fill-amber-300">
                {st.sub}
              </text>
              {i < 3 && (
                <line
                  x1="190"
                  y1={st.y}
                  x2="190"
                  y2={st.y - 26}
                  className="stroke-slate-600 dark:stroke-slate-300"
                  strokeWidth="1.5"
                  markerEnd="url(#q3-arrow)"
                />
              )}
            </g>
          ))}
        </g>

        {/* Main Final PatchMerger (Top of Left Column) */}
        <line x1="190" y1="256" x2="190" y2="196" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />
        <g onClick={() => onSelectModule(2)} className="cursor-pointer">
          <rect
            x="64"
            y="138"
            width="252"
            height="56"
            rx="10"
            className="fill-violet-100/95 dark:fill-violet-950/60"
            stroke={strokeOf(2, '#7c3aed')}
            strokeWidth={swOf(2)}
          />
          <text x="190" y="160" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
            Main 2×2 PatchMerger
          </text>
          <text x="190" y="178" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            [{shapes.numMergedVisionTokens}, {config.hiddenSize}] → LLM 输入融合
          </text>
        </g>

        {/* ============================================================== */}
        {/* CENTER BRIDGE: DEEPSTACK 3-LEVEL MERGERS -> LLM L0 / L1 / L2   */}
        {/* ============================================================== */}
        <g onClick={() => onSelectModule(2)} className="cursor-pointer">
          <rect
            x="352"
            y="324"
            width="116"
            height="236"
            rx="12"
            className="fill-fuchsia-50/90 dark:fill-fuchsia-950/35"
            stroke={strokeOf(2, '#c026d3')}
            strokeWidth={swOf(2)}
            strokeDasharray="4 3"
          />
          <text x="410" y="344" textAnchor="middle" className="fill-fuchsia-700 font-mono text-[10px] font-extrabold dark:fill-fuchsia-300">
            2. DeepStack
          </text>
          <text x="410" y="357" textAnchor="middle" className="fill-fuchsia-600 font-mono text-[8.5px] dark:fill-fuchsia-300">
            3× 独立 Merger
          </text>

          {[
            { srcY: 528, boxY: 506, dstY: 478, label: `Merger #0 (L${dsIdx[0]})` },
            { srcY: 444, boxY: 438, dstY: 422, label: `Merger #1 (L${dsIdx[1]})` },
            { srcY: 360, boxY: 372, dstY: 366, label: `Merger #2 (L${dsIdx[2]})` },
          ].map((tap) => (
            <g key={tap.label}>
              {/* ViT Tap -> DeepStack Merger */}
              <path
                d={`M 308 ${tap.srcY} L 360 ${tap.boxY + 18}`}
                fill="none"
                stroke="#c026d3"
                strokeWidth="1.8"
                markerEnd="url(#q3-arrow-fuchsia)"
              />
              <rect
                x="362"
                y={tap.boxY}
                width="96"
                height="36"
                rx="7"
                className="fill-fuchsia-100 stroke-fuchsia-500 dark:fill-fuchsia-950/70"
                strokeWidth="1.3"
              />
              <text x="410" y={tap.boxY + 16} textAnchor="middle" className="fill-fuchsia-900 font-mono text-[9.5px] font-bold dark:fill-fuchsia-100">
                {tap.label}
              </text>
              <text x="410" y={tap.boxY + 29} textAnchor="middle" className="fill-fuchsia-700 font-mono text-[8.5px] dark:fill-fuchsia-300">
                postshuffle LN
              </text>
              {/* DeepStack Merger -> LLM Early Layer + */}
              <path
                d={`M 458 ${tap.boxY + 18} L 516 ${tap.dstY}`}
                fill="none"
                stroke="#c026d3"
                strokeWidth="1.8"
                className={activeModuleIdx === 2 ? 'animate-flow' : ''}
                markerEnd="url(#q3-arrow-fuchsia)"
              />
            </g>
          ))}
        </g>

        {/* Main PatchMerger -> Multimodal Fusion */}
        <path
          d="M 316 166 L 340 166 L 340 584 L 502 584"
          fill="none"
          stroke="#7c3aed"
          strokeWidth="2"
          markerEnd="url(#q3-arrow-violet)"
        />

        {/* ============================================================== */}
        {/* RIGHT COLUMN: QWEN3 LLM DECODER (Dense / Sparse MoE)           */}
        {/* ============================================================== */}
        <text x="670" y="742" textAnchor="middle" className="fill-slate-700 text-[11.5px] font-bold dark:fill-slate-200">
          {shapes.mode === 'video'
            ? `Text + <0.0s><v_s>Frame0<v_e> <1.0s><v_s>Frame1<v_e> ... (显式时间戳)`
            : `Text Prompt + <|vision_start|> + ${shapes.numMergedVisionTokens}×<|image_pad|> + <|vision_end|>`}
        </text>
        <line x1="670" y1="724" x2="670" y2="690" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />

        {/* Module 4: Text-Timestamp Alignment & Token Embed */}
        <g onClick={() => onSelectModule(4)} className="cursor-pointer">
          <rect
            x="504"
            y="634"
            width="332"
            height="54"
            rx="10"
            className="fill-sky-100/90 dark:fill-sky-950/60"
            stroke={strokeOf(4, '#0284c7')}
            strokeWidth={swOf(4)}
          />
          <text x="670" y="656" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-sky-100">
            4. Text-Timestamp Alignment &amp; Token Embed
          </text>
          <text x="670" y="674" textAnchor="middle" className="fill-sky-800 font-mono text-[9.5px] dark:fill-sky-300">
            input_ids: [1, {shapes.totalSeqLen}] · 显式秒级时间戳切分视频帧
          </text>
        </g>
        <line x1="670" y1="634" x2="670" y2="608" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />

        {/* Multimodal Fusion */}
        <rect x="504" y="562" width="332" height="44" rx="10" className="fill-violet-100/90 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.5" />
        <text x="670" y="581" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-violet-100">
          Multimodal Fusion (masked_scatter)
        </text>
        <text x="670" y="597" textAnchor="middle" className="fill-violet-800 font-mono text-[9.5px] dark:fill-violet-300">
          inputs_embeds: [1, {shapes.totalSeqLen}, {config.hiddenSize}]
        </text>
        <line x1="670" y1="562" x2="670" y2="516" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />

        {/* Early LLM Layers 0, 1, 2 with DeepStack Residual Injection */}
        <g onClick={() => onSelectModule(2)} className="cursor-pointer">
          <rect
            x="496"
            y="334"
            width="348"
            height="180"
            rx="14"
            className="fill-fuchsia-50/50 stroke-fuchsia-300 dark:fill-fuchsia-950/20 dark:stroke-fuchsia-800"
            strokeWidth="1.5"
          />
          <text x="510" y="352" className="fill-fuchsia-700 font-mono text-[9.5px] font-bold dark:fill-fuchsia-300">
            LLM Layers 0, 1, 2 (DeepStack 原位注入 · 0 额外长度)
          </text>

          {[
            { y: 460, label: 'LLM Layer 0', ds: '+ DeepStack #0' },
            { y: 406, label: 'LLM Layer 1', ds: '+ DeepStack #1' },
            { y: 358, label: 'LLM Layer 2', ds: '+ DeepStack #2' },
          ].map((ly) => (
            <g key={ly.label}>
              <rect
                x="518"
                y={ly.y}
                width="308"
                height="36"
                rx="8"
                className="fill-sky-100/90 stroke-sky-500 dark:fill-sky-950/60"
                strokeWidth="1.3"
              />
              <text x="615" y={ly.y + 22} textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
                {ly.label} (QK-Norm + {config.isMoe ? 'MoE' : 'SwiGLU'})
              </text>
              <rect x="720" y={ly.y + 6} width="98" height="24" rx="6" className="fill-fuchsia-600" />
              <text x="769" y={ly.y + 22} textAnchor="middle" className="fill-white font-mono text-[9px] font-bold">
                {ly.ds}
              </text>
            </g>
          ))}
        </g>

        <line x1="670" y1="334" x2="670" y2="306" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />

        {/* Remaining Qwen3 Decoder Layers (3 .. N-1) */}
        <g onClick={() => onSelectModule(5)} className="cursor-pointer">
          <rect
            x="496"
            y="150"
            width="348"
            height="154"
            rx="16"
            className="fill-slate-100/80 dark:fill-slate-900/70"
            stroke={strokeOf(5, '#0284c7')}
            strokeWidth={swOf(5)}
          />
          <text x="866" y="232" textAnchor="middle" className="fill-sky-600 font-mono text-[14px] font-extrabold dark:fill-sky-400">
            {config.numHiddenLayers - 3}×
          </text>
          <text x="510" y="168" className="fill-slate-500 font-mono text-[9.5px] font-bold dark:fill-slate-400">
            5. Qwen3 Decoder Layers 3 .. {config.numHiddenLayers - 1} (256K Context)
          </text>

          {/* QK-Norm GQA */}
          <rect x="524" y="242" width="292" height="46" rx="9" className="fill-sky-200/85 stroke-sky-600 dark:fill-sky-900/60" strokeWidth="1.5" />
          <text x="670" y="262" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
            GQA + QK-Norm (attention_bias=False)
          </text>
          <text x="670" y="278" textAnchor="middle" className="fill-sky-900 font-mono text-[9.5px] dark:fill-sky-200">
            {config.numAttentionHeads}Q / {config.numKeyValueHeads}KV · head_dim=128 · q_norm &amp; k_norm
          </text>

          <line x1="670" y1="242" x2="670" y2="226" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3-arrow)" />

          {/* Dense SwiGLU OR Sparse MoE */}
          <rect
            x="524"
            y="180"
            width="292"
            height="44"
            rx="9"
            className={
              config.isMoe
                ? 'fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60'
                : 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60'
            }
            strokeWidth="1.5"
          />
          <text x="670" y="200" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-white">
            {config.isMoe
              ? `Sparse MoE Router (${config.numExperts} 专家 · Top-${config.numExpertsPerTok} 激活)`
              : `SwiGLU FFN (${config.hiddenSize} → ${config.intermediateSize} → ${config.hiddenSize})`}
          </text>
          <text x="670" y="215" textAnchor="middle" className="fill-slate-700 font-mono text-[9.5px] dark:fill-slate-300">
            {config.isMoe
              ? `总参数 ${config.totalParams} · 每 Token 仅激活 ${config.activeParams} (norm_topk_prob)`
              : `Dense Qwen3 MLP (SiLU 门控)`}
          </text>
        </g>

        {/* Module 3: Interleaved-MRoPE Side Box */}
        <g onClick={() => onSelectModule(3)} className="cursor-pointer">
          <rect
            x="854"
            y="246"
            width="80"
            height="86"
            rx="10"
            className="fill-violet-100 dark:fill-violet-950/70"
            stroke={strokeOf(3, '#7c3aed')}
            strokeWidth={swOf(3)}
          />
          <text x="894" y="266" textAnchor="middle" className="fill-violet-900 text-[10px] font-bold dark:fill-violet-100">
            3. Interleaved
          </text>
          <text x="894" y="280" textAnchor="middle" className="fill-violet-900 text-[10px] font-bold dark:fill-violet-100">
            M-RoPE
          </text>
          <text x="894" y="297" textAnchor="middle" className="fill-violet-700 font-mono text-[9px] dark:fill-violet-300">
            [24, 20, 20]
          </text>
          <text x="894" y="311" textAnchor="middle" className="fill-violet-700 font-mono text-[8.5px] dark:fill-violet-300">
            T-H-W 交错
          </text>
          <text x="894" y="324" textAnchor="middle" className="fill-violet-600 font-mono text-[8.5px] dark:fill-violet-300">
            θ = 5M
          </text>
          <line x1="854" y1="268" x2="818" y2="268" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#q3-arrow-violet)" />
        </g>

        {/* Top Output: Final RMSNorm -> LM Head -> Softmax */}
        <line x1="670" y1="150" x2="670" y2="116" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />
        <rect x="540" y="76" width="260" height="38" rx="9" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.5" />
        <text x="670" y="94" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-indigo-100">
          Final RMSNorm → LM Head ({config.vocabSize.toLocaleString()})
        </text>
        <text x="670" y="108" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] dark:fill-indigo-300">
          Softmax &amp; Autoregressive Decoding
        </text>
        <line x1="670" y1="76" x2="670" y2="34" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3-arrow)" />
        <text x="670" y="22" textAnchor="middle" className="fill-emerald-700 text-[12.5px] font-extrabold dark:fill-emerald-400">
          更精细的空间定位 + 秒级视频事件定位输出
        </text>
      </svg>
    </div>
  );
};
