import React from 'react';
import { PipelineTensorShapes } from '../data/qwen2vlSpecs';

interface DiagramProps {
  shapes: PipelineTensorShapes;
  activeStep: number; // 1..10
  phase: 'prefill' | 'decode';
  onSelectStep: (step: number) => void;
}

interface NodeDef {
  step: number;
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  subtitle: string;
  shapeText: string;
  modality: 'vision' | 'fusion' | 'llm';
}

export const Qwen2VLArchitectureDiagram: React.FC<DiagramProps> = ({
  shapes,
  activeStep,
  phase,
  onSelectStep,
}) => {
  const { config } = shapes;
  const L = shapes.totalSeqLen;
  const qLen = phase === 'prefill' ? L : 1;
  const kvLen = phase === 'prefill' ? L : L + 1;

  const nodes: NodeDef[] = [
    // Vision Row (Top, y = 40)
    {
      step: 1,
      x: 24,
      y: 44,
      w: 196,
      h: 88,
      title: '1. 动态分辨率预处理',
      subtitle: 'Smart Resize + Patchify',
      shapeText: `[${shapes.numRawPatches}, ${shapes.patchFlatDim}]`,
      modality: 'vision',
    },
    {
      step: 3,
      x: 256,
      y: 44,
      w: 196,
      h: 88,
      title: '3. 3D Conv PatchEmbed',
      subtitle: 'Conv3d(2×14×14, 1280)',
      shapeText: `[${shapes.numRawPatches}, ${config.vitEmbedDim}]`,
      modality: 'vision',
    },
    {
      step: 4,
      x: 488,
      y: 44,
      w: 212,
      h: 88,
      title: '4. ViT × 32 + 2D-RoPE',
      subtitle: `16 Heads · head_dim=${config.vitHeadDim}`,
      shapeText: `[${shapes.numRawPatches}, ${config.vitEmbedDim}]`,
      modality: 'vision',
    },
    {
      step: 5,
      x: 736,
      y: 44,
      w: 210,
      h: 88,
      title: '5. 2×2 PatchMerger',
      subtitle: `5120 → ${config.hiddenSize} (Token ÷4)`,
      shapeText: `[${shapes.numMergedVisionTokens}, ${config.hiddenSize}]`,
      modality: 'fusion',
    },

    // Text Row (Middle-left, y = 200)
    {
      step: 2,
      x: 24,
      y: 204,
      w: 224,
      h: 88,
      title: '2. Tokenizer & 占位符',
      subtitle: `${shapes.numMergedVisionTokens}×<|${shapes.mode === 'image' ? 'image' : 'video'}_pad|>`,
      shapeText: `input_ids: [1, ${L}]`,
      modality: 'llm',
    },
    {
      step: 6,
      x: 300,
      y: 204,
      w: 240,
      h: 88,
      title: '6. Embed & 多模态融合',
      subtitle: 'embed_tokens + masked_scatter',
      shapeText: `[1, ${qLen}, ${config.hiddenSize}]`,
      modality: 'fusion',
    },
    {
      step: 7,
      x: 592,
      y: 204,
      w: 230,
      h: 88,
      title: '7. M-RoPE 三维位置编码',
      subtitle: 'T/H/W 切分 [16, 24, 24]',
      shapeText: `pos_ids: [3, 1, ${qLen}]`,
      modality: 'fusion',
    },

    // LLM Decoder Row (Bottom, y = 368)
    {
      step: 8,
      x: 24,
      y: 372,
      w: 204,
      h: 92,
      title: '8. RMSNorm & 残差流',
      subtitle: `Pre-Norm (×${config.numHiddenLayers} Layers)`,
      shapeText: `[1, ${qLen}, ${config.hiddenSize}]`,
      modality: 'llm',
    },
    {
      step: 9,
      x: 264,
      y: 372,
      w: 296,
      h: 92,
      title: '9. QKV / GQA & KV Cache',
      subtitle: `${config.numAttentionHeads}Q / ${config.numKeyValueHeads}KV · Bias=True`,
      shapeText: `Q:[1,${config.numAttentionHeads},${qLen},128] KV:[1,${config.numKeyValueHeads},${kvLen},128]`,
      modality: 'llm',
    },
    {
      step: 10,
      x: 596,
      y: 372,
      w: 350,
      h: 92,
      title: '10. SwiGLU FFN & LM Head 解码',
      subtitle: `FFN ${config.intermediateSize} → Vocab ${config.vocabSize.toLocaleString()}`,
      shapeText: `logits: [1, 1, ${config.vocabSize.toLocaleString()}]`,
      modality: 'llm',
    },
  ];

  const getColors = (modality: 'vision' | 'fusion' | 'llm', isActive: boolean) => {
    if (modality === 'vision') {
      return isActive
        ? {
            fill: 'fill-amber-500/20 dark:fill-amber-500/25',
            stroke: 'stroke-amber-500',
            badge: 'fill-amber-600 dark:fill-amber-400',
            ring: 'stroke-amber-400',
          }
        : {
            fill: 'fill-amber-50/90 dark:fill-amber-950/30',
            stroke: 'stroke-amber-300 dark:stroke-amber-700/70',
            badge: 'fill-amber-700 dark:fill-amber-300',
            ring: 'stroke-transparent',
          };
    }
    if (modality === 'fusion') {
      return isActive
        ? {
            fill: 'fill-violet-500/20 dark:fill-violet-500/25',
            stroke: 'stroke-violet-500',
            badge: 'fill-violet-700 dark:fill-violet-300',
            ring: 'stroke-violet-400',
          }
        : {
            fill: 'fill-violet-50/90 dark:fill-violet-950/30',
            stroke: 'stroke-violet-300 dark:stroke-violet-700/70',
            badge: 'fill-violet-700 dark:fill-violet-300',
            ring: 'stroke-transparent',
          };
    }
    return isActive
      ? {
          fill: 'fill-sky-500/20 dark:fill-sky-500/25',
          stroke: 'stroke-sky-500',
          badge: 'fill-sky-700 dark:fill-sky-300',
          ring: 'stroke-sky-400',
        }
      : {
          fill: 'fill-sky-50/90 dark:fill-sky-950/30',
          stroke: 'stroke-sky-300 dark:stroke-sky-700/70',
          badge: 'fill-sky-700 dark:fill-sky-300',
          ring: 'stroke-transparent',
        };
  };

  const edges: { from: number; to: number; d: string; color: string }[] = [
    // Vision pipeline
    { from: 1, to: 3, d: 'M 220 88 L 256 88', color: '#f59e0b' },
    { from: 3, to: 4, d: 'M 452 88 L 488 88', color: '#f59e0b' },
    { from: 4, to: 5, d: 'M 700 88 L 736 88', color: '#8b5cf6' },
    // PatchMerger -> Fusion (routed cleanly between rows)
    {
      from: 5,
      to: 6,
      d: 'M 841 132 L 841 166 L 420 166 L 420 204',
      color: '#8b5cf6',
    },
    // Tokenizer -> Fusion
    { from: 2, to: 6, d: 'M 248 248 L 300 248', color: '#0ea5e9' },
    // Fusion -> M-RoPE
    { from: 6, to: 7, d: 'M 540 248 L 592 248', color: '#8b5cf6' },
    // Fusion -> RMSNorm (hidden_states entering Decoder)
    {
      from: 6,
      to: 8,
      d: 'M 420 292 L 420 330 L 126 330 L 126 372',
      color: '#0ea5e9',
    },
    // M-RoPE -> QKV/GQA (cos/sin injected into Q & K)
    {
      from: 7,
      to: 9,
      d: 'M 707 292 L 707 330 L 412 330 L 412 372',
      color: '#8b5cf6',
    },
    // Decoder internal: RMSNorm -> QKV/GQA -> SwiGLU/LMHead
    { from: 8, to: 9, d: 'M 228 418 L 264 418', color: '#0ea5e9' },
    { from: 9, to: 10, d: 'M 560 418 L 596 418', color: '#0ea5e9' },
  ];

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#0c1322]">
      <svg
        viewBox="0 0 970 500"
        className="mx-auto h-auto w-full min-w-[760px] select-none"
        role="img"
        aria-label="Qwen2-VL Full Interactive Architecture Diagram"
      >
        <defs>
          <marker id="arrow-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#f59e0b" />
          </marker>
          <marker id="arrow-violet" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#8b5cf6" />
          </marker>
          <marker id="arrow-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#0ea5e9" />
          </marker>
        </defs>

        {/* Zone background labels */}
        <rect
          x="10"
          y="16"
          width="950"
          height="130"
          rx="16"
          className="fill-amber-50/40 stroke-amber-200/70 dark:fill-amber-950/10 dark:stroke-amber-900/40"
          strokeDasharray="4 4"
        />
        <text x="24" y="34" className="fill-amber-600 text-[11px] font-bold dark:fill-amber-400">
          VISION ENCODER 通路 (675M 共享 ViT · {phase === 'decode' ? 'Decode 阶段跳过，直接复用 KV Cache' : 'Prefill 阶段执行一次'})
        </text>

        <rect
          x="10"
          y="176"
          width="950"
          height="132"
          rx="16"
          className="fill-violet-50/35 stroke-violet-200/70 dark:fill-violet-950/10 dark:stroke-violet-900/40"
          strokeDasharray="4 4"
        />
        <text x="24" y="194" className="fill-violet-600 text-[11px] font-bold dark:fill-violet-400">
          CROSS-MODAL FUSION & M-RoPE (图文序列对齐与三维坐标注入)
        </text>

        <rect
          x="10"
          y="340"
          width="950"
          height="144"
          rx="16"
          className="fill-sky-50/40 stroke-sky-200/70 dark:fill-sky-950/10 dark:stroke-sky-900/40"
          strokeDasharray="4 4"
        />
        <text x="24" y="360" className="fill-sky-600 text-[11px] font-bold dark:fill-sky-400">
          QWEN2 LLM DECODER 主干 ({config.name} · {config.numHiddenLayers} Layers · {phase === 'prefill' ? 'Prefill 并行计算' : 'Decode 逐 Token 生成'})
        </text>

        {/* Edges */}
        {edges.map((e, idx) => {
          const isHighlighted = activeStep === e.to || activeStep === e.from;
          const marker =
            e.color === '#f59e0b'
              ? 'url(#arrow-amber)'
              : e.color === '#8b5cf6'
                ? 'url(#arrow-violet)'
                : 'url(#arrow-sky)';
          const isDimmedInDecode = phase === 'decode' && [1, 3, 4, 5].includes(e.from);

          return (
            <g key={idx} opacity={isDimmedInDecode ? 0.25 : 1}>
              <path
                d={e.d}
                fill="none"
                stroke={e.color}
                strokeWidth={isHighlighted ? 2.6 : 1.75}
                strokeOpacity={isHighlighted ? 0.95 : 0.45}
                markerEnd={marker}
                className={isHighlighted ? 'animate-flow' : ''}
              />
            </g>
          );
        })}

        {/* Decoder loop indicator */}
        <path
          d="M 550 464 L 550 478 L 126 478 L 126 464"
          fill="none"
          stroke="#0ea5e9"
          strokeWidth="1.4"
          strokeDasharray="3 3"
          strokeOpacity="0.6"
        />
        <text x="338" y="474" textAnchor="middle" className="fill-sky-600 font-mono text-[10px] font-semibold dark:fill-sky-400">
          ↻ 重复 {config.numHiddenLayers} 层 DecoderLayer (残差连接贯穿全程)
        </text>

        {/* Nodes */}
        {nodes.map((node) => {
          const isActive = activeStep === node.step;
          const colors = getColors(node.modality, isActive);
          const isDimmedInDecode = phase === 'decode' && [1, 3, 4, 5].includes(node.step);

          return (
            <g
              key={node.step}
              onClick={() => onSelectStep(node.step)}
              className="cursor-pointer transition-opacity"
              opacity={isDimmedInDecode && !isActive ? 0.42 : 1}
            >
              {isActive && (
                <rect
                  x={node.x - 4}
                  y={node.y - 4}
                  width={node.w + 8}
                  height={node.h + 8}
                  rx="15"
                  fill="none"
                  strokeWidth="2.5"
                  className={`${colors.ring} animate-pulse-ring`}
                />
              )}
              <rect
                x={node.x}
                y={node.y}
                width={node.w}
                height={node.h}
                rx="12"
                strokeWidth={isActive ? 2.2 : 1.3}
                className={`${colors.fill} ${colors.stroke} transition-all`}
              />
              <text
                x={node.x + 12}
                y={node.y + 24}
                className="fill-slate-900 text-[12.5px] font-bold dark:fill-slate-100"
              >
                {node.title}
              </text>
              <text
                x={node.x + 12}
                y={node.y + 43}
                className="fill-slate-500 text-[10.5px] dark:fill-slate-400"
              >
                {node.subtitle}
              </text>
              {/* Tensor shape pill inside node */}
              <rect
                x={node.x + 10}
                y={node.y + 54}
                width={node.w - 20}
                height={24}
                rx="6"
                className="fill-white/90 dark:fill-slate-900/90"
              />
              <text
                x={node.x + node.w / 2}
                y={node.y + 70}
                textAnchor="middle"
                className={`font-mono text-[10.5px] font-semibold ${colors.badge}`}
              >
                {node.shapeText}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
