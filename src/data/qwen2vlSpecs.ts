export type ModelSize = '2B' | '7B' | '72B';
export type InputMode = 'image' | 'video';

export interface Qwen2VLConfig {
  size: ModelSize;
  name: string;
  totalParams: string;
  vitParams: string;
  llmParams: string;
  // Vision config (shared across 2B/7B/72B)
  vitDepth: number;
  vitEmbedDim: number;
  vitNumHeads: number;
  vitHeadDim: number;
  vitMlpRatio: number;
  vitMlpDim: number;
  patchSize: number;
  temporalPatchSize: number;
  spatialMergeSize: number;
  // LLM config
  hiddenSize: number;
  numHiddenLayers: number;
  numAttentionHeads: number;
  numKeyValueHeads: number;
  headDim: number;
  gqaRatio: number;
  intermediateSize: number;
  vocabSize: number;
  tieWordEmbeddings: boolean;
  rmsNormEps: number;
  ropeTheta: number;
  mropeSection: [number, number, number];
  maxPositionEmbeddings: number;
}

export const QWEN2_VL_CONFIGS: Record<ModelSize, Qwen2VLConfig> = {
  '2B': {
    size: '2B',
    name: 'Qwen2-VL-2B-Instruct',
    totalParams: '2.21B',
    vitParams: '675M',
    llmParams: '1.54B',
    vitDepth: 32,
    vitEmbedDim: 1280,
    vitNumHeads: 16,
    vitHeadDim: 80,
    vitMlpRatio: 4,
    vitMlpDim: 5120,
    patchSize: 14,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    hiddenSize: 1536,
    numHiddenLayers: 28,
    numAttentionHeads: 12,
    numKeyValueHeads: 2,
    headDim: 128,
    gqaRatio: 6,
    intermediateSize: 8960,
    vocabSize: 151936,
    tieWordEmbeddings: true,
    rmsNormEps: 1e-6,
    ropeTheta: 1000000.0,
    mropeSection: [16, 24, 24],
    maxPositionEmbeddings: 32768,
  },
  '7B': {
    size: '7B',
    name: 'Qwen2-VL-7B-Instruct',
    totalParams: '8.29B',
    vitParams: '675M',
    llmParams: '7.62B',
    vitDepth: 32,
    vitEmbedDim: 1280,
    vitNumHeads: 16,
    vitHeadDim: 80,
    vitMlpRatio: 4,
    vitMlpDim: 5120,
    patchSize: 14,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    hiddenSize: 3584,
    numHiddenLayers: 28,
    numAttentionHeads: 28,
    numKeyValueHeads: 4,
    headDim: 128,
    gqaRatio: 7,
    intermediateSize: 18944,
    vocabSize: 152064,
    tieWordEmbeddings: false,
    rmsNormEps: 1e-6,
    ropeTheta: 1000000.0,
    mropeSection: [16, 24, 24],
    maxPositionEmbeddings: 32768,
  },
  '72B': {
    size: '72B',
    name: 'Qwen2-VL-72B-Instruct',
    totalParams: '73.4B',
    vitParams: '675M',
    llmParams: '72.7B',
    vitDepth: 32,
    vitEmbedDim: 1280,
    vitNumHeads: 16,
    vitHeadDim: 80,
    vitMlpRatio: 4,
    vitMlpDim: 5120,
    patchSize: 14,
    temporalPatchSize: 2,
    spatialMergeSize: 2,
    hiddenSize: 8192,
    numHiddenLayers: 80,
    numAttentionHeads: 64,
    numKeyValueHeads: 8,
    headDim: 128,
    gqaRatio: 8,
    intermediateSize: 29568,
    vocabSize: 152064,
    tieWordEmbeddings: false,
    rmsNormEps: 1e-6,
    ropeTheta: 1000000.0,
    mropeSection: [16, 24, 24],
    maxPositionEmbeddings: 32768,
  },
};

export const SPECIAL_TOKENS = {
  bos: { text: '<|endoftext|>', id: 151643 },
  imStart: { text: '<|im_start|>', id: 151644 },
  imEnd: { text: '<|im_end|>', id: 151645 },
  visionStart: { text: '<|vision_start|>', id: 151652 },
  visionEnd: { text: '<|vision_end|>', id: 151653 },
  imagePad: { text: '<|image_pad|>', id: 151655 },
  videoPad: { text: '<|video_pad|>', id: 151656 },
};

/**
 * Exact TypeScript port of HuggingFace transformers smart_resize()
 * from references/qwen2vl/image_processing_qwen2_vl.py
 */
export function smartResize(
  height: number,
  width: number,
  factor = 28,
  minPixels = 3136,
  maxPixels = 12845056
): { hBar: number; wBar: number } {
  let hBar = Math.max(factor, Math.round(height / factor) * factor);
  let wBar = Math.max(factor, Math.round(width / factor) * factor);

  if (hBar * wBar > maxPixels) {
    const beta = Math.sqrt((height * width) / maxPixels);
    hBar = Math.max(factor, Math.floor(height / beta / factor) * factor);
    wBar = Math.max(factor, Math.floor(width / beta / factor) * factor);
  } else if (hBar * wBar < minPixels) {
    const beta = Math.sqrt(minPixels / (height * width));
    hBar = Math.ceil((height * beta) / factor) * factor;
    wBar = Math.ceil((width * beta) / factor) * factor;
  }
  return { hBar, wBar };
}

export interface PipelineParams {
  modelSize: ModelSize;
  mode: InputMode;
  rawHeight: number;
  rawWidth: number;
  videoFrames: number; // used when mode === 'video', e.g., 4, 8, 16
  promptTextTokens: number; // user question tokens (excluding special/vision tokens)
  prefixTokens?: number; // system + <|im_start|>user\n
  decodeStep?: number; // e.g., 1st generated token
}

export interface PipelineTensorShapes {
  config: Qwen2VLConfig;
  mode: InputMode;
  rawHeight: number;
  rawWidth: number;
  resizedHeight: number;
  resizedWidth: number;
  framesInput: number; // 2 for single image (duplicated), or even-padded videoFrames
  gridT: number;
  gridH: number;
  gridW: number;
  llmGridT: number;
  llmGridH: number;
  llmGridW: number;
  numRawPatches: number; // gridT * gridH * gridW
  patchFlatDim: number; // 3 * 2 * 14 * 14 = 1176
  numMergedVisionTokens: number; // numRawPatches / 4
  prefixTokens: number;
  suffixTokens: number;
  totalSeqLen: number; // L = prefix + 1 + numMergedVisionTokens + 1 + suffix
  maxPositionId: number; // due to 3D M-RoPE compression, maxPos < totalSeqLen!
  kvCacheMB: number; // BF16 KV cache size for totalSeqLen
  kvCachePerTokenKB: number;
  vitAttentionMatrixElements: number; // per head per layer (gridT * (gridH*gridW)^2 or full)
  llmAttentionMatrixElements: number; // L * L per head
}

export function computeQwen2VLPipeline(params: PipelineParams): PipelineTensorShapes {
  const config = QWEN2_VL_CONFIGS[params.modelSize];
  const { hBar, wBar } = smartResize(params.rawHeight, params.rawWidth, 28);

  const gridH = hBar / config.patchSize;
  const gridW = wBar / config.patchSize;

  // For single image, Qwen2-VL duplicates the frame along temporal axis so T_in = 2 -> gridT = 1
  const framesInput =
    params.mode === 'image'
      ? 2
      : params.videoFrames % 2 === 0
        ? params.videoFrames
        : params.videoFrames + 1;
  const gridT = framesInput / config.temporalPatchSize;

  const numRawPatches = gridT * gridH * gridW;
  const patchFlatDim = 3 * config.temporalPatchSize * config.patchSize * config.patchSize; // 1176

  const llmGridT = gridT;
  const llmGridH = gridH / config.spatialMergeSize;
  const llmGridW = gridW / config.spatialMergeSize;
  const numMergedVisionTokens = llmGridT * llmGridH * llmGridW;

  const prefixTokens = params.prefixTokens ?? 14; // <|im_start|>system ... <|im_start|>user\n
  const suffixTokens = params.promptTextTokens + 4; // question + <|im_end|>\n<|im_start|>assistant\n
  // +2 for <|vision_start|> and <|vision_end|>
  const totalSeqLen = prefixTokens + 1 + numMergedVisionTokens + 1 + suffixTokens;

  // M-RoPE max position calculation:
  // prefix + <|vision_start|> => pos 0 .. prefixTokens
  // vision block starts at startPos = prefixTokens + 1
  // vision max pos = startPos + max(llmGridT, llmGridH, llmGridW) - 1
  // next token (<|vision_end|>) starts at visionMax + 1
  const visionStartPos = prefixTokens + 1;
  const visionMaxSpan = Math.max(llmGridT, llmGridH, llmGridW);
  const afterVisionPos = visionStartPos + visionMaxSpan;
  const maxPositionId = afterVisionPos + 1 + suffixTokens - 1;

  // KV Cache in BF16 (2 bytes): 2 (K & V) * numLayers * numKVHeads * headDim * L * 2 bytes
  const bytesPerToken = 2 * config.numHiddenLayers * config.numKeyValueHeads * config.headDim * 2;
  const kvCacheBytes = bytesPerToken * totalSeqLen;
  const kvCacheMB = kvCacheBytes / (1024 * 1024);
  const kvCachePerTokenKB = bytesPerToken / 1024;

  return {
    config,
    mode: params.mode,
    rawHeight: params.rawHeight,
    rawWidth: params.rawWidth,
    resizedHeight: hBar,
    resizedWidth: wBar,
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
    prefixTokens,
    suffixTokens,
    totalSeqLen,
    maxPositionId,
    kvCacheMB,
    kvCachePerTokenKB,
    vitAttentionMatrixElements: numRawPatches * numRawPatches,
    llmAttentionMatrixElements: totalSeqLen * totalSeqLen,
  };
}

export interface ComponentModuleMeta {
  id: string;
  index: number;
  title: string;
  enTitle: string;
  modality: 'vision' | 'fusion' | 'llm';
  shortDesc: string;
  sourceFile: string;
  sourceClass: string;
}

export const QWEN2VL_MODULES: ComponentModuleMeta[] = [
  {
    id: 'dynamic-resolution',
    index: 1,
    title: '动态分辨率预处理',
    enTitle: 'Naive Dynamic Resolution & Smart Resize',
    modality: 'vision',
    shortDesc: '不裁切不拉伸，按 28 的整数倍自适应缩放并切分为时空 Patch',
    sourceFile: 'image_processing_qwen2_vl.py',
    sourceClass: 'smart_resize / patchify',
  },
  {
    id: 'tokenizer-special',
    index: 2,
    title: '分词器与视觉占位符',
    enTitle: 'BPE Tokenizer & Vision Placeholders',
    modality: 'llm',
    shortDesc: '151K 词表与 <|vision_start|> / <|image_pad|> 序列编排机制',
    sourceFile: 'processing_qwen2_vl.py',
    sourceClass: 'Qwen2VLProcessor',
  },
  {
    id: 'patch-embed',
    index: 3,
    title: '3D 卷积 Patch 嵌入',
    enTitle: '3D Conv PatchEmbed',
    modality: 'vision',
    shortDesc: '用 Conv3d(2×14×14) 统一图像与视频编码，单图复制为 2 帧',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'PatchEmbed',
  },
  {
    id: 'vit-2drope',
    index: 4,
    title: 'ViT 编码器与 2D-RoPE',
    enTitle: 'Vision Transformer & Axial 2D-RoPE',
    modality: 'vision',
    shortDesc: '32 层 675M 共享 ViT，用二维旋转位置编码替代绝对位置编码',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'Qwen2VLVisionBlock / Qwen2VLVisionRotaryEmbedding',
  },
  {
    id: 'patch-merger',
    index: 5,
    title: '2×2 空间压缩投影器',
    enTitle: 'PatchMerger (Spatial 2×2 Compression)',
    modality: 'fusion',
    shortDesc: '将相邻 2×2 视觉 Token 拼接为 5120 维再映射到 LLM 空间，Token 数立减 4 倍',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'PatchMerger',
  },
  {
    id: 'multimodal-fusion',
    index: 6,
    title: '词嵌入与多模态序列融合',
    enTitle: 'Token Embedding & Masked Scatter Fusion',
    modality: 'fusion',
    shortDesc: '通过 masked_scatter 将视觉特征原位替换到文本嵌入的占位符处',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'Qwen2VLModel.forward',
  },
  {
    id: 'mrope',
    index: 7,
    title: 'M-RoPE 三维旋转位置编码',
    enTitle: 'Multimodal Rotary Position Embedding',
    modality: 'fusion',
    shortDesc: '将 128 维 head_dim 按 [16, 24, 24] 拆分为时间 T、高度 H、宽度 W 三轴',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'Qwen2VLRotaryEmbedding / get_rope_index',
  },
  {
    id: 'rmsnorm-residual',
    index: 8,
    title: 'RMSNorm 与残差流',
    enTitle: 'Pre-Norm RMSNorm & Residual Stream',
    modality: 'llm',
    shortDesc: '去掉均值中心化的轻量归一化，稳定 28~80 层深层解码器梯度',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'Qwen2VLRMSNorm / Qwen2VLDecoderLayer',
  },
  {
    id: 'qkv-gqa-attention',
    index: 9,
    title: 'QKV、GQA 与 KV Cache',
    enTitle: 'Grouped Query Attention & Causal Mask',
    modality: 'llm',
    shortDesc: '带 QKV Bias 的分组查询注意力（28Q/4KV）与 Prefill/Decode 显存机制',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'Qwen2VLAttention',
  },
  {
    id: 'swiglu-lmhead',
    index: 10,
    title: 'SwiGLU 与 LM Head 解码',
    enTitle: 'SwiGLU FFN & Autoregressive Decoding',
    modality: 'llm',
    shortDesc: '门控前馈网络与词表概率投影，完成从空间理解到自然语言回答的最后一公里',
    sourceFile: 'modeling_qwen2_vl.py',
    sourceClass: 'Qwen2MLP / Qwen2VLForConditionalGeneration',
  },
];
