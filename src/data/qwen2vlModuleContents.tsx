import React from 'react';
import { MathFormula } from '../components/MathFormula';
import { CodeBlock } from '../components/CodeBlock';

export interface ModuleDeepDiveContent {
  layer1Intuition: React.ReactNode;
  layer2Math: React.ReactNode;
  layer4Code: React.ReactNode;
  spatialLens: string[];
}

export const QWEN2VL_MODULE_CONTENTS: Record<string, ModuleDeepDiveContent> = {
  'dynamic-resolution': {
    layer1Intuition: (
      <>
        <p>
          早期多模态模型（如 LLaVA-1.5、CLIP-ViT）就像一台<strong>「只认正方形照片的扫描仪」</strong>：不管你拍的是 16:9 宽屏桌面还是竖屏手机截图，它都会强行压缩成 <code>336×336</code> 正方形，或者粗暴地切成几个固定大方块。结果物体变形、小字糊成一团。
        </p>
        <p>
          Qwen2-VL 提出的 <strong>Naive Dynamic Resolution（原生动态分辨率）</strong> 彻底抛弃了固定分辨率限制：它只做两件克制的事——第一，把高和宽分别微调到 <code>28</code> 的最近整数倍（因为 <code>patch_size=14</code> 且后续 <code>PatchMerger</code> 做 <code>2×2</code> 合并，<code>14×2=28</code>）；第二，仅当总像素超过 <code>max_pixels</code> 或低于 <code>min_pixels</code> 时，才按等比例缩放。
        </p>
        <p>
          此外，<code>patchify()</code> 在展平像素时特意把<strong>同一个 2×2 邻域内的 4 个 Patch 排在一起</strong>，并把单张图片沿时间轴复制 1 份变成 2 帧，为后续的 3D 卷积和 2×2 合并铺平道路。
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>给定原始图像高宽 <MathFormula math="(H, W)" /> 与对齐因子 <MathFormula math="f = 14 \times 2 = 28" />：</p>
        <MathFormula
          block
          math="\bar{H} = \operatorname{round}\!\left(\frac{H}{28}\right)\times 28,\quad \bar{W} = \operatorname{round}\!\left(\frac{W}{28}\right)\times 28"
        />
        <p>
          若 <MathFormula math="\bar{H}\cdot\bar{W} > P_{\max}" />，则引入等比缩放系数 <MathFormula math="\beta = \sqrt{\frac{H\cdot W}{P_{\max}}}" /> 并向下取 28 的倍数。随后切分网格并展平：
        </p>
        <MathFormula
          block
          math="g_h = \frac{\bar{H}}{14},\quad g_w = \frac{\bar{W}}{14},\quad N_{\text{patch}} = g_t \cdot g_h \cdot g_w,\quad d_{\text{flat}} = 3 \times 2 \times 14 \times 14 = 1176"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>小数字手算案例（640×480 桌面图）：</strong>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 font-mono">
            <li>H̄ = round(480/28)×28 = 17×28 = 476；W̄ = round(640/28)×28 = 23×28 = 644</li>
            <li>g_h = 476/14 = 34，g_w = 644/14 = 46，单图 g_t = 1</li>
            <li>输出 pixel_values 形状：[1 × 34 × 46, 1176] = [1564, 1176]</li>
            <li>后续经 2×2 合并后，进入 LLM 的视觉 Token 数 = 1564 / 4 = 391 个！</li>
          </ul>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="smart_resize() & patchify()"
        sourcePath="references/qwen2vl/image_processing_qwen2_vl.py"
        highlights={[2, 3, 14, 15]}
        code={`def smart_resize(height: int, width: int, factor: int = 28,
                 min_pixels: int = 56 * 56, max_pixels: int = 14 * 14 * 4 * 1280):
    h_bar = round(height / factor) * factor
    w_bar = round(width / factor) * factor
    if h_bar * w_bar > max_pixels:
        beta = math.sqrt((height * width) / max_pixels)
        h_bar = max(factor, math.floor(height / beta / factor) * factor)
        w_bar = max(factor, math.floor(width / beta / factor) * factor)
    return h_bar, w_bar

# patchify 关键重排：让相邻 2×2 空间块在展平后紧挨着
patches = images.reshape(B, C, grid_h // 2, 2, 14, grid_w // 2, 2, 14)
patches = patches.permute(0, 2, 5, 3, 6, 1, 4, 7)
# 单图沿时间维扩展为 temporal_patch_size=2，展平为 1176 维
flatten_patches = patches.unsqueeze(6).expand(..., 2, ...).reshape(B, grid_h * grid_w, 1176)`}
      />
    ),
    spatialLens: [
      '空间推理极度依赖真实长宽比：强行拉伸会破坏透视线索与物体相对角度，Naive Dynamic Resolution 让红杯子与笔记本的几何关系原汁原味保留。',
      '做空间推理实验时，max_pixels 直接决定了空间网格分辨率。若课题涉及微小物体深度/方位判断，调高 max_pixels（如 1024×28×28）通常比盲目换大模型收益更直接。',
    ],
  },

  'tokenizer-special': {
    layer1Intuition: (
      <>
        <p>
          语言模型本身只认识整数编号（Token ID），根本看不懂图片像素。那么 Qwen2-VL 怎么让文本和图片排在同一个队列里？答案非常巧妙：<strong>先用特殊占位符「占坑」</strong>！
        </p>
        <p>
          <code>Qwen2VLProcessor</code> 拿到图片后，先算出图片经过 2×2 PatchMerger 后最终会变成多少个视觉 Token（比如 391 个）。然后它在分词时，把对话模板里的图片位置展开成：1 个 <code>&lt;|vision_start|&gt;</code>（151652）+ 391 个连续的 <code>&lt;|image_pad|&gt;</code>（151655）+ 1 个 <code>&lt;|vision_end|&gt;</code>（151653）。
        </p>
        <p>
          这样一来，在进入大模型之前，整个多模态输入就变成了一条规整的一维整数数组 <code>input_ids</code>。
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>单图多模态序列的总长度 <MathFormula math="L" /> 由文本 Token 与视觉占位符共同决定：</p>
        <MathFormula
          block
          math="N_{\text{vis}} = \frac{g_t \cdot g_h \cdot g_w}{m^2} = g_t \cdot \frac{g_h}{2} \cdot \frac{g_w}{2}, \quad (m=2)"
        />
        <MathFormula
          block
          math="L = N_{\text{prefix}} + \underbrace{1}_{\text{vision\_start}} + N_{\text{vis}} + \underbrace{1}_{\text{vision\_end}} + N_{\text{prompt}}"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>官方 config.json 中的真实特殊 Token ID：</strong>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 font-mono">
            <li>&lt;|endoftext|&gt; = 151643, &lt;|im_start|&gt; = 151644, &lt;|im_end|&gt; = 151645</li>
            <li>&lt;|vision_start|&gt; = 151652, &lt;|vision_end|&gt; = 151653</li>
            <li>&lt;|image_pad|&gt; = 151655, &lt;|video_pad|&gt; = 151656</li>
          </ul>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen2VLProcessor 视觉占位符展开逻辑"
        sourcePath="references/qwen2vl/processing_qwen2_vl.py"
        highlights={[4, 5, 6]}
        code={`merge_length = self.image_processor.merge_size ** 2  # 2 ** 2 = 4
index = 0
for i in range(len(text)):
    while self.image_token in text[i]:
        num_image_tokens = image_grid_thw[index].prod() // merge_length
        text[i] = text[i].replace(
            self.image_token, "<|placeholder|>" * num_image_tokens, 1
        )
        index += 1
    text[i] = text[i].replace("<|placeholder|>", self.image_token)`}
      />
    ),
    spatialLens: [
      '<|vision_start|> 和 <|vision_end|> 为模型提供了清晰的模态边界信号：多图输入（如多视角室内 RGB 图）时，每张图都有独立的起止边界，防止跨视角空间坐标混淆。',
      '构造空间推理微调数据（SFT）时，若自定义 Data Collator，必须确保标签 labels 中所有 <|image_pad|> 位置设为 -100（忽略计算交叉熵损失）。',
    ],
  },

  'patch-embed': {
    layer1Intuition: (
      <>
        <p>
          大多数传统 ViT 用 <code>Conv2d(3, D, kernel=14, stride=14)</code> 把单张图片切块映射成向量。但 Qwen2-VL 的野心是<strong>用同一套视觉编码器同时看懂图片和视频</strong>。
        </p>
        <p>
          如果视频每一帧都独立编码，10 秒 2fps 的视频 Token 数就会直接爆炸。因此 Qwen2-VL 把 2D 卷积升级成了 <strong>3D 卷积 <code>Conv3d(3, 1280, kernel=(2,14,14), stride=(2,14,14))</code></strong>：每次同时吞下连续 2 帧的 14×14 像素块，时间维直接压缩 2 倍！而对于单张静态图片，预处理时直接复制 1 份变成 2 帧，就能无缝复用完全相同的 3D 卷积权重。
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>
          因为卷积核尺寸等于步长 <MathFormula math="(2, 14, 14)" /> 且无偏置（<code>bias=False</code>），各 Patch 之间互不重叠，因此 3D 卷积在数学上严格等价于一次线性投影：
        </p>
        <MathFormula
          block
          math="\mathbf{x}_i \in \mathbb{R}^{3 \times 2 \times 14 \times 14} \xrightarrow{\text{flatten}} \mathbb{R}^{1176}, \quad \mathbf{v}_i = \mathbf{W}_{\text{proj}}\mathbf{x}_i \in \mathbb{R}^{1280}"
        />
        <MathFormula
          block
          math="\mathbf{W}_{\text{proj}} \in \mathbb{R}^{1280 \times 1176},\quad \text{参数量} = 1280 \times 1176 = 1{,}505{,}280 \approx 1.51\text{M}"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>为什么单图复制 2 帧不会破坏特征？</strong>
          <p className="mt-1">
            记 3D 卷积核在两帧上的权重为 <MathFormula math="\mathbf{W}_0, \mathbf{W}_1" />，当输入单图 <MathFormula math="\mathbf{I}" /> 复制两份时，输出为 <MathFormula math="(\mathbf{W}_0 + \mathbf{W}_1)\mathbf{I}" />，自动退化为一个标准的 2D 卷积！
          </p>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="class PatchEmbed(nn.Module)"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[9, 10, 14, 15, 16]}
        code={`class PatchEmbed(nn.Module):
    def __init__(self, patch_size=14, temporal_patch_size=2,
                 in_channels=3, embed_dim=1280):
        super().__init__()
        self.patch_size = patch_size
        self.temporal_patch_size = temporal_patch_size
        self.in_channels = in_channels
        self.embed_dim = embed_dim
        kernel_size = [temporal_patch_size, patch_size, patch_size]
        self.proj = nn.Conv3d(in_channels, embed_dim, kernel_size=kernel_size,
                              stride=kernel_size, bias=False)

    def forward(self, hidden_states: torch.Tensor) -> torch.Tensor:
        hidden_states = hidden_states.view(
            -1, self.in_channels, self.temporal_patch_size, self.patch_size, self.patch_size
        )
        return self.proj(hidden_states).view(-1, self.embed_dim)`}
      />
    ),
    spatialLens: [
      '对于多视角空间推理（如同时输入左/中/右 3 张独立视角的照片），千万不要把 3 张不同视角的图当成「视频帧」喂给模型，否则 Conv3d 会把两张不同视角的图硬揉进同一个 Patch！应该作为多张独立 image 输入。',
    ],
  },

  'vit-2drope': {
    layer1Intuition: (
      <>
        <p>
          拿到所有 1280 维视觉 Patch 后，接下来送入 <strong>32 层共享 ViT 编码器</strong>（参数约 675M，在 2B/7B/72B 三种模型里完全一样！）。它的任务是让图像各个区域互相「打招呼」：红杯子的 Patch 看到旁边的把手和阴影，笔记本的 Patch 看到屏幕和键盘，从而提炼出高层次视觉语义。
        </p>
        <p>
          传统 ViT 给每个固定网格加一个可学习的绝对位置向量（一旦换分辨率就得插值、精度暴跌）。Qwen2-VL 彻底移除了绝对位置编码，改用 <strong>轴向 2D-RoPE（Axial 2D Rotary Position Embedding）</strong>：把每个注意力头的 <code>head_dim = 80</code> 拆成两半，前 40 维按行坐标 <code>h</code> 旋转，后 40 维按列坐标 <code>w</code> 旋转。
        </p>
        <p>
          此外，为了避免把不同分辨率的图片强行补零（Padding）凑成一个 Batch，ViT 内部使用 <code>cu_seqlens</code>（累积序列长度）把所有图片的 Patch 首尾拼接成一条超长向量，配合 FlashAttention 变长注意力做到 <strong>0 Padding 浪费</strong>。
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>
          ViT 共 16 个注意力头，单头维度 <MathFormula math="d_h = 1280 / 16 = 80" />，空间单轴维度 <MathFormula math="d_s = d_h / 2 = 40" />，生成 20 个角频率：
        </p>
        <MathFormula
          block
          math="\theta_k = \frac{1}{10000^{2k / 40}},\quad k \in \{0, 1, \dots, 19\}"
        />
        <p>
          对位于 <MathFormula math="(h, w)" /> 的 Patch，将 <MathFormula math="h \cdot \boldsymbol{\theta}" /> 与 <MathFormula math="w \cdot \boldsymbol{\theta}" /> 拼接为 40 维相位向量，再与自身拷贝拼接成 80 维 <code>cos/sin</code> 对 <MathFormula math="\mathbf{q}, \mathbf{k}" /> 旋转：
        </p>
        <MathFormula
          block
          math="\mathbf{q}_{\text{rot}} = \mathbf{q} \odot \cos(\boldsymbol{\phi}_{h,w}) + \operatorname{rotate\_half}(\mathbf{q}) \odot \sin(\boldsymbol{\phi}_{h,w})"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>点积的相对位置魔法：</strong>
          <p className="mt-1">
            当红杯子 <MathFormula math="(h_1, w_1)" /> 与笔记本 <MathFormula math="(h_2, w_2)" /> 计算注意力内积时，旋转矩阵正交性使得内积天然只取决于相对位移 <MathFormula math="(\Delta h, \Delta w) = (h_1 - h_2, w_1 - w_2)" />！
          </p>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen2VLVisionRotaryEmbedding & Qwen2VLVisionBlock"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[4, 5, 13, 14]}
        code={`# 轴向 2D-RoPE 频率计算（dim=80 → spatial_dim=40 → 20个频率）
spatial_dim = dim // 2
inv_freq = 1.0 / (base ** (torch.arange(0, spatial_dim, 2, dtype=torch.float) / spatial_dim))

# position_ids: (N, 2) 分别存放 (h, w) 坐标
freqs = position_ids[..., None].float() * self.inv_freq
cos = torch.cat([freqs.cos().flatten(1), freqs.cos().flatten(1)], dim=-1)  # [N, 80]

# 单层 ViT Block（共 32 层，LayerNorm + Full Attention + QuickGELU MLP）
class Qwen2VLVisionBlock(nn.Module):
    def forward(self, hidden_states, cu_seqlens, position_embeddings):
        hidden_states = hidden_states + self.attn(
            self.norm1(hidden_states), cu_seqlens=cu_seqlens,
            position_embeddings=position_embeddings)
        hidden_states = hidden_states + self.mlp(self.norm2(hidden_states))
        return hidden_states`}
      />
    ),
    spatialLens: [
      'Qwen2-VL 的 32 层 ViT 全部使用全局全注意力（Full Attention），这意味着每个 Patch 在送入 LLM 之前就已经和整张图的所有其他 Patch 充分交换过空间上下文！（注：后来的 Qwen2.5-VL 为了提速把部分层改成了 Window Attention。）',
      '微调空间推理任务时，如果冻结 ViT 只训 LLM，模型底层对深度/几何线索的提取能力可能受限；适当放开 ViT 顶部几层或加 LoRA 往往有助于细粒度空间定位。',
    ],
  },

  'patch-merger': {
    layer1Intuition: (
      <>
        <p>
          经过 32 层 ViT 后，一张 <code>640×480</code> 的图片产生了 <code>1564</code> 个 1280 维视觉向量。如果把这 1564 个 Token 原封不动塞进 LLM，不仅显存和计算量（<MathFormula math="O(L^2)" />）会暴涨，而且相邻 14×14 像素块的语义高度冗余。
        </p>
        <p>
          <strong>PatchMerger</strong> 就像一位「空间浓缩翻译官」：它把空间上相邻的 <strong>2×2 = 4 个视觉 Token</strong> 直接首尾拼在一起（从 <code>4 × 1280</code> 拼成 <code>1 × 5120</code>），然后用一个简单的两层 GELU MLP，既压缩信息又把维度翻译成 LLM 的隐藏维度（2B→1536，7B→3584，72B→8192）。
        </p>
        <p>
          这一步干脆利落地把视觉序列长度砍掉 <strong>75%（压缩 4 倍）</strong>，同时没有任何复杂的 Cross-Attention（如 Q-Former）会打乱空间拓扑顺序！
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>
          先对 ViT 输出 <MathFormula math="\mathbf{X} \in \mathbb{R}^{N \times 1280}" /> 做 LayerNorm，再重塑拼接相邻 4 个 Token 为 <MathFormula math="\mathbf{Z} \in \mathbb{R}^{(N/4) \times 5120}" />：
        </p>
        <MathFormula
          block
          math="\mathbf{Z} = \operatorname{Reshape}\!\Big(\operatorname{LayerNorm}(\mathbf{X}),\; \big(\tfrac{N}{4},\, 5120\big)\Big)"
        />
        <MathFormula
          block
          math="\mathbf{V}_{\text{llm}} = \mathbf{W}_2\,\operatorname{GELU}\!\big(\mathbf{W}_1 \mathbf{Z} + \mathbf{b}_1\big) + \mathbf{b}_2 \in \mathbb{R}^{(N/4) \times D_{\text{llm}}}"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>形状变化一览（以 7B 为例，D_llm = 3584）：</strong>
          <p className="mt-1 font-mono">
            [1564, 1280] → LayerNorm → view [391, 5120] → Linear(5120→5120) → GELU → Linear(5120→3584) → [391, 3584]
          </p>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="class PatchMerger(nn.Module)"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[4, 5, 6, 7, 8, 12]}
        code={`class PatchMerger(nn.Module):
    def __init__(self, dim: int, context_dim: int, spatial_merge_size: int = 2) -> None:
        super().__init__()
        self.hidden_size = context_dim * (spatial_merge_size ** 2)  # 1280 * 4 = 5120
        self.ln_q = LayerNorm(context_dim, eps=1e-6)
        self.mlp = nn.Sequential(
            nn.Linear(self.hidden_size, self.hidden_size),  # 5120 -> 5120
            nn.GELU(),
            nn.Linear(self.hidden_size, dim),               # 5120 -> 1536 / 3584 / 8192
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.mlp(self.ln_q(x).view(-1, self.hidden_size))
        return x`}
      />
    ),
    spatialLens: [
      '因为 PatchMerger 是纯局部 2×2 拼接，完全保留了二维网格的严格拓扑结构（不像 Q-Former 那样把空间打散成固定 32/64 个抽象 Query），这对空间推理和坐标回归（Grounding）至关重要！',
      '代价是每个进入 LLM 的视觉 Token 覆盖了原图 28×28 像素。若画面中两个物体距离小于 28 像素，它们可能落入同一个合并后的视觉 Token 中，此时必须通过调高输入分辨率来解耦。',
    ],
  },

  'multimodal-fusion': {
    layer1Intuition: (
      <>
        <p>
          现在我们手上有两样东西：一边是纯文本路径经 <code>embed_tokens</code> 查表得到的嵌入矩阵（里面还留着一堆 <code>&lt;|image_pad|&gt;</code> 的空壳向量）；另一边是视觉路径经 <code>PatchMerger</code> 产出的 391 个真材实料的视觉向量，而且两者的维度一模一样，都是 <MathFormula math="D_{\text{llm}}" />（7B 为 3584）。
        </p>
        <p>
          多模态融合的操作极其干脆：用 PyTorch 的 <strong><code>masked_scatter</code></strong>，找到序列中所有等于 <code>image_token_id (151655)</code> 的位置，把对应的视觉向量<strong>原位填坑替换</strong>进去！从此，图像和文字在张量层面彻底融为一体。
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>记词嵌入表为 <MathFormula math="\mathbf{E} \in \mathbb{R}^{V \times D_{\text{llm}}}" />，序列中视觉占位掩码为 <MathFormula math="M_i = \mathbb{I}(\text{id}_i = 151655)" />：</p>
        <MathFormula
          block
          math="\mathbf{H}^{(0)}_i = \begin{cases} \mathbf{V}_{\text{llm}}[\pi(i)] & \text{if } M_i = 1 \\ \mathbf{E}[\text{id}_i] & \text{if } M_i = 0 \end{cases}"
        />
        <p>
          其中 <MathFormula math="\pi(i)" /> 表示第 <MathFormula math="i" /> 个位置在所有视觉占位符中的顺序索引。严格校验：<MathFormula math="\sum_i M_i = N_{\text{vis}}" />，若不相等模型会直接报错。
        </p>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Token Embedding + masked_scatter 融合"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[2, 5, 6, 7]}
        code={`# 1. 先对整条 input_ids 查词嵌入表 -> [B, L, D_llm]
inputs_embeds = self.get_input_embeddings()(input_ids)

# 2. 找到所有 <|image_pad|> (151655) 的掩码位置，并原位替换为视觉特征
image_mask, _ = self.get_placeholder_mask(input_ids, inputs_embeds, image_features)
inputs_embeds = inputs_embeds.masked_scatter(image_mask, image_embeds)

# 3. 此时 inputs_embeds 形状仍为 [B, L, D_llm]，可直接送入 Qwen2VLTextModel`}
      />
    ),
    spatialLens: [
      '这种「原位替换（Early Token Injection）」的早期序列融合让 LLM 每一层都能直接读写视觉特征，而不需要在 LLM 内部额外插入 Cross-Attention 层。',
      '做多模态空间推理创新（例如注入 3D 点云特征、深度图特征或相机外参 Token）时，最经典也最稳妥的魔改位置就是仿照这一步，新增特殊占位符并在 inputs_embeds 处做 masked_scatter！',
    ],
  },

  mrope: {
    layer1Intuition: (
      <>
        <p>
          <strong>这是 Qwen2-VL 最具标志性的核心创新！</strong> 设想一下：刚才我们把一张 <code>17×23</code> 的二维视觉网格展平成了一条 391 长的 1D 序列塞进 LLM。如果 LLM 只用传统的 1D-RoPE（按 0, 1, 2, ..., 390 顺序编号），那么第 0 行第 0 列的像素和第 1 行第 0 列的像素在空间上是紧挨着的「上下邻居」，在 1D 序列里却被硬生生隔开了 23 个位置！
        </p>
        <p>
          <strong>M-RoPE（Multimodal Rotary Position Embedding）</strong> 把 LLM 每个注意力头的 <code>head_dim = 128</code>（64 组旋转对）切成了三段 <strong><code>[16, 24, 24]</code></strong>：
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li>前 16 对（32 维）专门编码 <strong>时间 T</strong>；</li>
          <li>中间 24 对（48 维）专门编码 <strong>高度 H</strong>；</li>
          <li>最后 24 对（48 维）专门编码 <strong>宽度 W</strong>。</li>
        </ul>
        <p>
          对于<strong>文本 Token</strong>，三轴填同一个一维序号 <code>(p, p, p)</code>，完全退化为标准 1D-RoPE；对于<strong>图像 Token</strong>，T 保持不变，H 和 W 填入真实的二维网格坐标 <code>(t, h, w)</code>；对于<strong>视频 Token</strong>，T 随时间步递增！而且视觉块结束后，下一个文本 Token 的位置编号从 <code>max(T, H, W) + 1</code> 接着算，而不是从 <code>序列长度</code> 接着算，大大节约了位置编码预算。
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>
          LLM 的 RoPE 基频极大（<MathFormula math="\text{base} = 1{,}000{,}000" />），共 64 个逆频率 <MathFormula math="\omega_k = 1000000^{-2k/128}" />。给定三维位置索引 <MathFormula math="\mathbf{p} = (p_T, p_H, p_W)" />，按 <code>mrope_section = [16, 24, 24]</code> 拼接相位：
        </p>
        <MathFormula
          block
          math="\boldsymbol{\Phi}(\mathbf{p}) = \Big[\underbrace{p_T \cdot \boldsymbol{\omega}_{0:16}}_{\text{Time (16对)}},\; \underbrace{p_H \cdot \boldsymbol{\omega}_{16:40}}_{\text{Height (24对)}},\; \underbrace{p_W \cdot \boldsymbol{\omega}_{40:64}}_{\text{Width (24对)}}\Big] \in \mathbb{R}^{64}"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>小数字手算案例（2×2 图像嵌入在 2 个前缀词之后）：</strong>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 font-mono">
            <li>Prefix 文本 2 个词：(0,0,0), (1,1,1)</li>
            <li>2×2 图像 4 个视觉 Token（起始偏移 = 2）：(2,2,2), (2,2,3), (2,3,2), (2,3,3)</li>
            <li>图像结束后下一个文本词：max(2,3,3) + 1 = 4 → (4,4,4)（而不是 6！）</li>
            <li>mrope_position_delta = 4 + 1 - 7 = -2（Decode 阶段新 Token 位置用它快速校准）</li>
          </ul>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen2VLRotaryEmbedding.recomposition_frequencies & get_vision_position_ids"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[4, 5, 13, 14, 15]}
        code={`# 1. 按 mrope_section=[16, 24, 24] 从 (3, bs, seq, 64) 中切出 T/H/W 三段并拼接
def recomposition_frequencies(self, freq):
    # m[0] 取 T 轴前16维, m[1] 取 H 轴中24维, m[2] 取 W 轴后24维
    freq = torch.cat([m[i % 3] for i, m in enumerate(freq.split(self.mrope_section, dim=-1))], dim=-1)
    return torch.cat((freq, freq), dim=-1)  # -> [bs, seq, 128]

# 2. 视觉网格生成三维坐标 (T, H, W)
position_temporal = (torch.arange(llm_grid_t) * time_interval).long()
position_height = torch.arange(llm_grid_h) + start_position
position_width = torch.arange(llm_grid_w) + start_position
T_grid, H_grid, W_grid = torch.meshgrid(position_temporal, position_height, position_width, indexing="ij")
vision_position_ids = torch.stack([T_grid, H_grid, W_grid], dim=0).reshape(3, -1)
vision_position_ids[0] += start_position`}
      />
    ),
    spatialLens: [
      'M-RoPE 是理解 Qwen2-VL 空间推理能力的核心切入点：两个物体在图像中的上下/左右相对关系直接映射为 H 段（24对）与 W 段（24对）的旋转相位差。',
      '同时也要看到它的局限——这就是 Qwen3-VL 为什么要升级为 Interleaved-MRoPE！因为 Qwen2-VL 把最高频的 0:16 全给了 T 轴，而把最低频的 40:64 全给了 W 轴，导致 T/H/W 三轴的频谱感受野并不对称。',
    ],
  },

  'rmsnorm-residual': {
    layer1Intuition: (
      <>
        <p>
          信息进入 Qwen2 LLM 解码器后，要连续穿过 <strong>28 层（2B/7B）或 80 层（72B）</strong> 的 Transformer 模块。如果每一层的矩阵乘法都让向量数值放大 1.2 倍，28 层之后数值就会爆炸到 160 倍以上导致梯度 NaN！
        </p>
        <p>
          Qwen2-VL 采用现代大模型标配的 <strong>Pre-Norm + RMSNorm + 残差流（Residual Stream）</strong>：
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>为什么用 RMSNorm 而不是 LayerNorm？</strong> 去掉了「减去均值」这一步，只除以均方根（Root Mean Square），数学上保留缩放不变性、少算一次均值归约，GPU 上速度更快且效果持平。</li>
          <li><strong>为什么是 Pre-Norm？</strong> 先归一化再送进 Attention/MLP，最后把输出加回原始 <code>residual</code>，保证梯度能沿着残差高速公路直达第一层。</li>
        </ul>
      </>
    ),
    layer2Math: (
      <>
        <p>给定单个 Token 的隐藏向量 <MathFormula math="\mathbf{x} \in \mathbb{R}^{D}" />（7B 中 <MathFormula math="D=3584" />），RMSNorm 计算如下（官方代码强制转 <code>float32</code> 防止 BF16 下溢）：</p>
        <MathFormula
          block
          math="\operatorname{RMS}(\mathbf{x}) = \sqrt{\frac{1}{D}\sum_{i=1}^{D} x_i^2 + \varepsilon},\quad \varepsilon = 10^{-6}"
        />
        <MathFormula
          block
          math="\operatorname{RMSNorm}(\mathbf{x}) = \frac{\mathbf{x}}{\operatorname{RMS}(\mathbf{x})} \odot \boldsymbol{\gamma},\quad \boldsymbol{\gamma} \in \mathbb{R}^{D}"
        />
        <p>单层 DecoderLayer 的双残差流结构：</p>
        <MathFormula
          block
          math="\mathbf{h}' = \mathbf{h} + \operatorname{GQA}\!\big(\operatorname{RMSNorm}_1(\mathbf{h})\big),\qquad \mathbf{h}_{\text{out}} = \mathbf{h}' + \operatorname{SwiGLU}\!\big(\operatorname{RMSNorm}_2(\mathbf{h}')\big)"
        />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen2VLRMSNorm & Qwen2VLDecoderLayer.forward"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[4, 5, 6, 7]}
        code={`class Qwen2VLRMSNorm(nn.Module):
    def forward(self, hidden_states: torch.Tensor) -> torch.Tensor:
        input_dtype = hidden_states.dtype
        hidden_states = hidden_states.to(torch.float32)  # 强制 FP32 保证方差精度
        variance = hidden_states.pow(2).mean(-1, keepdim=True)
        hidden_states = hidden_states * torch.rsqrt(variance + self.variance_epsilon)
        return self.weight * hidden_states.to(input_dtype)

# DecoderLayer 中的 Pre-Norm 残差流
residual = hidden_states
hidden_states = self.input_layernorm(hidden_states)
hidden_states, _ = self.self_attn(hidden_states, ...)
hidden_states = residual + hidden_states`}
      />
    ),
    spatialLens: [
      '由于视觉 Token（来自 PatchMerger）与文本 Token（来自 embed_tokens）初始分布不同，Pre-Norm 的 RMSNorm 在第 0 层就迅速把两种模态的向量模长统一到同一尺度，避免某一模态主导注意力打分。',
    ],
  },

  'qkv-gqa-attention': {
    layer1Intuition: (
      <>
        <p>
          <strong>自注意力（Self-Attention）是模型真正「把图像和文字联系起来思考」的大脑中枢。</strong> 每个 Token 会投影出三个向量：<strong>Q（Query，我在找什么）</strong>、<strong>K（Key，我有什么标签）</strong>、<strong>V（Value，我的核心内容）</strong>。当文本 Token「红杯子」发出 Q，它会和图像中红杯子区域的 K 产生极高点积，从而把对应的视觉特征和空间坐标信息提取出来！
        </p>
        <p>
          Qwen2-VL 的注意力有两个非常值得记住的工程特征：
        </p>
        <ul className="list-disc space-y-1 pl-5">
          <li><strong>GQA（分组查询注意力）</strong>：7B 模型有 28 个 Q 头，但只有 4 个 K/V 头（每 7 个 Q 头共享 1 组 KV）。推理时 <strong>KV Cache 显存直接暴降为原来的 1/7</strong>！</li>
          <li><strong>保留 QKV Bias</strong>：和 LLaMA 全部去掉偏置不同，Qwen2 的 <code>q_proj / k_proj / v_proj</code> 均设为 <code>bias=True</code>（仅 <code>o_proj</code> 为 <code>bias=False</code>），有助于提升长上下文外推稳定性。</li>
        </ul>
      </>
    ),
    layer2Math: (
      <>
        <p>
          对 <MathFormula math="\mathbf{H} \in \mathbb{R}^{L \times D}" />，经带偏置线性映射并注入 M-RoPE 后，对每组 <MathFormula math="G = H_q / H_{kv}" /> 个 Q 头复用同一组 K/V，计算带因果掩码 <MathFormula math="\mathbf{M}" /> 的缩放点积注意力：
        </p>
        <MathFormula
          block
          math="\mathbf{Q} = \operatorname{MRoPE}(\mathbf{H}\mathbf{W}_Q + \mathbf{b}_Q),\quad \mathbf{K} = \operatorname{MRoPE}(\mathbf{H}\mathbf{W}_K + \mathbf{b}_K),\quad \mathbf{V} = \mathbf{H}\mathbf{W}_V + \mathbf{b}_V"
        />
        <MathFormula
          block
          math="\operatorname{Attn}(\mathbf{Q}, \mathbf{K}, \mathbf{V}) = \operatorname{softmax}\!\left(\frac{\mathbf{Q}\mathbf{K}^\top}{\sqrt{128}} + \mathbf{M}_{\text{causal}}\right)\mathbf{V}"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>Prefill vs Decode 形状与显存（7B, BF16=2B）：</strong>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 font-mono">
            <li>Prefill：Q [1, 28, L, 128] × Kᵀ [1, 28, 128, L] → 一次性计算并缓存全部 K/V</li>
            <li>Decode（生成第 t 词）：Q 仅为 [1, 28, 1, 128]，与缓存的 K [1, 4, L+t, 128] 做向量-矩阵乘</li>
            <li>7B 每 1000 Token 的全模型 KV Cache = 2 × 28层 × 4头 × 128维 × 1000 × 2字节 ≈ 57.3 MB</li>
          </ul>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen2VLAttention (GQA + QKV Bias + KV Cache)"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[2, 3, 4, 5, 13, 16]}
        code={`# Qwen2 特色：q/k/v 均有 bias=True，o_proj 为 bias=False
self.q_proj = nn.Linear(self.hidden_size, self.num_heads * self.head_dim, bias=True)
self.k_proj = nn.Linear(self.hidden_size, self.num_key_value_heads * self.head_dim, bias=True)
self.v_proj = nn.Linear(self.hidden_size, self.num_key_value_heads * self.head_dim, bias=True)
self.o_proj = nn.Linear(self.num_heads * self.head_dim, self.hidden_size, bias=False)

# Forward 核心流程
query_states = self.q_proj(hidden_states).view(bsz, q_len, -1, self.head_dim).transpose(1, 2)
key_states   = self.k_proj(hidden_states).view(bsz, q_len, -1, self.head_dim).transpose(1, 2)
value_states = self.v_proj(hidden_states).view(bsz, q_len, -1, self.head_dim).transpose(1, 2)

# 注入 M-RoPE 三维旋转位置编码
query_states, key_states = apply_rotary_pos_emb(query_states, key_states, cos, sin)
if cache is not None:
    key_states, value_states = cache.update(key_states, value_states, self.layer_idx)`}
      />
    ),
    spatialLens: [
      '空间推理研究常通过可视化中间层（通常是 7B 的第 14~22 层）的 Attention Map 来诊断模型到底有没有「看对地方」——比如回答「左前方」时，文本 Token 是否真的把高注意力权重打在了红杯子和笔记本对应的视觉 Patch 上！',
      '微调 LoRA 时，q_proj / k_proj / v_proj / o_proj 是必选目标层，它们直接重塑跨模态空间对齐的检索路由。',
    ],
  },

  'swiglu-lmhead': {
    layer1Intuition: (
      <>
        <p>
          如果说 Attention 是让 Token 之间互相交流信息（<strong>Token Mixing</strong>），那么紧随其后的 <strong>SwiGLU FFN</strong> 就是让每个 Token 独自「消化思考、调取知识」（<strong>Channel Mixing</strong>）。
        </p>
        <p>
          传统 FFN 只有两层线性变换（升维→ReLU→降维），而 SwiGLU 引入了<strong>「双路门控机制」</strong>：一路 <code>up_proj</code> 负责提取候选特征，另一路 <code>gate_proj + SiLU</code> 像水龙头阀门一样逐元素决定放行多少特征，最后经 <code>down_proj</code> 压回隐藏维度。
        </p>
        <p>
          走完所有 28（或 80）层后，最后一个 Token 的隐藏向量通过 Final RMSNorm 和 <strong>LM Head</strong> 线性层投影到整个词表（7B 为 152,064 维），经 Softmax 变成每个词的预测概率，采样出下一个词（例如「左」→「前」→「方」），再循环送入下一轮 Decode，直到输出 <code>&lt;|im_end|&gt;</code>！
        </p>
      </>
    ),
    layer2Math: (
      <>
        <p>SwiGLU 前馈网络（3 个无偏置线性矩阵，7B 中 <MathFormula math="D=3584, D_{\text{ffn}}=18944" />）：</p>
        <MathFormula
          block
          math="\operatorname{SwiGLU}(\mathbf{x}) = \mathbf{W}_{\text{down}}\Big(\operatorname{SiLU}(\mathbf{W}_{\text{gate}}\mathbf{x}) \odot (\mathbf{W}_{\text{up}}\mathbf{x})\Big),\quad \operatorname{SiLU}(z) = \frac{z}{1 + e^{-z}}"
        />
        <p>LM Head 与带温度 <MathFormula math="\tau" /> 的 Softmax 下词概率分布：</p>
        <MathFormula
          block
          math="\mathbf{z} = \mathbf{W}_{\text{lm}}\operatorname{RMSNorm}_{\text{final}}(\mathbf{h}_L) \in \mathbb{R}^{V},\qquad P(y_t = i \mid y_{<t}, \mathbf{I}) = \frac{\exp(z_i / \tau)}{\sum_{j=1}^{V} \exp(z_j / \tau)}"
        />
        <div className="rounded-xl bg-slate-50 p-4 text-xs dark:bg-slate-900/70">
          <strong>2B vs 7B/72B 的一个细节差异（config.json 实证）：</strong>
          <p className="mt-1">
            Qwen2-VL-2B 设置了 <code>tie_word_embeddings: true</code>（LM Head 与输入词嵌入共享权重以省参数），而 7B 和 72B 为 <code>false</code>（拥有独立的 <code>[152064, D]</code> 输出头权重）。
          </p>
        </div>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen2MLP (SwiGLU) & LM Head Projection"
        sourcePath="references/qwen2vl/modeling_qwen2_vl.py"
        highlights={[5, 6, 7, 11]}
        code={`class Qwen2MLP(nn.Module):
    def __init__(self, config):
        super().__init__()
        self.gate_proj = nn.Linear(config.hidden_size, config.intermediate_size, bias=False)
        self.up_proj   = nn.Linear(config.hidden_size, config.intermediate_size, bias=False)
        self.down_proj = nn.Linear(config.intermediate_size, config.hidden_size, bias=False)
        self.act_fn = ACT2FN[config.hidden_act]  # SiLU

    def forward(self, x):
        # 逐元素门控相乘后降维
        return self.down_proj(self.act_fn(self.gate_proj(x)) * self.up_proj(x))

# 顶层 Qwen2VLForConditionalGeneration 输出 Logits
logits = self.lm_head(hidden_states[:, slice_indices, :])  # [B, 1, 152064]`}
      />
    ),
    spatialLens: [
      '空间推理基准评测（如 CV-Bench、BLINK、VSI-Bench）通常要求确定性输出（temperature=0 或 greedy decoding），避免高温采样把「左前方」随机抖动成「左边」或「前方」。',
      '如果课题涉及空间思维链（Spatial CoT）或强化学习（如 GRPO），采样阶段则会把 temperature 调高到 0.7~1.0，利用 Softmax 的平滑分布探索多条不同的空间推理路径。',
    ],
  },
};
