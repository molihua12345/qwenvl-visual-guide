export type Qwen35ModelSize = '9B' | '27B' | '35B-A3B' | '397B-A17B';

export interface Qwen35VLConfig {
  size: Qwen35ModelSize;
  name: string;
  archType: 'Dense' | 'Sparse MoE';
  totalParams: string;
  activeParams: string;
  // Hybrid Attention counts (3:1)
  numHiddenLayers: number;
  numLinearLayers: number;
  numFullAttnLayers: number;
  hiddenSize: number;
  // Full Gated Attention config
  numAttentionHeads: number;
  numKeyValueHeads: number;
  headDim: number; // 256!
  attnOutputGate: boolean;
  // Gated DeltaNet config
  linearConvKernel: number; // 4
  linearNumKHeads: number; // 16
  linearNumVHeads: number; // 32 / 48 / 64
  linearHeadKDim: number; // 128
  linearHeadVDim: number; // 128
  // FFN / MoE config
  isMoe: boolean;
  intermediateSize?: number;
  numExperts?: number;
  numExpertsPerTok?: number;
  moeIntermediateSize?: number;
  sharedExpertIntermediateSize?: number;
  // RoPE & Vocab
  ropeTheta: number; // 10,000,000
  partialRotaryFactor: number; // 0.25 -> 64 dims rotated, 192 dims NoPE
  mropeSection: [number, number, number]; // [11, 11, 10]
  maxPositionEmbeddings: number; // 262,144
  vocabSize: number; // 248,320
  mtpLayers: number; // 1
  // Vision config (Early Fusion native multimodal)
  vitDepth: number; // 27
  vitHiddenSize: number; // 1152
  patchSize: number; // 16
}

export const QWEN35_VL_CONFIGS: Record<Qwen35ModelSize, Qwen35VLConfig> = {
  '9B': {
    size: '9B',
    name: 'Qwen3.5-9B',
    archType: 'Dense',
    totalParams: '9.4B',
    activeParams: '9.4B',
    numHiddenLayers: 32,
    numLinearLayers: 24,
    numFullAttnLayers: 8,
    hiddenSize: 4096,
    numAttentionHeads: 16,
    numKeyValueHeads: 4,
    headDim: 256,
    attnOutputGate: true,
    linearConvKernel: 4,
    linearNumKHeads: 16,
    linearNumVHeads: 32,
    linearHeadKDim: 128,
    linearHeadVDim: 128,
    isMoe: false,
    intermediateSize: 12288,
    ropeTheta: 10000000,
    partialRotaryFactor: 0.25,
    mropeSection: [11, 11, 10],
    maxPositionEmbeddings: 262144,
    vocabSize: 248320,
    mtpLayers: 1,
    vitDepth: 27,
    vitHiddenSize: 1152,
    patchSize: 16,
  },
  '27B': {
    size: '27B',
    name: 'Qwen3.5-27B',
    archType: 'Dense',
    totalParams: '27.8B',
    activeParams: '27.8B',
    numHiddenLayers: 64,
    numLinearLayers: 48,
    numFullAttnLayers: 16,
    hiddenSize: 5120,
    numAttentionHeads: 24,
    numKeyValueHeads: 4,
    headDim: 256,
    attnOutputGate: true,
    linearConvKernel: 4,
    linearNumKHeads: 16,
    linearNumVHeads: 48,
    linearHeadKDim: 128,
    linearHeadVDim: 128,
    isMoe: false,
    intermediateSize: 17408,
    ropeTheta: 10000000,
    partialRotaryFactor: 0.25,
    mropeSection: [11, 11, 10],
    maxPositionEmbeddings: 262144,
    vocabSize: 248320,
    mtpLayers: 1,
    vitDepth: 27,
    vitHiddenSize: 1152,
    patchSize: 16,
  },
  '35B-A3B': {
    size: '35B-A3B',
    name: 'Qwen3.5-35B-A3B',
    archType: 'Sparse MoE',
    totalParams: '35B',
    activeParams: '3B',
    numHiddenLayers: 40,
    numLinearLayers: 30,
    numFullAttnLayers: 10,
    hiddenSize: 2048,
    numAttentionHeads: 16,
    numKeyValueHeads: 2,
    headDim: 256,
    attnOutputGate: true,
    linearConvKernel: 4,
    linearNumKHeads: 16,
    linearNumVHeads: 32,
    linearHeadKDim: 128,
    linearHeadVDim: 128,
    isMoe: true,
    numExperts: 256,
    numExpertsPerTok: 8,
    moeIntermediateSize: 512,
    sharedExpertIntermediateSize: 512,
    ropeTheta: 10000000,
    partialRotaryFactor: 0.25,
    mropeSection: [11, 11, 10],
    maxPositionEmbeddings: 262144,
    vocabSize: 248320,
    mtpLayers: 1,
    vitDepth: 27,
    vitHiddenSize: 1152,
    patchSize: 16,
  },
  '397B-A17B': {
    size: '397B-A17B',
    name: 'Qwen3.5-397B-A17B',
    archType: 'Sparse MoE',
    totalParams: '397B',
    activeParams: '17B',
    numHiddenLayers: 60,
    numLinearLayers: 45,
    numFullAttnLayers: 15,
    hiddenSize: 4096,
    numAttentionHeads: 32,
    numKeyValueHeads: 2,
    headDim: 256,
    attnOutputGate: true,
    linearConvKernel: 4,
    linearNumKHeads: 16,
    linearNumVHeads: 64,
    linearHeadKDim: 128,
    linearHeadVDim: 128,
    isMoe: true,
    numExperts: 512,
    numExpertsPerTok: 10,
    moeIntermediateSize: 1024,
    sharedExpertIntermediateSize: 1024,
    ropeTheta: 10000000,
    partialRotaryFactor: 0.25,
    mropeSection: [11, 11, 10],
    maxPositionEmbeddings: 262144,
    vocabSize: 248320,
    mtpLayers: 1,
    vitDepth: 27,
    vitHiddenSize: 1152,
    patchSize: 16,
  },
};

export interface Qwen35MemoryComparison {
  config: Qwen35VLConfig;
  seqLen: number;
  deltaNetStateMB: number; // Fixed O(1) recurrent state S (FP32) + Conv1d state (BF16)
  fullAttnKvCacheMB: number; // O(L) KV Cache only on the 25% full attention layers (BF16)
  hybridTotalMB: number;
  pureTransformerKvMB: number; // If all layers were full attention with same KV heads & head_dim
  memorySavedPct: number;
}

export function computeQwen35Memory(size: Qwen35ModelSize, seqLen: number): Qwen35MemoryComparison {
  const c = QWEN35_VL_CONFIGS[size];

  // Gated DeltaNet recurrent state S: [numVHeads, headKDim, headVDim] in FP32 (4 bytes)
  // + Conv1d rolling buffer: [convDim, kernel-1] in BF16 (2 bytes)
  const sBytesPerLayer = c.linearNumVHeads * c.linearHeadKDim * c.linearHeadVDim * 4;
  const convDim = c.linearNumKHeads * c.linearHeadKDim * 2 + c.linearNumVHeads * c.linearHeadVDim;
  const convBytesPerLayer = convDim * (c.linearConvKernel - 1) * 2;
  const deltaNetStateMB = (c.numLinearLayers * (sBytesPerLayer + convBytesPerLayer)) / (1024 * 1024);

  // Full Gated Attention KV Cache (BF16 = 2 bytes): 2 (K&V) * numFullAttnLayers * numKVHeads * headDim * L * 2
  const fullAttnKvCacheMB =
    (2 * c.numFullAttnLayers * c.numKeyValueHeads * c.headDim * seqLen * 2) / (1024 * 1024);

  const hybridTotalMB = deltaNetStateMB + fullAttnKvCacheMB;

  // Equivalent pure Transformer (if all numHiddenLayers used full attention)
  const pureTransformerKvMB =
    (2 * c.numHiddenLayers * c.numKeyValueHeads * c.headDim * seqLen * 2) / (1024 * 1024);

  const memorySavedPct = ((pureTransformerKvMB - hybridTotalMB) / Math.max(pureTransformerKvMB, 0.001)) * 100;

  return {
    config: c,
    seqLen,
    deltaNetStateMB,
    fullAttnKvCacheMB,
    hybridTotalMB,
    pureTransformerKvMB,
    memorySavedPct,
  };
}

export interface Qwen35ModuleMeta {
  id: string;
  index: number;
  title: string;
  enTitle: string;
  modality: 'vision' | 'fusion' | 'llm';
  shortDesc: string;
  sourceFile: string;
  sourceClass: string;
  badge: string;
}

export const QWEN35VL_MODULES: Qwen35ModuleMeta[] = [
  {
    id: 'hybrid-3to1',
    index: 1,
    title: '3:1 混合注意力骨架',
    enTitle: '3:1 Hybrid Architecture (75% Linear + 25% Full)',
    modality: 'llm',
    shortDesc: '每 4 层采用 3 层 Gated DeltaNet + 1 层 Full Gated Attention，兼顾 O(L) 吞吐与全局精确检索',
    sourceFile: 'modeling_qwen3_5.py',
    sourceClass: 'Qwen3_5DecoderLayer',
    badge: '3:1 Hybrid',
  },
  {
    id: 'gated-deltanet',
    index: 2,
    title: 'Gated DeltaNet 线性状态机',
    enTitle: 'Gated DeltaNet (Conv1d + Delta Rule State S)',
    modality: 'llm',
    shortDesc: '用固定大小的 FP32 状态矩阵 S 与遗忘/写入双门控替代 KV Cache，彻底打破 O(L²) 显存墙',
    sourceFile: 'modeling_qwen3_5.py',
    sourceClass: 'Qwen3_5GatedDeltaNet',
    badge: '核心创新 ①',
  },
  {
    id: 'gated-attention-partial-rope',
    index: 3,
    title: 'Gated Attention 与 25% 局部旋转',
    enTitle: 'Output-Gated Attention (256d) & Partial Interleaved M-RoPE',
    modality: 'fusion',
    shortDesc: 'head_dim 扩至 256 并加 Sigmoid 门控消灭 Attention Sink；仅 25% 维度做 [11,11,10] M-RoPE，75% 纯 NoPE',
    sourceFile: 'modeling_qwen3_5.py',
    sourceClass: 'Qwen3_5Attention',
    badge: '核心创新 ②',
  },
  {
    id: 'shared-sparse-moe',
    index: 4,
    title: '共享专家 + 512 路由稀疏 MoE',
    enTitle: 'Shared Expert + Ultra-Fine 256/512 Routed MoE',
    modality: 'llm',
    shortDesc: '397B-A17B 采用 1 个常驻 Shared Expert + 512 选 10 细粒度专家，每 Token 仅激活 4.3% 参数',
    sourceFile: 'modeling_qwen3_5_moe.py',
    sourceClass: 'Qwen3_5MoeSparseMoeBlock',
    badge: '核心创新 ③',
  },
  {
    id: 'native-early-fusion-mtp',
    index: 5,
    title: '原生早期融合与 MTP 多词预测',
    enTitle: 'Native Early Fusion (248K Vocab) & Multi-Token Prediction',
    modality: 'vision',
    shortDesc: '取消 DeepStack 外挂、原生多模态底层联合训练，词表扩至 248,320，内置 MTP 加速自回归推理',
    sourceFile: 'modeling_qwen3_5.py',
    sourceClass: 'Qwen3_5ForConditionalGeneration',
    badge: 'Native MM + MTP',
  },
];
