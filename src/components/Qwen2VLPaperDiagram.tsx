import React from 'react';
import { PipelineTensorShapes } from '../data/qwen2vlSpecs';

interface PaperDiagramProps {
  shapes: PipelineTensorShapes;
  activeStep: number;
  phase: 'prefill' | 'decode';
  onSelectStep: (step: number) => void;
}

/**
 * Classic "Attention Is All You Need" (Vaswani et al., 2017) vertical bottom-to-top
 * academic architecture diagram for Qwen2-VL, with clickable blocks and live tensor shapes.
 */
export const Qwen2VLPaperDiagram: React.FC<PaperDiagramProps> = ({
  shapes,
  activeStep,
  phase,
  onSelectStep,
}) => {
  const { config } = shapes;
  const L = shapes.totalSeqLen;
  const qLen = phase === 'prefill' ? L : 1;
  const kvLen = phase === 'prefill' ? L : L + 1;

  const isAct = (step: number) => activeStep === step;
  const boxStroke = (step: number, normal: string) =>
    isAct(step) ? '#4f46e5' : normal;
  const boxStrokeWidth = (step: number) => (isAct(step) ? 2.8 : 1.5);

  const dimVision = phase === 'decode' ? 0.45 : 1;

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0c1322]">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] text-slate-500 dark:text-slate-400">
        <span className="font-semibold text-slate-700 dark:text-slate-200">
          Figure: Qwen2-VL Full Architecture（经典 Transformer 论文自底向上视角 · 点击任意模块联动下方解析）
        </span>
        <span className="font-mono">
          ↑ 数据自底向上流动 · ⊕ 残差连接 · N× 堆叠层 · {config.name}
        </span>
      </div>

      <svg
        viewBox="0 0 920 760"
        className="mx-auto h-auto w-full min-w-[740px] select-none"
        role="img"
        aria-label="Qwen2-VL Classic Transformer Paper Style Architecture Diagram"
      >
        <defs>
          <marker
            id="paper-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" className="fill-slate-600 dark:fill-slate-300" />
          </marker>
          <marker
            id="paper-arrow-violet"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#7c3aed" />
          </marker>
        </defs>

        {/* ================================================================ */}
        {/* LEFT COLUMN: VISION ENCODER (Bottom-to-Top)                      */}
        {/* ================================================================ */}
        <g opacity={dimVision}>
          {/* Outer 32x Vision Transformer Block Container */}
          <rect
            x="64"
            y="232"
            width="284"
            height="288"
            rx="16"
            className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-900/70 dark:stroke-slate-700"
            strokeWidth="1.6"
          />
          <text
            x="38"
            y="386"
            textAnchor="middle"
            className="fill-amber-600 font-mono text-[14px] font-extrabold dark:fill-amber-400"
          >
            32×
          </text>
          <text
            x="78"
            y="250"
            className="fill-slate-500 font-mono text-[9.5px] font-bold dark:fill-slate-400"
          >
            Qwen2VLVisionBlock (675M ViT)
          </text>

          {/* Bottom Input Label */}
          <text x="206" y="742" textAnchor="middle" className="fill-slate-700 text-[12px] font-bold dark:fill-slate-200">
            {shapes.mode === 'image'
              ? `Input Image (3, ${shapes.rawHeight}, ${shapes.rawWidth})`
              : `Input Video (${shapes.framesInput}f, 3, ${shapes.rawHeight}, ${shapes.rawWidth})`}
          </text>
          <line x1="206" y1="724" x2="206" y2="692" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

          {/* Step 1: Smart Resize & Patchify */}
          <g onClick={() => onSelectStep(1)} className="cursor-pointer">
            <rect
              x="90"
              y="638"
              width="232"
              height="52"
              rx="10"
              className="fill-amber-100/90 dark:fill-amber-950/60"
              stroke={boxStroke(1, '#f59e0b')}
              strokeWidth={boxStrokeWidth(1)}
            />
            <text x="206" y="660" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
              Smart Resize &amp; Patchify
            </text>
            <text x="206" y="678" textAnchor="middle" className="fill-amber-800 font-mono text-[10px] dark:fill-amber-300">
              [{shapes.numRawPatches}, 1176] · grid [{shapes.gridT},{shapes.gridH},{shapes.gridW}]
            </text>
          </g>
          <line x1="206" y1="638" x2="206" y2="604" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

          {/* Step 3: 3D Conv PatchEmbed */}
          <g onClick={() => onSelectStep(3)} className="cursor-pointer">
            <rect
              x="90"
              y="550"
              width="232"
              height="52"
              rx="10"
              className="fill-orange-100/90 dark:fill-orange-950/60"
              stroke={boxStroke(3, '#ea580c')}
              strokeWidth={boxStrokeWidth(3)}
            />
            <text x="206" y="572" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-orange-100">
              3D Conv PatchEmbed
            </text>
            <text x="206" y="590" textAnchor="middle" className="fill-orange-800 font-mono text-[10px] dark:fill-orange-300">
              Conv3d(2×14×14) → [{shapes.numRawPatches}, 1280]
            </text>
          </g>
          <line x1="206" y1="550" x2="206" y2="504" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

          {/* Inside 32x Vision Block (Step 4) */}
          <g onClick={() => onSelectStep(4)} className="cursor-pointer">
            {/* Sub-layer 1: Pre-LN + Vision Attention + Residual */}
            <rect
              x="120"
              y="476"
              width="172"
              height="26"
              rx="6"
              className="fill-yellow-100 dark:fill-yellow-950/60"
              stroke={boxStroke(4, '#ca8a04')}
              strokeWidth={isAct(4) ? 2 : 1.2}
            />
            <text x="206" y="493" textAnchor="middle" className="fill-slate-800 text-[11px] font-semibold dark:fill-yellow-100">
              LayerNorm (1280)
            </text>

            {/* Q/K/V triple fork */}
            <path d="M 206 476 L 206 462 M 162 468 L 250 468 M 162 468 L 162 456 M 206 468 L 206 456 M 250 468 L 250 456" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.3" />

            <rect
              x="120"
              y="414"
              width="172"
              height="42"
              rx="8"
              className="fill-amber-200/80 dark:fill-amber-900/60"
              stroke={boxStroke(4, '#d97706')}
              strokeWidth={boxStrokeWidth(4)}
            />
            <text x="206" y="432" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-amber-100">
              Vision Multi-Head Attn
            </text>
            <text x="206" y="447" textAnchor="middle" className="fill-amber-900 font-mono text-[9.5px] dark:fill-amber-200">
              16 Heads · 80d · cu_seqlens
            </text>

            {/* 2D-RoPE side pill */}
            <rect x="70" y="422" width="42" height="26" rx="6" className="fill-violet-100 stroke-violet-400 dark:fill-violet-950/70" strokeWidth="1.2" />
            <text x="91" y="438" textAnchor="middle" className="fill-violet-800 font-mono text-[8.5px] font-bold dark:fill-violet-200">
              2D-RoPE
            </text>
            <line x1="112" y1="435" x2="120" y2="435" stroke="#7c3aed" strokeWidth="1.4" />

            {/* Residual Add #1 */}
            <line x1="206" y1="414" x2="206" y2="398" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.4" />
            <circle cx="206" cy="390" r="9" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.4" />
            <text x="206" y="394" textAnchor="middle" className="fill-slate-800 text-[12px] font-bold dark:fill-slate-100">+</text>
            {/* Residual skip curve around Vision Attn */}
            <path
              d="M 206 510 L 326 510 L 326 390 L 217 390"
              fill="none"
              className="stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="1.3"
              strokeDasharray="3 2"
              markerEnd="url(#paper-arrow)"
            />

            {/* Sub-layer 2: Pre-LN + Vision MLP + Residual */}
            <line x1="206" y1="381" x2="206" y2="368" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.4" />
            <rect
              x="120"
              y="342"
              width="172"
              height="26"
              rx="6"
              className="fill-yellow-100 dark:fill-yellow-950/60"
              stroke={boxStroke(4, '#ca8a04')}
              strokeWidth={isAct(4) ? 2 : 1.2}
            />
            <text x="206" y="359" textAnchor="middle" className="fill-slate-800 text-[11px] font-semibold dark:fill-yellow-100">
              LayerNorm (1280)
            </text>
            <line x1="206" y1="342" x2="206" y2="332" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.4" />

            <rect
              x="120"
              y="294"
              width="172"
              height="38"
              rx="8"
              className="fill-emerald-100/90 dark:fill-emerald-950/60"
              stroke={boxStroke(4, '#10b981')}
              strokeWidth={boxStrokeWidth(4)}
            />
            <text x="206" y="311" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-emerald-100">
              Vision MLP (QuickGELU)
            </text>
            <text x="206" y="325" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] dark:fill-emerald-300">
              1280 → 5120 → 1280
            </text>

            {/* Residual Add #2 */}
            <line x1="206" y1="294" x2="206" y2="282" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.4" />
            <circle cx="206" cy="274" r="9" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.4" />
            <text x="206" y="278" textAnchor="middle" className="fill-slate-800 text-[12px] font-bold dark:fill-slate-100">+</text>
            <path
              d="M 206 376 L 326 376 L 326 274 L 217 274"
              fill="none"
              className="stroke-slate-500 dark:stroke-slate-400"
              strokeWidth="1.3"
              strokeDasharray="3 2"
              markerEnd="url(#paper-arrow)"
            />
          </g>

          {/* Arrow ViT -> PatchMerger */}
          <line x1="206" y1="265" x2="206" y2="218" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

          {/* Step 5: 2x2 PatchMerger */}
          <g onClick={() => onSelectStep(5)} className="cursor-pointer">
            <rect
              x="76"
              y="156"
              width="260"
              height="60"
              rx="10"
              className="fill-violet-100/95 dark:fill-violet-950/60"
              stroke={boxStroke(5, '#7c3aed')}
              strokeWidth={boxStrokeWidth(5)}
            />
            <text x="206" y="178" textAnchor="middle" className="fill-slate-900 text-[12.5px] font-bold dark:fill-violet-100">
              2×2 PatchMerger (Projector)
            </text>
            <text x="206" y="195" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
              LN → Concat 5120 → GELU MLP → {config.hiddenSize}
            </text>
            <text x="206" y="209" textAnchor="middle" className="fill-violet-600 font-mono text-[10px] font-bold dark:fill-violet-300">
              [{shapes.numMergedVisionTokens}, {config.hiddenSize}] (Token ÷4)
            </text>
          </g>

          {/* Cross-Modal Bridge Arrow: PatchMerger -> Multimodal Fusion on Right */}
          <path
            d="M 336 186 L 392 186 L 392 576 L 468 576"
            fill="none"
            stroke="#7c3aed"
            strokeWidth="2.2"
            className={activeStep === 5 || activeStep === 6 ? 'animate-flow' : ''}
            markerEnd="url(#paper-arrow-violet)"
          />
          <rect x="348" y="346" width="88" height="34" rx="6" className="fill-violet-50 stroke-violet-300 dark:fill-violet-950/90 dark:stroke-violet-700" strokeWidth="1" />
          <text x="392" y="360" textAnchor="middle" className="fill-violet-700 font-mono text-[9.5px] font-bold dark:fill-violet-300">
            Visual Tokens
          </text>
          <text x="392" y="373" textAnchor="middle" className="fill-violet-600 font-mono text-[9.5px] dark:fill-violet-300">
            [{shapes.numMergedVisionTokens}, {config.hiddenSize}]
          </text>
        </g>

        {/* ================================================================ */}
        {/* RIGHT COLUMN: QWEN2 LLM DECODER (Bottom-to-Top)                  */}
        {/* ================================================================ */}

        {/* Bottom Text Input */}
        <text x="640" y="742" textAnchor="middle" className="fill-slate-700 text-[12px] font-bold dark:fill-slate-200">
          Text Prompt + &lt;|vision_start|&gt; + {shapes.numMergedVisionTokens}×&lt;|{shapes.mode === 'image' ? 'image' : 'video'}_pad|&gt; + &lt;|vision_end|&gt;
        </text>
        <line x1="640" y1="724" x2="640" y2="692" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

        {/* Step 2: Tokenizer & Token Embedding */}
        <g onClick={() => onSelectStep(2)} className="cursor-pointer">
          <rect
            x="470"
            y="638"
            width="340"
            height="52"
            rx="10"
            className="fill-sky-100/90 dark:fill-sky-950/60"
            stroke={boxStroke(2, '#0284c7')}
            strokeWidth={boxStrokeWidth(2)}
          />
          <text x="640" y="660" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-sky-100">
            BPE Tokenizer &amp; Token Embedding
          </text>
          <text x="640" y="678" textAnchor="middle" className="fill-sky-800 font-mono text-[10px] dark:fill-sky-300">
            input_ids: [1, {L}] → embed_tokens: [1, {qLen}, {config.hiddenSize}]
          </text>
        </g>
        <line x1="640" y1="638" x2="640" y2="604" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

        {/* Step 6: Multimodal Sequence Fusion */}
        <g onClick={() => onSelectStep(6)} className="cursor-pointer">
          <rect
            x="470"
            y="550"
            width="340"
            height="52"
            rx="10"
            className="fill-violet-100/90 dark:fill-violet-950/60"
            stroke={boxStroke(6, '#7c3aed')}
            strokeWidth={boxStrokeWidth(6)}
          />
          <text x="640" y="572" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
            Multimodal Fusion (masked_scatter)
          </text>
          <text x="640" y="590" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            inputs_embeds: [1, {qLen}, {config.hiddenSize}]
          </text>
        </g>
        <line x1="640" y1="550" x2="640" y2="504" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

        {/* Outer N× Qwen2 Decoder Layer Box */}
        <rect
          x="456"
          y="202"
          width="368"
          height="318"
          rx="16"
          className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-900/70 dark:stroke-slate-700"
          strokeWidth="1.6"
        />
        <text
          x="856"
          y="372"
          textAnchor="middle"
          className="fill-sky-600 font-mono text-[15px] font-extrabold dark:fill-sky-400"
        >
          {config.numHiddenLayers}×
        </text>
        <text
          x="470"
          y="220"
          className="fill-slate-500 font-mono text-[9.5px] font-bold dark:fill-slate-400"
        >
          Qwen2VLDecoderLayer ({config.size} · {phase === 'prefill' ? 'Prefill' : 'Decode'})
        </text>

        {/* Step 7: M-RoPE Side Injection Box */}
        <g onClick={() => onSelectStep(7)} className="cursor-pointer">
          <rect
            x="836"
            y="412"
            width="76"
            height="64"
            rx="10"
            className="fill-violet-100 dark:fill-violet-950/70"
            stroke={boxStroke(7, '#7c3aed')}
            strokeWidth={boxStrokeWidth(7)}
          />
          <text x="874" y="432" textAnchor="middle" className="fill-violet-900 text-[11px] font-bold dark:fill-violet-100">
            M-RoPE
          </text>
          <text x="874" y="447" textAnchor="middle" className="fill-violet-700 font-mono text-[9px] dark:fill-violet-300">
            T / H / W
          </text>
          <text x="874" y="461" textAnchor="middle" className="fill-violet-700 font-mono text-[9px] dark:fill-violet-300">
            [16,24,24]
          </text>
          <line x1="836" y1="444" x2="770" y2="444" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#paper-arrow-violet)" />
        </g>

        {/* Step 8: Pre-RMSNorm #1 */}
        <g onClick={() => onSelectStep(8)} className="cursor-pointer">
          <rect
            x="512"
            y="476"
            width="256"
            height="28"
            rx="7"
            className="fill-yellow-100 dark:fill-yellow-950/60"
            stroke={boxStroke(8, '#ca8a04')}
            strokeWidth={boxStrokeWidth(8)}
          />
          <text x="640" y="494" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-yellow-100">
            RMSNorm (eps=1e-6)
          </text>
        </g>

        {/* Q/K/V triple fork */}
        <path d="M 640 476 L 640 462 M 565 468 L 715 468 M 565 468 L 565 456 M 640 468 L 640 456 M 715 468 L 715 456" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.4" />
        <text x="553" y="471" className="fill-slate-500 font-mono text-[8.5px] font-bold">Q</text>
        <text x="628" y="471" className="fill-slate-500 font-mono text-[8.5px] font-bold">K</text>
        <text x="721" y="471" className="fill-slate-500 font-mono text-[8.5px] font-bold">V</text>

        {/* Step 9: Causal GQA Attention + KV Cache */}
        <g onClick={() => onSelectStep(9)} className="cursor-pointer">
          <rect
            x="512"
            y="404"
            width="256"
            height="52"
            rx="10"
            className="fill-sky-200/85 dark:fill-sky-900/60"
            stroke={boxStroke(9, '#0284c7')}
            strokeWidth={boxStrokeWidth(9)}
          />
          <text x="640" y="424" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-sky-100">
            Causal GQA Attention (+ QKV Bias)
          </text>
          <text x="640" y="440" textAnchor="middle" className="fill-sky-900 font-mono text-[9.5px] dark:fill-sky-200">
            {config.numAttentionHeads}Q / {config.numKeyValueHeads}KV · head_dim=128 · KV Cache [{kvLen}]
          </text>
        </g>

        {/* Residual Add #1 */}
        <line x1="640" y1="404" x2="640" y2="386" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <circle cx="640" cy="376" r="10" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.5" />
        <text x="640" y="381" textAnchor="middle" className="fill-slate-800 text-[13px] font-bold dark:fill-slate-100">+</text>
        <path
          d="M 640 512 L 478 512 L 478 376 L 628 376"
          fill="none"
          className="stroke-slate-500 dark:stroke-slate-400"
          strokeWidth="1.4"
          strokeDasharray="3 2"
          markerEnd="url(#paper-arrow)"
        />

        {/* Step 8: Pre-RMSNorm #2 */}
        <line x1="640" y1="366" x2="640" y2="352" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <g onClick={() => onSelectStep(8)} className="cursor-pointer">
          <rect
            x="512"
            y="324"
            width="256"
            height="28"
            rx="7"
            className="fill-yellow-100 dark:fill-yellow-950/60"
            stroke={boxStroke(8, '#ca8a04')}
            strokeWidth={boxStrokeWidth(8)}
          />
          <text x="640" y="342" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-yellow-100">
            RMSNorm (Post-Attention)
          </text>
        </g>
        <line x1="640" y1="324" x2="640" y2="310" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />

        {/* Step 10 (part 1): SwiGLU FFN */}
        <g onClick={() => onSelectStep(10)} className="cursor-pointer">
          <rect
            x="512"
            y="264"
            width="256"
            height="46"
            rx="10"
            className="fill-emerald-100/95 dark:fill-emerald-950/60"
            stroke={boxStroke(10, '#10b981')}
            strokeWidth={boxStrokeWidth(10)}
          />
          <text x="640" y="284" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-emerald-100">
            SwiGLU Feed-Forward Network
          </text>
          <text x="640" y="300" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] dark:fill-emerald-300">
            {config.hiddenSize} → {config.intermediateSize} (SiLU Gate ⊗ Up) → {config.hiddenSize}
          </text>
        </g>

        {/* Residual Add #2 */}
        <line x1="640" y1="264" x2="640" y2="250" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
        <circle cx="640" cy="240" r="10" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.5" />
        <text x="640" y="245" textAnchor="middle" className="fill-slate-800 text-[13px] font-bold dark:fill-slate-100">+</text>
        <path
          d="M 640 360 L 478 360 L 478 240 L 628 240"
          fill="none"
          className="stroke-slate-500 dark:stroke-slate-400"
          strokeWidth="1.4"
          strokeDasharray="3 2"
          markerEnd="url(#paper-arrow)"
        />

        {/* Final RMSNorm -> LM Head -> Softmax (Top of Right Column) */}
        <line x1="640" y1="230" x2="640" y2="196" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />

        <g onClick={() => onSelectStep(10)} className="cursor-pointer">
          <rect
            x="530"
            y="168"
            width="220"
            height="26"
            rx="6"
            className="fill-yellow-100 dark:fill-yellow-950/60"
            stroke={boxStroke(10, '#ca8a04')}
            strokeWidth={1.3}
          />
          <text x="640" y="185" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-yellow-100">
            Final RMSNorm
          </text>
          <line x1="640" y1="168" x2="640" y2="148" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#paper-arrow)" />

          <rect
            x="512"
            y="108"
            width="256"
            height="38"
            rx="8"
            className="fill-indigo-100/90 dark:fill-indigo-950/60"
            stroke={boxStroke(10, '#6366f1')}
            strokeWidth={boxStrokeWidth(10)}
          />
          <text x="640" y="125" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-indigo-100">
            LM Head Linear ({config.hiddenSize} → {config.vocabSize.toLocaleString()})
          </text>
          <text x="640" y="139" textAnchor="middle" className="fill-indigo-700 font-mono text-[9.5px] dark:fill-indigo-300">
            logits: [1, 1, {config.vocabSize.toLocaleString()}]
          </text>
          <line x1="640" y1="108" x2="640" y2="88" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#paper-arrow)" />

          <rect
            x="546"
            y="54"
            width="188"
            height="32"
            rx="8"
            className="fill-rose-100/95 dark:fill-rose-950/60"
            stroke={boxStroke(10, '#e11d48')}
            strokeWidth={1.5}
          />
          <text x="640" y="74" textAnchor="middle" className="fill-rose-900 text-[12px] font-bold dark:fill-rose-100">
            Softmax &amp; Sampling
          </text>
        </g>

        <line x1="640" y1="54" x2="640" y2="30" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#paper-arrow)" />
        <text x="640" y="20" textAnchor="middle" className="fill-emerald-700 text-[12.5px] font-extrabold dark:fill-emerald-400">
          Output Token Probabilities → 「左前方」
        </text>
      </svg>
    </div>
  );
};
