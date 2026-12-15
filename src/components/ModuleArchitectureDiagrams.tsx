import React from 'react';

const DiagramFrame: React.FC<{
  caption: string;
  viewBox: string;
  children: React.ReactNode;
}> = ({ caption, viewBox, children }) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1120]">
    <svg
      viewBox={viewBox}
      className="mx-auto h-auto w-full max-w-[740px] min-w-[540px] select-none"
      role="img"
      aria-label={caption}
    >
      <defs>
        <marker
          id="mod-arrow"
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
          id="mod-arrow-violet"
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
      {children}
    </svg>
    <p className="mt-2.5 text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">
      {caption}
    </p>
  </div>
);

export const ModuleArchitectureDiagram: React.FC<{ moduleId: string }> = ({ moduleId }) => {
  switch (moduleId) {
    /* 01: Dynamic Resolution & Patchify */
    case 'dynamic-resolution':
      return (
        <DiagramFrame
          viewBox="0 0 700 320"
          caption="Figure 1: Naive Dynamic Resolution (smart_resize + 2×2 Spatial Group Patchify) 自底向上数据流"
        >
          {/* Bottom Input */}
          <text x="350" y="306" textAnchor="middle" className="fill-slate-700 font-mono text-[12px] font-bold dark:fill-slate-200">
            Raw Image (3, H, W)  /  Raw Video (F, 3, H, W)
          </text>
          <line x1="350" y1="290" x2="350" y2="262" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* smart_resize */}
          <rect x="150" y="214" width="400" height="46" rx="10" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.6" />
          <text x="350" y="234" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
            smart_resize(H, W, factor=28, min_pixels, max_pixels)
          </text>
          <text x="350" y="250" textAnchor="middle" className="fill-amber-800 font-mono text-[10px] dark:fill-amber-300">
            保持长宽比，高宽对齐为 28 (14×2) 的整数倍 → (3, H̄, W̄)
          </text>
          <line x1="350" y1="214" x2="350" y2="188" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* Normalize + 2x2 Permute */}
          <rect x="150" y="140" width="400" height="46" rx="10" className="fill-orange-100 stroke-orange-500 dark:fill-orange-950/60" strokeWidth="1.6" />
          <text x="350" y="160" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-orange-100">
            CLIP Normalize + 2×2 Spatial Block Permute
          </text>
          <text x="350" y="176" textAnchor="middle" className="fill-orange-800 font-mono text-[10px] dark:fill-orange-300">
            permute(0, 2, 5, 3, 6, 1, 4, 7) 使相邻 2×2 块在序列中紧邻
          </text>
          <line x1="350" y1="140" x2="350" y2="112" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* Temporal Expand + Flatten */}
          <rect x="150" y="64" width="400" height="46" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.6" />
          <text x="350" y="84" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
            Temporal Expand (T_patch=2) &amp; Flatten
          </text>
          <text x="350" y="100" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            单图复制为 2 帧；每个 Patch 展平为 3×2×14×14 = 1176 维
          </text>

          {/* Split outputs at top */}
          <path d="M 270 64 L 270 34" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <path d="M 430 64 L 430 34" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <text x="270" y="22" textAnchor="middle" className="fill-amber-700 font-mono text-[11.5px] font-bold dark:fill-amber-300">
            pixel_values: [N_patch, 1176]
          </text>
          <text x="450" y="22" textAnchor="middle" className="fill-violet-700 font-mono text-[11.5px] font-bold dark:fill-violet-300">
            grid_thw: [g_t, g_h, g_w]
          </text>
        </DiagramFrame>
      );

    /* 02: Tokenizer & Vision Placeholders */
    case 'tokenizer-special':
      return (
        <DiagramFrame
          viewBox="0 0 700 300"
          caption="Figure 2: Qwen2VLProcessor 视觉占位符展开与 BPE 分词流程"
        >
          {/* Dual inputs */}
          <text x="200" y="286" textAnchor="middle" className="fill-slate-700 font-mono text-[11.5px] font-bold dark:fill-slate-200">
            Chat Template Text + &lt;|image_pad|&gt;
          </text>
          <text x="510" y="286" textAnchor="middle" className="fill-amber-700 font-mono text-[11.5px] font-bold dark:fill-amber-300">
            grid_thw: [g_t, g_h, g_w]
          </text>
          <line x1="200" y1="270" x2="200" y2="236" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <line x1="510" y1="270" x2="510" y2="236" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          {/* Right: count N_vis */}
          <rect x="395" y="188" width="230" height="46" rx="10" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="510" y="208" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-amber-100">
            Compute Merged Token Count
          </text>
          <text x="510" y="224" textAnchor="middle" className="fill-amber-800 font-mono text-[10px] dark:fill-amber-300">
            N_vis = (g_t · g_h · g_w) // 4
          </text>

          {/* Left: Placeholder Expansion */}
          <rect x="75" y="188" width="250" height="46" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.5" />
          <text x="200" y="208" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-violet-100">
            Expand Vision Placeholders
          </text>
          <text x="200" y="224" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            &lt;|vision_start|&gt; + N_vis×&lt;|image_pad|&gt; + &lt;|vision_end|&gt;
          </text>
          <line x1="395" y1="211" x2="327" y2="211" stroke="#7c3aed" strokeWidth="1.6" markerEnd="url(#mod-arrow-violet)" />

          {/* Arrow up to BPE */}
          <line x1="200" y1="188" x2="200" y2="148" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* BPE Tokenizer */}
          <rect x="110" y="96" width="480" height="50" rx="10" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.6" />
          <text x="350" y="117" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-sky-100">
            Qwen2 Byte-Level BPE Tokenizer (Vocab = 151,643 + Special Tokens)
          </text>
          <text x="350" y="135" textAnchor="middle" className="fill-sky-800 font-mono text-[10px] dark:fill-sky-300">
            151652 (&lt;|vision_start|&gt;) · 151655 (&lt;|image_pad|&gt;) · 151653 (&lt;|vision_end|&gt;)
          </text>

          <line x1="350" y1="96" x2="350" y2="44" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <text x="350" y="28" textAnchor="middle" className="fill-sky-700 font-mono text-[12px] font-bold dark:fill-sky-300">
            input_ids: [1, L]  &amp;  attention_mask: [1, L]
          </text>
        </DiagramFrame>
      );

    /* 03: 3D Conv PatchEmbed */
    case 'patch-embed':
      return (
        <DiagramFrame
          viewBox="0 0 700 290"
          caption="Figure 3: PatchEmbed — 使用非重叠 3D 卷积统一图像与视频底层表征"
        >
          <text x="350" y="276" textAnchor="middle" className="fill-slate-700 font-mono text-[12px] font-bold dark:fill-slate-200">
            pixel_values: [N_patch, 1176]
          </text>
          <line x1="350" y1="260" x2="350" y2="232" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="165" y="186" width="370" height="44" rx="10" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="350" y="206" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
            Reshape / View to 5D Spatio-Temporal Cubes
          </text>
          <text x="350" y="222" textAnchor="middle" className="fill-amber-800 font-mono text-[10px] dark:fill-amber-300">
            [N_patch, C=3, T=2, H=14, W=14]
          </text>
          <line x1="350" y1="186" x2="350" y2="158" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="140" y="100" width="420" height="56" rx="10" className="fill-orange-100 stroke-orange-500 dark:fill-orange-950/60" strokeWidth="1.8" />
          <text x="350" y="122" textAnchor="middle" className="fill-slate-900 text-[12.5px] font-bold dark:fill-orange-100">
            nn.Conv3d(3 → 1280, kernel=(2, 14, 14), stride=(2, 14, 14), bias=False)
          </text>
          <text x="350" y="142" textAnchor="middle" className="fill-orange-800 font-mono text-[10px] dark:fill-orange-300">
            无重叠等价线性投影 W ∈ ℝ^(1280×1176) → [N_patch, 1280, 1, 1, 1]
          </text>
          <line x1="350" y1="100" x2="350" y2="48" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <text x="350" y="30" textAnchor="middle" className="fill-emerald-700 font-mono text-[12px] font-bold dark:fill-emerald-300">
            view(-1, 1280) → ViT Input Tokens: [N_patch, 1280]
          </text>
        </DiagramFrame>
      );

    /* 04: ViT Block + Axial 2D-RoPE (Classic Transformer Block Style!) */
    case 'vit-2drope':
      return (
        <DiagramFrame
          viewBox="0 0 700 410"
          caption="Figure 4: Qwen2VLVisionBlock (×32 Layers) — Pre-LayerNorm + 轴向 2D-RoPE 视觉全注意力 + QuickGELU MLP"
        >
          {/* Outer 32x Box */}
          <rect x="135" y="46" width="445" height="316" rx="16" className="fill-slate-100/80 stroke-slate-300 dark:fill-slate-900/70 dark:stroke-slate-700" strokeWidth="1.6" />
          <text x="612" y="210" textAnchor="middle" className="fill-amber-600 font-mono text-[16px] font-extrabold dark:fill-amber-400">
            32×
          </text>

          {/* Bottom input */}
          <text x="360" y="396" textAnchor="middle" className="fill-slate-700 font-mono text-[12px] font-bold dark:fill-slate-200">
            hidden_states: [N_patch, 1280]
          </text>
          <line x1="360" y1="380" x2="360" y2="338" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* Pre-LN 1 */}
          <rect x="235" y="308" width="250" height="28" rx="7" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.4" />
          <text x="360" y="326" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-yellow-100">
            LayerNorm (1280, eps=1e-6)
          </text>

          {/* Q/K/V fork */}
          <path d="M 360 308 L 360 294 M 280 300 L 440 300 M 280 300 L 280 286 M 360 300 L 360 286 M 440 300 L 440 286" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.4" />

          {/* Vision Attention */}
          <rect x="220" y="236" width="280" height="48" rx="10" className="fill-amber-200/85 stroke-amber-600 dark:fill-amber-900/60" strokeWidth="1.6" />
          <text x="360" y="256" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
            VisionAttention (16 Heads, head_dim=80)
          </text>
          <text x="360" y="273" textAnchor="middle" className="fill-amber-900 font-mono text-[9px] dark:fill-amber-200">
            Packed FlashAttn (cu_seqlens, is_causal=False)
          </text>

          {/* 2D-RoPE Side Injection */}
          <rect x="14" y="232" width="166" height="56" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/70" strokeWidth="1.5" />
          <text x="97" y="252" textAnchor="middle" className="fill-violet-900 text-[11.5px] font-bold dark:fill-violet-100">
            Axial 2D-RoPE
          </text>
          <text x="97" y="267" textAnchor="middle" className="fill-violet-700 font-mono text-[9.5px] dark:fill-violet-300">
            H (40d) || W (40d) → 80d
          </text>
          <text x="97" y="280" textAnchor="middle" className="fill-violet-600 font-mono text-[9px] dark:fill-violet-300">
            旋转 Q, K（相对 2D 偏移）
          </text>
          <line x1="180" y1="260" x2="218" y2="260" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#mod-arrow-violet)" />

          {/* Residual + #1 */}
          <line x1="360" y1="236" x2="360" y2="216" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
          <circle cx="360" cy="206" r="10" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.5" />
          <text x="360" y="211" textAnchor="middle" className="fill-slate-800 text-[13px] font-bold dark:fill-slate-100">+</text>
          <path d="M 360 348 L 542 348 L 542 206 L 372 206" fill="none" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" strokeDasharray="3 2" markerEnd="url(#mod-arrow)" />

          {/* Pre-LN 2 */}
          <line x1="360" y1="196" x2="360" y2="180" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
          <rect x="235" y="150" width="250" height="28" rx="7" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.4" />
          <text x="360" y="168" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-yellow-100">
            LayerNorm (1280, eps=1e-6)
          </text>
          <line x1="360" y1="150" x2="360" y2="136" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />

          {/* Vision MLP */}
          <rect x="235" y="92" width="250" height="42" rx="10" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.6" />
          <text x="360" y="110" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-emerald-100">
            VisionMlp (fc1 → QuickGELU → fc2)
          </text>
          <text x="360" y="125" textAnchor="middle" className="fill-emerald-800 font-mono text-[10px] dark:fill-emerald-300">
            1280 → 5120 → 1280
          </text>

          {/* Residual + #2 */}
          <line x1="360" y1="92" x2="360" y2="76" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
          <circle cx="360" cy="66" r="10" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.5" />
          <text x="360" y="71" textAnchor="middle" className="fill-slate-800 text-[13px] font-bold dark:fill-slate-100">+</text>
          <path d="M 360 190 L 542 190 L 542 66 L 372 66" fill="none" className="stroke-slate-500 dark:stroke-slate-400" strokeWidth="1.4" strokeDasharray="3 2" markerEnd="url(#mod-arrow)" />

          {/* Top Output */}
          <line x1="360" y1="56" x2="360" y2="28" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <text x="360" y="18" textAnchor="middle" className="fill-amber-700 font-mono text-[12px] font-bold dark:fill-amber-300">
            ViT Output: [N_patch, 1280] → 送入 PatchMerger
          </text>
        </DiagramFrame>
      );

    /* 05: PatchMerger */
    case 'patch-merger':
      return (
        <DiagramFrame
          viewBox="0 0 700 320"
          caption="Figure 5: PatchMerger — 2×2 空间拼接压缩与维度对齐投影器"
        >
          <text x="350" y="306" textAnchor="middle" className="fill-amber-700 font-mono text-[12px] font-bold dark:fill-amber-300">
            ViT Last Hidden State: [N_patch, 1280]
          </text>
          <line x1="350" y1="290" x2="350" y2="266" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="200" y="232" width="300" height="32" rx="8" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.5" />
          <text x="350" y="252" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-yellow-100">
            LayerNorm (1280, eps=1e-6)
          </text>
          <line x1="350" y1="232" x2="350" y2="208" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="160" y="164" width="380" height="42" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.6" />
          <text x="350" y="183" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
            Spatial 2×2 Concat: .view(-1, 5120)
          </text>
          <text x="350" y="199" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            4 个相邻 1280 维 Token 拼成 1 个 5120 维 → [N_patch / 4, 5120]
          </text>
          <line x1="350" y1="164" x2="350" y2="140" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="175" y="102" width="350" height="36" rx="8" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.5" />
          <text x="350" y="124" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-indigo-100">
            Linear(5120 → 5120) + GELU
          </text>
          <line x1="350" y1="102" x2="350" y2="82" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="175" y="44" width="350" height="36" rx="8" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.6" />
          <text x="350" y="66" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
            Linear(5120 → D_llm: 1536 / 3584 / 8192)
          </text>

          <line x1="350" y1="44" x2="350" y2="24" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <text x="350" y="14" textAnchor="middle" className="fill-violet-700 font-mono text-[11.5px] font-bold dark:fill-violet-300">
            Merged Visual Embeddings: [N_vis, D_llm] (Token 数压缩 4×)
          </text>
        </DiagramFrame>
      );

    /* 06: Multimodal Fusion */
    case 'multimodal-fusion':
      return (
        <DiagramFrame
          viewBox="0 0 700 280"
          caption="Figure 6: Token Embedding 与 masked_scatter 双路原位多模态融合"
        >
          {/* Left branch: Visual features */}
          <text x="160" y="266" textAnchor="middle" className="fill-amber-700 font-mono text-[11.5px] font-bold dark:fill-amber-300">
            image_embeds: [N_vis, D_llm]
          </text>
          <path d="M 160 250 L 160 132 L 222 132" fill="none" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#mod-arrow-violet)" />

          {/* Right branch: Text input_ids -> Embedding */}
          <text x="515" y="266" textAnchor="middle" className="fill-sky-700 font-mono text-[11.5px] font-bold dark:fill-sky-300">
            input_ids: [1, L]
          </text>
          <line x1="515" y1="250" x2="515" y2="220" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          <rect x="395" y="174" width="240" height="44" rx="10" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.5" />
          <text x="515" y="194" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
            nn.Embedding(Vocab, D_llm)
          </text>
          <text x="515" y="210" textAnchor="middle" className="fill-sky-800 font-mono text-[10px] dark:fill-sky-300">
            text_embeds: [1, L, D_llm]
          </text>
          <path d="M 515 174 L 515 132 L 478 132" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* Mask input from bottom center */}
          <rect x="255" y="182" width="120" height="36" rx="8" className="fill-slate-100 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600" strokeWidth="1.3" />
          <text x="315" y="198" textAnchor="middle" className="fill-slate-700 font-mono text-[10px] font-bold dark:fill-slate-200">
            image_mask
          </text>
          <text x="315" y="211" textAnchor="middle" className="fill-slate-500 font-mono text-[9px]">
            id == 151655
          </text>
          <line x1="315" y1="182" x2="315" y2="160" className="stroke-slate-500" strokeWidth="1.4" strokeDasharray="3 2" markerEnd="url(#mod-arrow)" />

          {/* Center masked_scatter */}
          <rect x="224" y="102" width="252" height="56" rx="12" className="fill-violet-100 stroke-violet-600 dark:fill-violet-950/60" strokeWidth="1.8" />
          <text x="350" y="126" textAnchor="middle" className="fill-slate-900 text-[12.5px] font-bold dark:fill-violet-100">
            masked_scatter(mask, image_embeds)
          </text>
          <text x="350" y="144" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            原位覆盖全部 &lt;|image_pad|&gt; 向量槽位
          </text>

          <line x1="350" y1="102" x2="350" y2="44" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.8" markerEnd="url(#mod-arrow)" />
          <text x="350" y="28" textAnchor="middle" className="fill-violet-700 font-mono text-[12px] font-bold dark:fill-violet-300">
            Unified Multimodal inputs_embeds: [1, L, D_llm]
          </text>
        </DiagramFrame>
      );

    /* 07: M-RoPE */
    case 'mrope':
      return (
        <DiagramFrame
          viewBox="0 0 700 330"
          caption="Figure 7: M-RoPE — 三维位置索引分解、按 [16, 24, 24] 频段重组并注入 Q/K"
        >
          {/* 3 bottom inputs */}
          <rect x="70" y="264" width="160" height="38" rx="8" className="fill-rose-100 stroke-rose-500 dark:fill-rose-950/60" strokeWidth="1.5" />
          <text x="150" y="281" textAnchor="middle" className="fill-rose-900 font-mono text-[11px] font-bold dark:fill-rose-100">
            pos_T [1, L]
          </text>
          <text x="150" y="295" textAnchor="middle" className="fill-rose-700 font-mono text-[9.5px] dark:fill-rose-300">
            × inv_freq[0:16]
          </text>

          <rect x="270" y="264" width="160" height="38" rx="8" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="350" y="281" textAnchor="middle" className="fill-amber-900 font-mono text-[11px] font-bold dark:fill-amber-100">
            pos_H [1, L]
          </text>
          <text x="350" y="295" textAnchor="middle" className="fill-amber-700 font-mono text-[9.5px] dark:fill-amber-300">
            × inv_freq[16:40]
          </text>

          <rect x="470" y="264" width="160" height="38" rx="8" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.5" />
          <text x="550" y="281" textAnchor="middle" className="fill-sky-900 font-mono text-[11px] font-bold dark:fill-sky-100">
            pos_W [1, L]
          </text>
          <text x="550" y="295" textAnchor="middle" className="fill-sky-700 font-mono text-[9.5px] dark:fill-sky-300">
            × inv_freq[40:64]
          </text>

          {/* Arrows up to Recomposition */}
          <line x1="150" y1="264" x2="150" y2="218" className="stroke-rose-500" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <line x1="350" y1="264" x2="350" y2="218" className="stroke-amber-500" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <line x1="550" y1="264" x2="550" y2="218" className="stroke-sky-500" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />

          {/* Recomposition bar */}
          <rect x="90" y="166" width="520" height="50" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.6" />
          <text x="350" y="187" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-violet-100">
            recomposition_frequencies: Concat([T:16, H:24, W:24]) → Duplicate ×2
          </text>
          <text x="350" y="205" textAnchor="middle" className="fill-violet-800 font-mono text-[10px] dark:fill-violet-300">
            cos, sin: [1, L, 128]  (rope_theta = 1,000,000)
          </text>

          <line x1="350" y1="166" x2="350" y2="128" stroke="#7c3aed" strokeWidth="1.8" markerEnd="url(#mod-arrow-violet)" />

          {/* apply_rotary_pos_emb */}
          <rect x="150" y="74" width="400" height="52" rx="10" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.6" />
          <text x="350" y="96" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-indigo-100">
            apply_rotary_pos_emb(Q, K, cos, sin)
          </text>
          <text x="350" y="114" textAnchor="middle" className="fill-indigo-800 font-mono text-[10px] dark:fill-indigo-300">
            q_rot = q ⊙ cos + rotate_half(q) ⊙ sin
          </text>

          <line x1="350" y1="74" x2="350" y2="34" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <text x="350" y="20" textAnchor="middle" className="fill-indigo-700 font-mono text-[12px] font-bold dark:fill-indigo-300">
            3D 空间感知的 Q_rot, K_rot → 送入 GQA 点积注意力
          </text>
        </DiagramFrame>
      );

    /* 08: RMSNorm & Residual Stream */
    case 'rmsnorm-residual':
      return (
        <DiagramFrame
          viewBox="0 0 700 310"
          caption="Figure 8: 左：Qwen2VLRMSNorm 内部算子流（FP32 防溢出）；右：Pre-Norm 双残差高速公路"
        >
          {/* Left: Inside RMSNorm */}
          <rect x="20" y="24" width="320" height="262" rx="14" className="fill-yellow-50/70 stroke-yellow-400 dark:fill-yellow-950/20 dark:stroke-yellow-700" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="180" y="44" textAnchor="middle" className="fill-yellow-800 font-mono text-[11px] font-bold dark:fill-yellow-300">
            Inside Qwen2VLRMSNorm
          </text>

          <text x="180" y="274" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            x [B, L, D] (BF16)
          </text>
          <line x1="180" y1="260" x2="180" y2="232" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="75" y="192" width="210" height="38" rx="8" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.4" />
          <text x="180" y="209" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-yellow-100">
            FP32: mean(x²) + ε (1e-6)
          </text>
          <text x="180" y="223" textAnchor="middle" className="fill-yellow-800 font-mono text-[9.5px] dark:fill-yellow-300">
            rsqrt(variance + ε)
          </text>
          <line x1="180" y1="192" x2="180" y2="162" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          {/* Multiply x * inv_rms */}
          <circle cx="180" cy="148" r="12" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.5" />
          <text x="180" y="153" textAnchor="middle" className="fill-slate-800 text-[13px] font-bold dark:fill-slate-100">⊗</text>
          <path d="M 180 248 L 48 248 L 48 148 L 166 148" fill="none" className="stroke-slate-500" strokeWidth="1.3" strokeDasharray="3 2" markerEnd="url(#mod-arrow)" />
          <line x1="180" y1="136" x2="180" y2="112" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="85" y="72" width="190" height="38" rx="8" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="180" y="90" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-amber-100">
            Cast BF16 ⊗ weight γ
          </text>
          <text x="180" y="103" textAnchor="middle" className="fill-amber-800 font-mono text-[9.5px] dark:fill-amber-300">
            γ ∈ ℝ^D (可学习缩放)
          </text>

          {/* Right: Pre-Norm Residual Highway */}
          <rect x="370" y="24" width="310" height="262" rx="14" className="fill-sky-50/60 stroke-sky-300 dark:fill-sky-950/20 dark:stroke-sky-800" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="525" y="44" textAnchor="middle" className="fill-sky-700 font-mono text-[11px] font-bold dark:fill-sky-300">
            Pre-Norm Residual Stream
          </text>

          <text x="525" y="274" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            h^(l)
          </text>
          <line x1="525" y1="260" x2="525" y2="232" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <rect x="445" y="200" width="160" height="30" rx="7" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.4" />
          <text x="525" y="219" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-yellow-100">
            RMSNorm
          </text>
          <line x1="525" y1="200" x2="525" y2="176" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="445" y="138" width="160" height="36" rx="8" className="fill-sky-200/85 stroke-sky-600 dark:fill-sky-900/60" strokeWidth="1.5" />
          <text x="525" y="160" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
            GQA Attn / SwiGLU
          </text>
          <line x1="525" y1="138" x2="525" y2="114" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <circle cx="525" cy="102" r="11" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.6" />
          <text x="525" y="107" textAnchor="middle" className="fill-slate-800 text-[14px] font-bold dark:fill-slate-100">+</text>
          <path d="M 525 246 L 642 246 L 642 102 L 538 102" fill="none" className="stroke-indigo-500" strokeWidth="1.8" markerEnd="url(#mod-arrow)" />
          <text x="652" y="178" className="fill-indigo-600 font-mono text-[9.5px] font-bold dark:fill-indigo-300" transform="rotate(-90 652 178)">
            Residual Highway
          </text>
          <line x1="525" y1="91" x2="525" y2="66" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <text x="525" y="60" textAnchor="middle" className="fill-sky-700 font-mono text-[11px] font-bold dark:fill-sky-300">
            h^(l+1)
          </text>
        </DiagramFrame>
      );

    /* 09: QKV / GQA / KV Cache (Classic Scaled Dot-Product + Multi-Head Attention Paper Style!) */
    case 'qkv-gqa-attention':
      return (
        <DiagramFrame
          viewBox="0 0 700 390"
          caption="Figure 9: Qwen2VLAttention — 带 Bias 的 Q/K/V 投影、M-RoPE、KV Cache 与 7:1 分组查询注意力"
        >
          {/* Input */}
          <text x="350" y="376" textAnchor="middle" className="fill-slate-700 font-mono text-[12px] font-bold dark:fill-slate-200">
            Normalized Hidden States: [B, q_len, D_llm]
          </text>
          {/* Triple fork */}
          <path d="M 350 360 L 350 340 M 140 344 L 560 344 M 140 344 L 140 324 M 350 344 L 350 324 M 560 344 L 560 324" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />

          {/* Q / K / V Linear + Bias */}
          <rect x="55" y="276" width="170" height="46" rx="9" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.5" />
          <text x="140" y="296" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-sky-100">
            q_proj (+ bias)
          </text>
          <text x="140" y="312" textAnchor="middle" className="fill-sky-800 font-mono text-[9.5px] dark:fill-sky-300">
            [B, 28, q_len, 128]
          </text>

          <rect x="265" y="276" width="170" height="46" rx="9" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="350" y="296" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-amber-100">
            k_proj (+ bias)
          </text>
          <text x="350" y="312" textAnchor="middle" className="fill-amber-800 font-mono text-[9.5px] dark:fill-amber-300">
            [B, 4, q_len, 128]
          </text>

          <rect x="475" y="276" width="170" height="46" rx="9" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.5" />
          <text x="560" y="296" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-emerald-100">
            v_proj (+ bias)
          </text>
          <text x="560" y="312" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] dark:fill-emerald-300">
            [B, 4, q_len, 128]
          </text>

          {/* M-RoPE on Q & K */}
          <line x1="140" y1="276" x2="140" y2="248" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <line x1="350" y1="276" x2="350" y2="248" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <rect x="75" y="216" width="340" height="30" rx="7" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/70" strokeWidth="1.5" />
          <text x="245" y="235" textAnchor="middle" className="fill-violet-900 text-[11px] font-bold dark:fill-violet-100">
            Apply M-RoPE (T/H/W) to Q &amp; K
          </text>

          {/* KV Cache + repeat_kv on K & V */}
          <line x1="350" y1="216" x2="350" y2="192" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <line x1="560" y1="276" x2="560" y2="192" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <rect x="300" y="156" width="320" height="34" rx="8" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.5" />
          <text x="460" y="177" textAnchor="middle" className="fill-indigo-900 text-[11px] font-bold dark:fill-indigo-100">
            KV Cache Update + repeat_kv (4 → 28 Heads, ×7)
          </text>

          {/* Scaled Dot-Product Attention */}
          <line x1="140" y1="216" x2="140" y2="138" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <line x1="460" y1="156" x2="460" y2="138" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="95" y="86" width="510" height="50" rx="10" className="fill-sky-200/85 stroke-sky-600 dark:fill-sky-900/60" strokeWidth="1.7" />
          <text x="350" y="108" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-sky-100">
            Scaled Dot-Product Attention: Softmax(QKᵀ / √128 + Causal Mask) · V
          </text>
          <text x="350" y="126" textAnchor="middle" className="fill-sky-900 font-mono text-[10px] dark:fill-sky-200">
            Concat 28 Heads → [B, q_len, 3584]
          </text>

          {/* o_proj */}
          <line x1="350" y1="86" x2="350" y2="66" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
          <rect x="215" y="34" width="270" height="30" rx="8" className="fill-slate-200 stroke-slate-500 dark:fill-slate-800 dark:stroke-slate-500" strokeWidth="1.5" />
          <text x="350" y="53" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-slate-100">
            o_proj (bias=False) → [B, q_len, D_llm]
          </text>
          <line x1="350" y1="34" x2="350" y2="14" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#mod-arrow)" />
        </DiagramFrame>
      );

    /* 10: SwiGLU + LM Head */
    case 'swiglu-lmhead':
    default:
      return (
        <DiagramFrame
          viewBox="0 0 700 320"
          caption="Figure 10: 左：SwiGLU 双路门控前馈网络 (Qwen2MLP)；右：Final RMSNorm + LM Head 自回归解码头"
        >
          {/* Left: SwiGLU */}
          <rect x="18" y="20" width="350" height="280" rx="14" className="fill-emerald-50/60 stroke-emerald-300 dark:fill-emerald-950/20 dark:stroke-emerald-800" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="193" y="40" textAnchor="middle" className="fill-emerald-800 font-mono text-[11px] font-bold dark:fill-emerald-300">
            Qwen2MLP (SwiGLU FFN)
          </text>

          <text x="193" y="288" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            x [B, L, 3584]
          </text>
          <path d="M 193 274 L 193 256 M 108 260 L 278 260 M 108 260 L 108 242 M 278 260 L 278 242" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />

          {/* Gate branch */}
          <rect x="38" y="204" width="140" height="36" rx="8" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.5" />
          <text x="108" y="220" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-emerald-100">
            gate_proj
          </text>
          <text x="108" y="234" textAnchor="middle" className="fill-emerald-800 font-mono text-[9px] dark:fill-emerald-300">
            3584 → 18944
          </text>
          <line x1="108" y1="204" x2="108" y2="184" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <rect x="58" y="156" width="100" height="26" rx="6" className="fill-teal-100 stroke-teal-500 dark:fill-teal-950/60" strokeWidth="1.4" />
          <text x="108" y="173" textAnchor="middle" className="fill-teal-900 font-mono text-[10.5px] font-bold dark:fill-teal-100">
            SiLU(·)
          </text>

          {/* Up branch */}
          <rect x="208" y="204" width="140" height="36" rx="8" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.5" />
          <text x="278" y="220" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-sky-100">
            up_proj
          </text>
          <text x="278" y="234" textAnchor="middle" className="fill-sky-800 font-mono text-[9px] dark:fill-sky-300">
            3584 → 18944
          </text>

          {/* Meet at Multiply */}
          <path d="M 108 156 L 108 134 L 180 134" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
          <path d="M 278 204 L 278 134 L 206 134" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />
          <circle cx="193" cy="134" r="12" className="fill-white stroke-emerald-600 dark:fill-slate-900" strokeWidth="1.6" />
          <text x="193" y="139" textAnchor="middle" className="fill-emerald-700 text-[13px] font-bold dark:fill-emerald-300">⊗</text>

          <line x1="193" y1="122" x2="193" y2="96" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <rect x="98" y="58" width="190" height="36" rx="8" className="fill-emerald-200/80 stroke-emerald-600 dark:fill-emerald-900/60" strokeWidth="1.5" />
          <text x="193" y="75" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-emerald-100">
            down_proj (bias=False)
          </text>
          <text x="193" y="88" textAnchor="middle" className="fill-emerald-900 font-mono text-[9.5px] dark:fill-emerald-200">
            18944 → 3584
          </text>

          {/* Right: LM Head Decoding */}
          <rect x="392" y="20" width="290" height="280" rx="14" className="fill-indigo-50/60 stroke-indigo-300 dark:fill-indigo-950/20 dark:stroke-indigo-800" strokeWidth="1.4" strokeDasharray="4 3" />
          <text x="537" y="40" textAnchor="middle" className="fill-indigo-800 font-mono text-[11px] font-bold dark:fill-indigo-300">
            LM Head &amp; Autoregressive Decode
          </text>

          <text x="537" y="288" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            Last Token h_L [1, 1, 3584]
          </text>
          <line x1="537" y1="274" x2="537" y2="246" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="432" y="214" width="210" height="30" rx="7" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.4" />
          <text x="537" y="233" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-yellow-100">
            Final RMSNorm
          </text>
          <line x1="537" y1="214" x2="537" y2="188" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="422" y="144" width="230" height="42" rx="9" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.6" />
          <text x="537" y="163" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-indigo-100">
            lm_head Linear
          </text>
          <text x="537" y="178" textAnchor="middle" className="fill-indigo-800 font-mono text-[9.5px] dark:fill-indigo-300">
            3584 → 152,064 (Logits)
          </text>
          <line x1="537" y1="144" x2="537" y2="118" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />

          <rect x="442" y="84" width="190" height="32" rx="8" className="fill-rose-100 stroke-rose-500 dark:fill-rose-950/60" strokeWidth="1.5" />
          <text x="537" y="104" textAnchor="middle" className="fill-rose-900 text-[11.5px] font-bold dark:fill-rose-100">
            Softmax(z / τ) &amp; Sample
          </text>
          <line x1="537" y1="84" x2="537" y2="64" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#mod-arrow)" />
          <text x="537" y="57" textAnchor="middle" className="fill-emerald-700 font-mono text-[11.5px] font-bold dark:fill-emerald-400">
            Next Token → 「左前方」
          </text>
        </DiagramFrame>
      );
  }
};
