import React from 'react';
import { Qwen35MemoryComparison } from '../data/qwen35vlSpecs';

interface Qwen35DiagramProps {
  mem: Qwen35MemoryComparison;
  activeModuleIdx: number; // 1..5
  onSelectModule: (idx: number) => void;
}

export const Qwen35VLPaperDiagram: React.FC<Qwen35DiagramProps> = ({
  mem,
  activeModuleIdx,
  onSelectModule,
}) => {
  const { config } = mem;
  const superBlocks = config.numFullAttnLayers; // N / 4

  const isAct = (idx: number) => activeModuleIdx === idx;
  const strokeOf = (idx: number, normal: string) => (isAct(idx) ? '#0891b2' : normal);
  const swOf = (idx: number) => (isAct(idx) ? 2.8 : 1.5);

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0c1322]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Figure: Qwen3.5 Full Architecture（3:1 混合线性/全局注意力 + 原生早期融合 + Shared/Routed MoE）
        </span>
        <span className="font-mono">
          {config.name} · {config.numLinearLayers} Linear + {config.numFullAttnLayers} Full ({superBlocks}× Super-Blocks)
        </span>
      </div>

      <svg
        viewBox="0 0 940 760"
        className="mx-auto h-auto w-full min-w-[760px] select-none"
        role="img"
        aria-label="Qwen3.5 Hybrid Architecture Diagram"
      >
        <defs>
          <marker id="q35-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" className="fill-slate-600 dark:fill-slate-300" />
          </marker>
          <marker id="q35-arr-cyan" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#0891b2" />
          </marker>
          <marker id="q35-arr-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#7c3aed" />
          </marker>
        </defs>

        {/* ============================================================== */}
        {/* LEFT COLUMN: NATIVE EARLY-FUSION VISION FRONTEND               */}
        {/* ============================================================== */}
        <g onClick={() => onSelectModule(5)} className="cursor-pointer">
          <text x="175" y="742" textAnchor="middle" className="fill-slate-700 text-[11.5px] font-bold dark:fill-slate-200">
            Image / Long Video / GUI Stream
          </text>
          <line x1="175" y1="724" x2="175" y2="684" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />

          <rect x="48" y="622" width="254" height="60" rx="10" className="fill-amber-100/90 dark:fill-amber-950/60" stroke={strokeOf(5, '#f59e0b')} strokeWidth={swOf(5)} />
          <text x="175" y="645" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
            5. Native Early-Fusion Patch16
          </text>
          <text x="175" y="663" textAnchor="middle" className="fill-amber-900 font-mono text-[9.5px] dark:fill-amber-300">
            Conv3d(2×16×16 → 1152) + 48×48 PosEmbed
          </text>
          <line x1="175" y1="622" x2="175" y2="574" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />

          <rect x="48" y="458" width="254" height="114" rx="14" className="fill-orange-100/85 dark:fill-orange-950/55" stroke={strokeOf(5, '#ea580c')} strokeWidth={swOf(5)} />
          <text x="175" y="486" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-orange-100">
            27× Qwen3_5VisionBlock
          </text>
          <text x="175" y="505" textAnchor="middle" className="fill-orange-900 font-mono text-[9.5px] dark:fill-orange-300">
            1152d · 16H · 2D-RoPE · gelu_pytorch_tanh
          </text>
          <rect x="66" y="520" width="218" height="36" rx="7" className="fill-white/85 stroke-orange-300 dark:fill-slate-900/85 dark:stroke-orange-700" />
          <text x="175" y="536" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-300">
            deepstack_visual_indexes = []
          </text>
          <text x="175" y="549" textAnchor="middle" className="fill-slate-500 font-mono text-[8.5px]">
            原生联合预训练，无需外挂 DeepStack
          </text>

          <line x1="175" y1="458" x2="175" y2="412" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />

          <rect x="48" y="354" width="254" height="56" rx="10" className="fill-violet-100/95 dark:fill-violet-950/60" stroke={strokeOf(5, '#7c3aed')} strokeWidth={swOf(5)} />
          <text x="175" y="376" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
            2×2 PatchMerger → {config.hiddenSize}d
          </text>
          <text x="175" y="394" textAnchor="middle" className="fill-violet-800 font-mono text-[9.5px] dark:fill-violet-300">
            直接注入早期融合多模态序列
          </text>
        </g>

        {/* Bridge arrow from Vision Merger to LLM Early Fusion */}
        <path
          d="M 302 382 L 354 382 L 354 648 L 434 648"
          fill="none"
          stroke="#7c3aed"
          strokeWidth="2.2"
          markerEnd="url(#q35-arr-violet)"
        />

        {/* ============================================================== */}
        {/* RIGHT COLUMN: 3:1 HYBRID ATTENTION + SHARED/ROUTED MOE         */}
        {/* ============================================================== */}
        <text x="646" y="742" textAnchor="middle" className="fill-slate-700 text-[11.5px] font-bold dark:fill-slate-200">
          Multimodal Input IDs (248,320 扩容词表 · &lt;|image_pad|&gt;=248056)
        </text>
        <line x1="646" y1="724" x2="646" y2="682" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />

        <rect x="436" y="624" width="420" height="56" rx="10" className="fill-violet-100/90 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.5" />
        <text x="646" y="646" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
          Token Embedding (248,320 Vocab) + Early Fusion
        </text>
        <text x="646" y="664" textAnchor="middle" className="fill-violet-800 font-mono text-[9.5px] dark:fill-violet-300">
          inputs_embeds: [1, L, {config.hiddenSize}] (原生支持 256K → 1M 上下文)
        </text>
        <line x1="646" y1="624" x2="646" y2="578" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />

        {/* Outer Super-Block: 3:1 Hybrid Pattern (Repeated superBlocks times) */}
        <g onClick={() => onSelectModule(1)} className="cursor-pointer">
          <rect
            x="404"
            y="148"
            width="454"
            height="428"
            rx="18"
            className="fill-slate-100/80 dark:fill-slate-900/70"
            stroke={strokeOf(1, '#0891b2')}
            strokeWidth={swOf(1)}
          />
          <text x="376" y="366" textAnchor="middle" className="fill-cyan-600 font-mono text-[15px] font-extrabold dark:fill-cyan-400">
            {superBlocks}×
          </text>
          <text x="420" y="166" className="fill-cyan-700 font-mono text-[9.5px] font-bold dark:fill-cyan-300">
            1. 3:1 Hybrid Super-Block ({config.numHiddenLayers} Layers = {config.numLinearLayers} DeltaNet + {config.numFullAttnLayers} Full)
          </text>
        </g>

        {/* ---- BOTTOM HALF OF SUPER-BLOCK: 3x GATED DELTANET (75%) ---- */}
        <g onClick={() => onSelectModule(2)} className="cursor-pointer">
          <rect
            x="424"
            y="388"
            width="414"
            height="174"
            rx="14"
            className="fill-cyan-50/90 dark:fill-cyan-950/40"
            stroke={strokeOf(2, '#06b6d4')}
            strokeWidth={swOf(2)}
          />
          <text x="438" y="406" className="fill-cyan-800 font-mono text-[10px] font-extrabold dark:fill-cyan-300">
            2. Gated DeltaNet × 3 层 (75% · O(L) 线性循环状态机)
          </text>

          <rect x="444" y="494" width="374" height="54" rx="9" className="fill-cyan-100 stroke-cyan-500 dark:fill-cyan-900/60" strokeWidth="1.5" />
          <text x="631" y="514" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-cyan-100">
            Conv1d(k=4) + Delta Rule 状态矩阵 S ({config.linearNumVHeads}×128×128 FP32)
          </text>
          <text x="631" y="532" textAnchor="middle" className="fill-cyan-900 font-mono text-[9.5px] dark:fill-cyan-200">
            S_t = α_t·S_(t-1)(I - β_t k kᵀ) + β_t k vᵀ → RMSNormGated(z)
          </text>

          <line x1="631" y1="494" x2="631" y2="468" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35-arr)" />
        </g>

        {/* MoE / FFN inside DeltaNet sub-block */}
        <g onClick={() => onSelectModule(4)} className="cursor-pointer">
          <rect
            x="444"
            y="418"
            width="374"
            height="48"
            rx="9"
            className={config.isMoe ? 'fill-indigo-100 dark:fill-indigo-950/60' : 'fill-emerald-100 dark:fill-emerald-950/60'}
            stroke={strokeOf(4, config.isMoe ? '#6366f1' : '#10b981')}
            strokeWidth={swOf(4)}
          />
          <text x="631" y="438" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-white">
            {config.isMoe
              ? `4. Shared Expert (1) + Routed MoE (Top-${config.numExpertsPerTok} / ${config.numExperts})`
              : `SwiGLU FFN (${config.hiddenSize} → ${config.intermediateSize})`}
          </text>
          <text x="631" y="454" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-300">
            {config.isMoe
              ? `每 Token 仅激活 ${config.activeParams} / ${config.totalParams} · 固定状态 O(1) 显存`
              : `Dense SwiGLU · 残差连接贯穿`}
          </text>
        </g>

        <line x1="631" y1="388" x2="631" y2="360" className="stroke-cyan-600" strokeWidth="1.8" markerEnd="url(#q35-arr-cyan)" />

        {/* ---- TOP HALF OF SUPER-BLOCK: 1x FULL GATED ATTENTION (25%) ---- */}
        <g onClick={() => onSelectModule(3)} className="cursor-pointer">
          <rect
            x="424"
            y="180"
            width="414"
            height="178"
            rx="14"
            className="fill-sky-50/90 dark:fill-sky-950/35"
            stroke={strokeOf(3, '#0284c7')}
            strokeWidth={swOf(3)}
          />
          <text x="438" y="198" className="fill-sky-800 font-mono text-[10px] font-extrabold dark:fill-sky-300">
            3. Full Gated Attention × 1 层 (25% · 全局精确检索锚点)
          </text>

          <rect x="444" y="286" width="374" height="58" rx="9" className="fill-sky-200/85 stroke-sky-600 dark:fill-sky-900/60" strokeWidth="1.5" />
          <text x="631" y="306" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
            GQA (head_dim=256, {config.numAttentionHeads}Q/{config.numKeyValueHeads}KV) + QK-Norm
          </text>
          <text x="631" y="322" textAnchor="middle" className="fill-sky-900 font-mono text-[9.5px] dark:fill-sky-200">
            Output × sigmoid(gate) 消除 Attention Sink
          </text>
          <text x="631" y="336" textAnchor="middle" className="fill-violet-700 font-mono text-[9px] font-bold dark:fill-violet-300">
            Partial M-RoPE: 仅 25%(64d) 旋转 [11,11,10] · 75%(192d) NoPE
          </text>

          <line x1="631" y1="286" x2="631" y2="260" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35-arr)" />

          <rect
            x="444"
            y="212"
            width="374"
            height="46"
            rx="9"
            className={config.isMoe ? 'fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60' : 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60'}
            strokeWidth="1.5"
          />
          <text x="631" y="232" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-white">
            {config.isMoe ? `Shared + Top-${config.numExpertsPerTok} / ${config.numExperts} MoE` : 'Dense SwiGLU FFN'}
          </text>
          <text x="631" y="248" textAnchor="middle" className="fill-slate-600 font-mono text-[9.5px] dark:fill-slate-300">
            仅这 25% 层需要 O(L) KV Cache（长上下文显存暴降 {mem.memorySavedPct.toFixed(0)}%！）
          </text>
        </g>

        {/* Partial M-RoPE side badge */}
        <g onClick={() => onSelectModule(3)} className="cursor-pointer">
          <rect x="866" y="280" width="68" height="72" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/70" strokeWidth="1.4" />
          <text x="900" y="299" textAnchor="middle" className="fill-violet-900 font-mono text-[9px] font-bold dark:fill-violet-100">Partial</text>
          <text x="900" y="312" textAnchor="middle" className="fill-violet-900 font-mono text-[9px] font-bold dark:fill-violet-100">M-RoPE</text>
          <text x="900" y="326" textAnchor="middle" className="fill-violet-700 font-mono text-[8.5px] dark:fill-violet-300">[11,11,10]</text>
          <text x="900" y="340" textAnchor="middle" className="fill-violet-600 font-mono text-[8.5px] dark:fill-violet-300">θ = 10M</text>
          <line x1="866" y1="315" x2="820" y2="315" stroke="#7c3aed" strokeWidth="1.6" markerEnd="url(#q35-arr-violet)" />
        </g>

        {/* Top Output: Final RMSNorm -> LM Head (248,320) + MTP */}
        <line x1="631" y1="148" x2="631" y2="112" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />
        <g onClick={() => onSelectModule(5)} className="cursor-pointer">
          <rect x="466" y="64" width="330" height="46" rx="10" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.5" />
          <text x="631" y="84" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-indigo-100">
            Final RMSNorm → LM Head (248,320) + MTP Head
          </text>
          <text x="631" y="100" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] dark:fill-indigo-300">
            内置 Multi-Token Prediction (mtp=1) 加速投机解码
          </text>
        </g>
        <line x1="631" y1="64" x2="631" y2="30" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35-arr)" />
        <text x="631" y="20" textAnchor="middle" className="fill-emerald-700 text-[12.5px] font-extrabold dark:fill-emerald-400">
          高吞吐、低显存的原生多模态智能体输出
        </text>
      </svg>
    </div>
  );
};
