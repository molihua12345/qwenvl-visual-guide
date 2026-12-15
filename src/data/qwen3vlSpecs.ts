import { smartResize, InputMode } from './qwen2vlSpecs';

export type Qwen3ModelSize = '4B' | '8B' | '30B-A3B' | '235B-A22B';

export interface Qwen3VLConfig {
  size: Qwen3ModelSize;
  name: string;
  archType: 'Dense' | 'Sparse MoE';
  totalParams: string;
  activeParams: string;
  // Vision config
  vitDepth: number;
  vitHiddenSize: number;
  vitIntermediateSize: number;
  vitNumHeads: number;
  vitHeadDim: number;
  vitHiddenAct: string;
  patchSize: number;
  temporalPatchSize: number;
  spatialMergeSize: number;
  numPosEmbeddings: number; // 2304 = 48x48
  deepstackIndexes: number[];
  // LLM config
  hiddenSize: number;
  numHiddenLayers: number;
  numAttentionHeads: number;
  numKeyValueHeads: number;
  headDim: number;
  gqaRatio: number;
  intermediateSize: number;
  attentionBias: boolean;
  qkNorm: boolean;
  // MoE fields
  isMoe: boolean;
  numExperts?: number;
  numExpertsPerTok?: number;
  moeIntermediateSize?: number;
  // RoPE & Context
  ropeTheta: number;
  mropeSection: [number, number, number];
  mropeInterleaved: boolean;
  maxPositionEmbeddings: number;
  vocabSize: number;
  tieWordEmbeddings: boolean;
}

export const QWEN3_VL_CONFIGS: Record<Qwen3ModelSize, Qwen3VLConfig> = {
  '4B': {
    size: '4B',
    name: 'Qwen3-VL-4B-Instruct',
    archType: 'Dense',
    totalParams: '4.4B',
    activeParams: '4.4B',
    vitDepth: 24,
    vitHiddenSize: 1024,
    vitIntermediateSize: 4096,
    vitNumHeads: 16,
    vitHeadDim: 64,
    vitHiddenAct: 'gelu_pytorch_tanh',
    patchSize: 16,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    numPosEmbeddings: 2304,
    deepstackIndexes: [5, 11, 17],
    hiddenSize: 2560,
    numHiddenLayers: 36,
    numAttentionHeads: 32,
    numKeyValueHeads: 8,
    headDim: 128,
    gqaRatio: 4,
    intermediateSize: 9728,
    attentionBias: false,
    qkNorm: true,
    isMoe: false,
    ropeTheta: 5000000,
    mropeSection: [24, 20, 20],
    mropeInterleaved: true,
    maxPositionEmbeddings: 262144,
    vocabSize: 151936,
    tieWordEmbeddings: true,
  },
  '8B': {
    size: '8B',
    name: 'Qwen3-VL-8B-Instruct',
    archType: 'Dense',
    totalParams: '8.8B',
    activeParams: '8.8B',
    vitDepth: 27,
    vitHiddenSize: 1152,
    vitIntermediateSize: 4304,
    vitNumHeads: 16,
    vitHeadDim: 72,
    vitHiddenAct: 'gelu_pytorch_tanh',
    patchSize: 16,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    numPosEmbeddings: 2304,
    deepstackIndexes: [8, 16, 24],
    hiddenSize: 4096,
    numHiddenLayers: 36,
    numAttentionHeads: 32,
    numKeyValueHeads: 8,
    headDim: 128,
    gqaRatio: 4,
    intermediateSize: 12288,
    attentionBias: false,
    qkNorm: true,
    isMoe: false,
    ropeTheta: 5000000,
    mropeSection: [24, 20, 20],
    mropeInterleaved: true,
    maxPositionEmbeddings: 262144,
    vocabSize: 151936,
    tieWordEmbeddings: false,
  },
  '30B-A3B': {
    size: '30B-A3B',
    name: 'Qwen3-VL-30B-A3B-Instruct',
    archType: 'Sparse MoE',
    totalParams: '30.5B',
    activeParams: '3.3B',
    vitDepth: 27,
    vitHiddenSize: 1152,
    vitIntermediateSize: 4304,
    vitNumHeads: 16,
    vitHeadDim: 72,
    vitHiddenAct: 'gelu_pytorch_tanh',
    patchSize: 16,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    numPosEmbeddings: 2304,
    deepstackIndexes: [8, 16, 24],
    hiddenSize: 2048,
    numHiddenLayers: 48,
    numAttentionHeads: 32,
    numKeyValueHeads: 4,
    headDim: 128,
    gqaRatio: 8,
    intermediateSize: 6144,
    attentionBias: false,
    qkNorm: true,
    isMoe: true,
    numExperts: 128,
    numExpertsPerTok: 8,
    moeIntermediateSize: 768,
    ropeTheta: 5000000,
    mropeSection: [24, 20, 20],
    mropeInterleaved: true,
    maxPositionEmbeddings: 262144,
    vocabSize: 151936,
    tieWordEmbeddings: false,
  },
  '235B-A22B': {
    size: '235B-A22B',
    name: 'Qwen3-VL-235B-A22B-Instruct',
    archType: 'Sparse MoE',
    totalParams: '235B',
    activeParams: '22B',
    vitDepth: 27,
    vitHiddenSize: 1152,
    vitIntermediateSize: 4304,
    vitNumHeads: 16,
    vitHeadDim: 72,
    vitHiddenAct: 'gelu_pytorch_tanh',
    patchSize: 16,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    numPosEmbeddings: 2304,
    deepstackIndexes: [8, 16, 24],
    hiddenSize: 4096,
    numHiddenLayers: 94,
    numAttentionHeads: 64,
    numKeyValueHeads: 4,
    headDim: 128,
    gqaRatio: 16,
    intermediateSize: 12288,
    attentionBias: false,
    qkNorm: true,
    isMoe: true,
    numExperts: 128,
    numExpertsPerTok: 8,
    moeIntermediateSize: 1536,
    ropeTheta: 5000000,
    mropeSection: [24, 20, 20],
    mropeInterleaved: true,
    maxPositionEmbeddings: 262144,
    vocabSize: 151936,
    tieWordEmbeddings: false,
  },
};

export interface Qwen3PipelineParams {
  modelSize: Qwen3ModelSize;
  mode: InputMode;
  rawHeight: number;
  rawWidth: number;
  videoFrames: number;
  promptTextTokens: number;
}

export interface Qwen3PipelineShapes {
  config: Qwen3VLConfig;
  mode: InputMode;
  rawHeight: number;
  rawWidth: number;
  resizedHeight: number;
  resizedWidth: number;
  factor: number; // 32 = 16 * 2
  framesInput: number;
  gridT: number;
  gridH: number;
  gridW: number;
  llmGridT: number;
  llmGridH: number;
  llmGridW: number;
  numRawPatches: number;
  patchFlatDim: number; // 3 * 2 * 16 * 16 = 1536
  numMergedVisionTokens: number;
  timestampOverheadTokens: number; // explicit timestamp tokens per temporal block in video mode
  totalSeqLen: number;
  kvCacheMB: number;
  // Compare with Qwen2-VL token count at same resolution
  qwen2MergedTokens: number;
  tokenReductionPct: number;
}

export function computeQwen3VLPipeline(params: Qwen3PipelineParams): Qwen3PipelineShapes {
  const config = QWEN3_VL_CONFIGS[params.modelSize];
  const factor = config.patchSize * config.spatialMergeSize; // 16 * 2 = 32
  const { hBar, wBar } = smartResize(params.rawHeight, params.rawWidth, factor, 65536, 16777216);

  const gridH = hBar / config.patchSize;
  const gridW = wBar / config.patchSize;
  const framesInput =
    params.mode === 'image'
      ? 2
      : params.videoFrames % 2 === 0
        ? params.videoFrames
        : params.videoFrames + 1;
  const gridT = framesInput / config.temporalPatchSize;

  const numRawPatches = gridT * gridH * gridW;
  const patchFlatDim = 3 * config.temporalPatchSize * config.patchSize * config.patchSize; // 1536

  const llmGridT = gridT;
  const llmGridH = gridH / config.spatialMergeSize;
  const llmGridW = gridW / config.spatialMergeSize;
  const numMergedVisionTokens = llmGridT * llmGridH * llmGridW;

  // In video mode, Qwen3-VL interleaves explicit text timestamps like "<0.0 seconds>" + <v_start>/<v_end> per temporal patch!
  const timestampOverheadTokens = params.mode === 'video' ? gridT * 6 : 2;
  const prefixTokens = 14;
  const suffixTokens = params.promptTextTokens + 4;
  const totalSeqLen = prefixTokens + numMergedVisionTokens + timestampOverheadTokens + suffixTokens;

  // BF16 KV Cache
  const bytesPerToken = 2 * config.numHiddenLayers * config.numKeyValueHeads * config.headDim * 2;
  const kvCacheMB = (bytesPerToken * totalSeqLen) / (1024 * 1024);

  // Compare with Qwen2-VL (factor=28, patch=14)
  const q2 = smartResize(params.rawHeight, params.rawWidth, 28);
  const qwen2MergedTokens = gridT * (q2.hBar / 28) * (q2.wBar / 28);
  const tokenReductionPct = ((qwen2MergedTokens - numMergedVisionTokens) / Math.max(qwen2MergedTokens, 1)) * 100;

  return {
    config,
    mode: params.mode,
    rawHeight: params.rawHeight,
    rawWidth: params.rawWidth,
    resizedHeight: hBar,
    resizedWidth: wBar,
    factor,
    framesInput,
    gridT,
    gridH,
    gridW,
    llmGridT,
    llmGridH,
    llmGridW,
    numRawPatches,
    patchFlatDim,
    numMergedVisionTokens,
    timestampOverheadTokens,
    totalSeqLen,
    kvCacheMB,
    qwen2MergedTokens,
    tokenReductionPct,
  };
}

export interface Qwen3ModuleMeta {
  id: string;
  index: number;
  title: string;
  enTitle: string;
  modality: 'vision' | 'fusion' | 'llm';
  shortDesc: string;
  sourceFile: string;
  sourceClass: string;
  deltaBadge: string;
}

export const QWEN3VL_MODULES: Qwen3ModuleMeta[] = [
  {
    id: 'vit-siglip2-pos',
    index: 1,
    title: 'Patch16 与双模位置 ViT',
    enTitle: 'Patch16 (32px Align) & Bilinear PosEmbed + 2D-RoPE',
    modality: 'vision',
    shortDesc: 'Patch 从 14 升至 16（Token 直降 23%），27 层 ViT 融合 48×48 双线性插值绝对位置与 2D-RoPE',
    sourceFile: 'modeling_qwen3_vl.py',
    sourceClass: 'Qwen3VLVisionModel',
    deltaBadge: 'Patch 14→16',
  },
  {
    id: 'deepstack',
    index: 2,
    title: 'DeepStack 多层视觉注入',
    enTitle: 'DeepStack Multi-Level Feature Fusion',
    modality: 'fusion',
    shortDesc: '抽取 ViT 第 [8,16,24] 层特征经独立 PatchMerger，零额外序列长度原位残差注入 LLM 第 0/1/2 层',
    sourceFile: 'modeling_qwen3_vl.py',
    sourceClass: '_deepstack_process',
    deltaBadge: '核心创新 ①',
  },
  {
    id: 'interleaved-mrope',
    index: 3,
    title: 'Interleaved-MRoPE 交错编码',
    enTitle: 'Full-Spectrum Interleaved M-RoPE [24, 20, 20]',
    modality: 'fusion',
    shortDesc: '打破 Qwen2-VL 分块频段偏科，前 60 对严格按 T-H-W 交错分布，rope_theta 跃升至 5M',
    sourceFile: 'modeling_qwen3_vl.py',
    sourceClass: 'recomposition_frequencies',
    deltaBadge: '核心创新 ②',
  },
  {
    id: 'timestamp-alignment',
    index: 4,
    title: '显式文本时间戳对齐',
    enTitle: 'Text-Timestamp Alignment for Video',
    modality: 'fusion',
    shortDesc: '放弃隐式 T-RoPE 跨度猜测，将视频按时间块拆开并在每块前插入显式秒级文本时间戳',
    sourceFile: 'modeling_qwen3_vl.py',
    sourceClass: 'get_rope_index (video split)',
    deltaBadge: '核心创新 ③',
  },
  {
    id: 'qwen3-backbone',
    index: 5,
    title: 'Qwen3 主干：QK-Norm 与稀疏 MoE',
    enTitle: 'Qwen3 Backbone: QK-Norm, 256K & 128-Expert MoE',
    modality: 'llm',
    shortDesc: '取消 QKV Bias 改用头内 QK-Norm，原生 256K 上下文，并引入 128 专家 Top-8 稀疏 MoE',
    sourceFile: 'modeling_qwen3_vl_moe.py',
    sourceClass: 'Qwen3VLTextAttention / SparseMoeBlock',
    deltaBadge: 'Dense + MoE',
  },
];
