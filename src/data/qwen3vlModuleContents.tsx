import React from 'react';
import { MathFormula } from '../components/MathFormula';
import { CodeBlock } from '../components/CodeBlock';
import { IntuitionGuide } from '../components/IntuitionVisualWalkthrough';

export interface Qwen3ModuleDeepDive {
  layer1Intuition: React.ReactNode;
  layer2Math: React.ReactNode;
  layer4Code: React.ReactNode;
  spatialLens: string[];
}

export const QWEN3VL_MODULE_CONTENTS: Record<string, Qwen3ModuleDeepDive> = {
  'vit-siglip2-pos': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="把 14px 瓷砖换成 16px 瓷砖省出 23% 预算，同时给 ViT 装上「绝对坐标 + 相对罗盘」双保险"
        analogyBody="Qwen2-VL 用 14×14 切块、完全去掉了绝对位置编码只留 2D-RoPE。Qwen3-VL 对视觉前端做了两项扎实升级：第一，把 patch_size 扩大到 16（对齐因子 32），同等清晰度下视觉 Token 直接少 23%；第二，基于 SigLIP-2 风格 27 层 ViT，同时保留 48×48 双线性插值绝对位置编码和 2D-RoPE！"
        oldWayTitle="Qwen2-VL：patch=14 + 纯 2D-RoPE（无绝对位置）"
        oldWayDesc="1024×768 图像需要 1,008 个视觉 Token，长视频或多图时显存吃紧；且缺少绝对画布位置锚点，对「画面最左上角/最边缘」的定位略弱。"
        qwenWayTitle="Qwen3-VL：patch=16 (32px 对齐) + 48×48 双线性插值 + 2D-RoPE"
        qwenWayDesc="同样 1024×768 图像只需 768 个视觉 Token（立省 23.8%），双模位置编码让模型既懂相对位移，又懂画面绝对方位。"
        steps={[
          {
            step: 1,
            title: '按 32 的倍数对齐缩放（16 × 2），Conv3d(2×16×16) 切块',
            desc: '每个时空 Patch 变为 3×2×16×16 = 1536 维，经 3D 卷积投影到 1152 维（8B/30B/235B）或 1024 维（4B）。',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                  1024×768 (32的倍数!)
                </span>
                <span>→</span>
                <span className="rounded bg-orange-100 px-2.5 py-1 text-orange-900 dark:bg-orange-950/60 dark:text-orange-200">
                  64×48 = 3072 Patches
                </span>
                <span>→ 2×2 Merger →</span>
                <span className="rounded bg-violet-600 px-3 py-1 font-bold text-white">
                  768 Tokens (比 Qwen2 少 240 个!)
                </span>
              </div>
            ),
          },
          {
            step: 2,
            title: '把 48×48 可学习绝对位置表动态双线性插值到当前分辨率，再叠加 2D-RoPE',
            desc: '先用 fast_pos_embed_interpolate 按 4 个邻近格点加权插值出每个 Patch 的绝对位置向量并加到 hidden_states 上，再进入 27 层带 2D-RoPE 的 ViT！',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-amber-100 px-2.5 py-1 dark:bg-amber-950/60">PatchEmbed</span>
                <span className="font-bold text-violet-500">+</span>
                <span className="rounded bg-violet-100 px-2.5 py-1 font-bold text-violet-800 dark:bg-violet-950/60 dark:text-violet-200">
                  双线性插值 48×48 PosEmbed
                </span>
                <span className="font-bold text-violet-500">+</span>
                <span className="rounded bg-sky-100 px-2.5 py-1 font-bold text-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                  层内 2D-RoPE
                </span>
              </div>
            ),
          },
        ]}
        takeaway="Qwen3-VL 用 Patch16 换来 23% 视觉 Token 瘦身，并用「插值绝对位置 + 2D-RoPE」双模编码打牢空间绝对与相对定位基础。"
      />
    ),
    layer2Math: (
      <>
        <p>对齐因子升为 <MathFormula math="f = 16 \times 2 = 32" />，单图视觉 Token 数相比 Qwen2-VL 的压缩比：</p>
        <MathFormula block math="\frac{N_{\text{Qwen3}}}{N_{\text{Qwen2}}} \approx \left(\frac{14}{16}\right)^2 = \frac{196}{256} \approx 76.6\% \quad (\text{Token 数直降 } 23.4\%)" />
        <p>双线性插值绝对位置编码（4 个邻近格点权重和为 1）：</p>
        <MathFormula block math="\mathbf{H}^{(0)} = \operatorname{Conv3d}(\mathbf{X}) + \sum_{k=1}^{4} w_k \cdot \mathbf{P}_{\text{48×48}}[\text{idx}_k]" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3VLVisionModel: Patch16 + Bilinear PosEmbed + 2D-RoPE"
        sourcePath="references/qwen3vl/modeling_qwen3_vl.py"
        highlights={[2, 3, 4, 5]}
        code={`hidden_states = self.patch_embed(hidden_states)  # Conv3d(3, 1152, k=(2,16,16))
# 48x48 可学习绝对位置编码动态双线性插值
pos_embeds = (self.pos_embed(interp_indices) * interp_weights[:, :, None]).sum(1)
hidden_states = hidden_states + pos_embeds.to(hidden_states.dtype)
position_embeddings = self.rotary_emb(hidden_states, position_ids)  # 叠加 2D-RoPE`}
      />
    ),
    spatialLens: [
      '空间推理实验里，如果同一张显卡显存固定，Qwen3-VL 因为 Patch16 省了 23% Token，意味着你可以把输入图像分辨率再提一档，或多塞进几帧多视角 RGB 图！',
    ],
  },

  deepstack: {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="不再只看 ViT 写完的「终稿摘要」，而是把「草图线稿 + 局部素描 + 语义终稿」直接分层叠进 LLM 前三层"
        analogyBody="Qwen2-VL 只把 ViT 最后一层的输出送进 LLM。但深度神经网络有个通病：越往深层，语义越抽象，浅层的锐利几何边缘、微小物体和密集小字往往被平滑掉了！DeepStack 在 ViT 的第 8、16、24 层分别「打孔抽血」，通过 3 个独立的 PatchMerger，直接原位残差相加注入 LLM 的第 0、1、2 层！"
        oldWayTitle="Qwen2-VL 单层末位投影（Single-Level Projector）"
        oldWayDesc="只取 ViT 第 32 层末位特征。若遇到密集文档小字、远景小物体或复杂遮挡边缘，底层几何细节早已在 ViT 后半段衰减。"
        qwenWayTitle="Qwen3-VL DeepStack 多级残差注入（0 额外序列长度！）"
        qwenWayDesc="从 ViT 第 [8, 16, 24] 层抽 3 路特征，分别直接加到 LLM 第 0、1、2 层的视觉 Token 槽位上——既拿回全部底层几何精度，又完全不增加 LLM 序列长度 L！"
        steps={[
          {
            step: 1,
            title: '在 ViT 前向传播中，于第 8、16、24 层各抽取一份中间特征',
            desc: '第 8 层保留锐利边缘和颜色轮廓；第 16 层保留局部部件（杯口、键盘）；第 24 层保留物体布局。每一路都经过专属的 Qwen3VLVisionPatchMerger(use_postshuffle_norm=True) 压缩成 [N_vis, D_llm]。',
            visual: (
              <div className="grid gap-2 font-mono text-[11px] sm:grid-cols-3">
                <div className="rounded-lg bg-amber-50 p-2.5 dark:bg-amber-950/40">
                  <div className="font-bold text-amber-700 dark:text-amber-300">ViT L8 → Merger #0</div>
                  <div className="mt-1">浅层边缘 / 遮挡轮廓</div>
                </div>
                <div className="rounded-lg bg-fuchsia-50 p-2.5 dark:bg-fuchsia-950/40">
                  <div className="font-bold text-fuchsia-700 dark:text-fuchsia-300">ViT L16 → Merger #1</div>
                  <div className="mt-1">中层物体部件 / 局部细节</div>
                </div>
                <div className="rounded-lg bg-violet-50 p-2.5 dark:bg-violet-950/40">
                  <div className="font-bold text-violet-700 dark:text-violet-300">ViT L24 → Merger #2</div>
                  <div className="mt-1">深层语义 / 全局布局</div>
                </div>
              </div>
            ),
          },
          {
            step: 2,
            title: '进入 LLM 后，每跑完第 0、1、2 层，就把对应路的特征原位加到视觉 Token 上',
            desc: '代码极其优雅：hidden_states[visual_pos_masks, :] += deepstack_visual_embeds[layer_idx]。文本 Token 不受影响，序列总长 L 一行都没变长！',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-sky-100 px-2.5 py-1 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200">
                  LLM Layer i 输出 h
                </span>
                <span className="font-bold text-fuchsia-600">+</span>
                <span className="rounded bg-fuchsia-600 px-2.5 py-1 font-bold text-white">
                  DeepStack[i] (仅加在视觉槽位)
                </span>
                <span>→</span>
                <span className="rounded bg-emerald-600 px-3 py-1 font-bold text-white">
                  序列长度 L 零增长！
                </span>
              </div>
            ),
          },
        ]}
        takeaway="DeepStack 用「ViT 多层抽特征 + 原位残差加进 LLM 前 3 层」，在零额外 Token 成本下把底层几何细节与高层语义全部喂给大模型。"
      />
    ),
    layer2Math: (
      <>
        <p>记 <MathFormula math="\mathcal{I}_{\text{ds}} = \{8, 16, 24\}" />（4B 为 <MathFormula math="\{5, 11, 17\}" />），每层特征经带 <code>postshuffle_norm</code> 的独立投影器得到 <MathFormula math="\mathbf{V}^{(k)}_{\text{ds}} \in \mathbb{R}^{N_{\text{vis}} \times D_{\text{llm}}}" />：</p>
        <MathFormula block math="\mathbf{H}^{(l+1)}_{\text{vis}} = \operatorname{DecoderLayer}_l(\mathbf{H}^{(l)})_{\text{vis}} + \mathbf{V}^{(l)}_{\text{ds}}, \quad l \in \{0, 1, 2\}" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3VLVisionModel & Qwen3VLTextModel._deepstack_process"
        sourcePath="references/qwen3vl/modeling_qwen3_vl.py"
        highlights={[4, 5, 11, 12, 16]}
        code={`# 1. ViT 内部：在 deepstack_visual_indexes=[8, 16, 24] 处抽特征
for layer_num, blk in enumerate(self.blocks):
    hidden_states = blk(hidden_states, cu_seqlens=cu_seqlens, position_embeddings=position_embeddings)
    if layer_num in self.deepstack_visual_indexes:
        ds_feat = self.deepstack_merger_list[self.deepstack_visual_indexes.index(layer_num)](hidden_states)
        deepstack_feature_lists.append(ds_feat)

# 2. LLM 前 3 层：原位残差相加注入视觉槽位
for layer_idx, decoder_layer in enumerate(self.layers):
    hidden_states = decoder_layer(hidden_states, ...)
    if deepstack_visual_embeds is not None and layer_idx in range(len(deepstack_visual_embeds)):
        hidden_states = self._deepstack_process(hidden_states, visual_pos_masks, deepstack_visual_embeds[layer_idx])

def _deepstack_process(self, hidden_states, visual_pos_masks, visual_embeds):
    hidden_states = hidden_states.clone()
    hidden_states[visual_pos_masks, :] = hidden_states[visual_pos_masks, :] + visual_embeds
    return hidden_states`}
      />
    ),
    spatialLens: [
      '做空间推理（尤其是前后遮挡、深度估计、精细边界框定位）时，DeepStack 堪称杀手级升级：ViT 第 8 层的锐利边缘线索直接进入 LLM 第 0 层，不再被深层语义抹平。',
      '如果你在课题中想给 Qwen3-VL 额外注入 3D 深度图/点云特征，仿照 _deepstack_process 在 LLM 前几层做原位残差注入，比拼在序列末尾省得多且更易收敛！',
    ],
  },

  'interleaved-mrope': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="把「按块分频段」改成「像洗牌一样全频谱交错」，让 T / H / W 三轴公平享有高、中、低频！"
        analogyBody="还记得 Qwen2-VL 的 M-RoPE 吗？它把 64 块旋转手表死板地切成三块 [16, 24, 24]：最灵敏的高频全给了 T，最迟钝的低频全给了 W。Qwen3-VL 把它升级为 Interleaved-MRoPE [24, 20, 20]：前 60 块表按 T、H、W、T、H、W 轮流交错排布，让时间、高度、宽度同时拥有秒针（高频）和时针（低频）！"
        oldWayTitle="Qwen2-VL 分块 M-RoPE [16, 24, 24]（base = 1,000,000）"
        oldWayDesc="T 轴独占 0..15 高频段，长视频时相位转太快容易混叠；W 轴独占 40..63 低频段，精细水平位移分辨率弱于垂直方向。"
        qwenWayTitle="Qwen3-VL 交错 M-RoPE [24, 20, 20]（base = 5,000,000）"
        qwenWayDesc="前 60 对按 3 步交错（T: 0,3,6...; H: 1,4,7...; W: 2,5,8...），最后 4 对超低频留给 T 支撑超长视频外推，同时 rope_theta 暴增 5 倍到 5M 支撑 256K 上下文！"
        steps={[
          {
            step: 1,
            title: '先让 T 轴铺满全部 64 个频率槽位',
            desc: 'freqs_thw = freq[0]（时间轴默认占满 0..63），这样最后 4 个超低频槽位 60, 61, 62, 63 天然保留给 T 轴！',
            visual: (
              <div className="font-mono text-xs text-center text-rose-600 dark:text-rose-400">
                初始 64 槽：[ T, T, T, T, T, T, ... , T, T, T, T ]
              </div>
            ),
          },
          {
            step: 2,
            title: '用步长 3 的切片把 H 填入 1, 4, 7...58，把 W 填入 2, 5, 8...59',
            desc: '仅仅 3 行 PyTorch 切片代码，就把原本死板的块状分配变成了完美的全频谱交错：T 占 24 对，H 占 20 对，W 占 20 对！',
            visual: (
              <div className="flex flex-wrap justify-center gap-1 font-mono text-[10px] font-bold text-white">
                {['T0', 'H1', 'W2', 'T3', 'H4', 'W5', 'T6', 'H7', 'W8'].map((lbl) => (
                  <span
                    key={lbl}
                    className={`rounded px-2 py-1 ${
                      lbl.startsWith('T') ? 'bg-rose-500' : lbl.startsWith('H') ? 'bg-amber-500' : 'bg-sky-500'
                    }`}
                  >
                    {lbl}
                  </span>
                ))}
                <span className="self-center px-1 text-slate-400">...</span>
                <span className="rounded bg-rose-600 px-2 py-1">T60..T63</span>
              </div>
            ),
          },
        ]}
        takeaway="Interleaved-MRoPE 用 3 行切片把 T/H/W 均匀撒满整个频率谱，彻底消除空间横纵轴频谱偏科，配合 5M 基频支撑 256K 长程时空推理。"
      />
    ),
    layer2Math: (
      <>
        <p>给定 64 个逆频率 <MathFormula math="\omega_k = (5\times 10^6)^{-2k/128}" />，第 <MathFormula math="k \in \{0,\dots,63\}" /> 个频率对所属坐标轴由模 3 规则决定：</p>
        <MathFormula block math="\text{Axis}(k) = \begin{cases} T & \text{if } k \ge 60 \text{ or } k \equiv 0 \pmod 3 \\ H & \text{if } k < 60 \text{ and } k \equiv 1 \pmod 3 \\ W & \text{if } k < 60 \text{ and } k \equiv 2 \pmod 3 \end{cases}" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3VLTextRotaryEmbedding.recomposition_frequencies"
        sourcePath="references/qwen3vl/modeling_qwen3_vl.py"
        highlights={[2, 3, 4, 5, 6]}
        code={`def recomposition_frequencies(self, freq):
    freqs_thw = freq[0]  # T 轴先铺满 64 维 (保留末 4 维 60..63 给 T)
    for dim, offset in enumerate((1, 2), start=1):  # H -> 1, W -> 2
        length = self.mrope_section[dim] * 3        # 20 * 3 = 60
        idx = slice(offset, length, 3)              # 步长 3 交错覆盖！
        freqs_thw[..., idx] = freq[dim, ..., idx]
    return torch.cat((freqs_thw, freqs_thw), dim=-1)  # -> [bs, seq, 128]`}
      />
    ),
    spatialLens: [
      '在宽屏多图或全景室内空间推理中，水平轴 W 在 Qwen2-VL 里只有低频段，导致左右精细间距分辨力偏弱；Qwen3-VL 的交错设计让 H 和 W 拥有完全对称的高中低频分辨率！',
    ],
  },

  'timestamp-alignment': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="给视频每一帧贴上肉眼可见的「时间标签」，不再让模型靠位置编号心算过了几秒"
        analogyBody="在 Qwen2-VL 里，一段视频被拼成一整块连续视觉 Token，模型只能靠隐式的 T-RoPE 编号间距去反推「现在是第几秒」。Qwen3-VL 干脆把视频按时间块拆成一段段独立片段，在每一段前面直接插上文本时间戳（如 <0.0 seconds>、<1.0 seconds>）！"
        oldWayTitle="Qwen2-VL 隐式 T-RoPE 时间偏移"
        oldWayDesc="当用户问「第 12.5 秒画面里杯子被移到了哪边？」时，模型需要把浮点秒数心算换算成旋转角偏移，长视频极易飘移。"
        qwenWayTitle="Qwen3-VL 显式文本时间戳对齐（Text-Timestamp Alignment）"
        qwenWayDesc="视频帧和文字时间戳在输入序列里直接绑定，LLM 的文字注意力能秒级精准定位任意时刻的事件，视频「大海捞针」能力质变！"
        steps={[
          {
            step: 1,
            title: '把一整段视频的 video_grid_thw=[4, 30, 40] 拆成 4 个 T=1 的独立片段',
            desc: '在 get_rope_index 中，一行 repeat_interleave 把视频按时间块拆开，每个时间块单独用 <|vision_start|> 和 <|vision_end|> 包裹。',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-slate-200 px-2.5 py-1 dark:bg-slate-800">video_grid_thw: [[4, 30, 40]]</span>
                <span>→ 拆为 4 段 →</span>
                <span className="rounded bg-violet-600 px-2.5 py-1 font-bold text-white">4 × [1, 30, 40]</span>
              </div>
            ),
          },
          {
            step: 2,
            title: '在每个时间块前插入显式文本时间戳，文本与视觉帧无缝交错',
            desc: 'LLM 读取序列时，每个时间戳文字和紧随其后的画面帧直接相邻，提问「第 2 秒发生了什么」时只需匹配文本 <2.0s> 即可锁定对应帧！',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-[11px]">
                <span className="rounded bg-violet-600 px-2 py-1 font-bold text-white">&lt;0.0s&gt;</span>
                <span className="rounded bg-amber-100 px-2 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">[帧0+1]</span>
                <span className="rounded bg-violet-600 px-2 py-1 font-bold text-white">&lt;1.0s&gt;</span>
                <span className="rounded bg-amber-100 px-2 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">[帧2+3]</span>
                <span className="rounded bg-violet-600 px-2 py-1 font-bold text-white">&lt;2.0s&gt;</span>
                <span className="rounded bg-amber-100 px-2 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">[帧4+5]</span>
              </div>
            ),
          },
        ]}
        takeaway="用显式文本时间戳直接分隔视频时间块，把困难的「隐式位置数学反推」转化为 LLM 最擅长的「文本-视觉精准匹配」。"
      />
    ),
    layer2Math: (
      <>
        <p>对于包含 <MathFormula math="g_t" /> 个时间块的视频，其原始网格 <MathFormula math="[g_t, g_h, g_w]" /> 在计算位置编码前被展开为 <MathFormula math="g_t" /> 个独立单帧块，每个块前附带时间戳文本 <MathFormula math="\text{ts}_k" />：</p>
        <MathFormula block math="\text{VideoSeq} = \bigoplus_{k=0}^{g_t-1} \Big[\text{Text}(\text{ts}_k),\; \langle\text{v\_s}\rangle,\; \text{VisBlock}_k(1, \tfrac{g_h}{2}, \tfrac{g_w}{2}),\; \langle\text{v\_e}\rangle\Big]" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3VLModel.get_rope_index: Split video_grid_thw by timestamps"
        sourcePath="references/qwen3vl/modeling_qwen3_vl.py"
        highlights={[2, 3, 4]}
        code={`# Since Qwen3-VL uses text timestamps to separate video frames,
# split video_grid_thw from [num_videos, 3] into per-temporal-patch T=1 grids:
if video_grid_thw is not None:
    video_grid_thw = torch.repeat_interleave(video_grid_thw, video_grid_thw[:, 0], dim=0)
    video_grid_thw[:, 0] = 1`}
      />
    ),
    spatialLens: [
      '在具身智能与动态空间推理任务（如相机移动环绕桌面的视频、判断物体运动轨迹和先后遮挡）中，文本时间戳让模型可以把每一帧的空间坐标精确对齐到时间轴上。',
    ],
  },

  'qwen3-backbone': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="给注意力头装上「防爆稳压阀（QK-Norm）」，再把大而全的 FFN 拆成 128 位各有所长的专科医生（MoE）"
        analogyBody="Qwen3-VL 底层换上了全新一代 Qwen3 语言主干：不仅原生上下文从 32K 暴涨到 256K，还取消了 Qwen2 的 QKV Bias 改为更稳的头内 QK-Norm；更重磅的是推出了 30B-A3B 与 235B-A22B 稀疏 MoE 变体——128 个专家里每个 Token 只唤醒最擅长的 8 个！"
        oldWayTitle="Qwen2-VL：纯 Dense + QKV Bias（32K 上下文）"
        oldWayDesc="想提升知识容量只能把 Dense 模型越做越大（72B 每次推理都要激活全部 72B 参数，又贵又慢）；且超长上下文下 Q·K 点积数值容易失控。"
        qwenWayTitle="Qwen3-VL：QK-Norm + 256K + 128 专家 Top-8 稀疏 MoE"
        qwenWayDesc="在 Q/K 旋转前先对每个 128 维注意力头做 RMSNorm（QK-Norm）彻底稳住 256K 长程注意力；MoE 变体每次仅激活 6.25% 专家，兼顾超大知识容量与极速推理。"
        steps={[
          {
            step: 1,
            title: 'QK-Norm：投影出 Q 和 K 后，先对每个 128 维头做 RMSNorm 再旋转 M-RoPE',
            desc: '不像 Qwen2 靠 QKV Bias 微调分布，Qwen3 直接对每个 head_dim=128 的 Q 和 K 向量归一化，防止 256K 长序列里注意力权重出现极端尖峰（Attention Entropy Collapse）。',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-sky-100 px-2.5 py-1 dark:bg-sky-950/60">q_proj (bias=False)</span>
                <span>→</span>
                <span className="rounded bg-yellow-100 px-2.5 py-1 font-bold text-yellow-900 dark:bg-yellow-950/60 dark:text-yellow-200">
                  q_norm (RMSNorm 128d)
                </span>
                <span>→</span>
                <span className="rounded bg-violet-600 px-2.5 py-1 font-bold text-white">Interleaved M-RoPE</span>
              </div>
            ),
          },
          {
            step: 2,
            title: 'Sparse MoE（30B-A3B / 235B-A22B）：Router 从 128 个专家里挑 Top-8 并归一化加权',
            desc: '每个 Token 经过轻量门控打分，只把计算路由给得分最高的 8 个小 SwiGLU 专家，其余 120 个专家直接跳过不计算！',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-indigo-100 px-2.5 py-1 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200">
                  30B-A3B 总参数 30.5B
                </span>
                <span>→ Top-8 / 128 →</span>
                <span className="rounded bg-emerald-600 px-3 py-1 font-bold text-white">
                  每 Token 仅激活 3.3B 参数！
                </span>
              </div>
            ),
          },
        ]}
        takeaway="Qwen3 主干用 QK-Norm 护航 256K 超长图文上下文，用 128 专家 Top-8 稀疏 MoE 打破「大模型必然慢」的魔咒。"
      />
    ),
    layer2Math: (
      <>
        <p>头内 QK-Norm（在每个 128 维注意力头上独立执行 RMSNorm）：</p>
        <MathFormula block math="\hat{\mathbf{q}}_h = \operatorname{RMSNorm}(\mathbf{q}_h),\qquad \hat{\mathbf{k}}_h = \operatorname{RMSNorm}(\mathbf{k}_h)" />
        <p>Top-8 稀疏 MoE 输出（<code>norm_topk_prob = true</code>，对选中的 8 个专家权重重新归一化）：</p>
        <MathFormula block math="\mathbf{y} = \sum_{i \in \operatorname{TopK}(\mathbf{g}, 8)} \frac{p_i}{\sum_{j \in \operatorname{TopK}} p_j} \cdot \operatorname{Expert}_i(\mathbf{x}),\quad \mathbf{p} = \operatorname{softmax}(\mathbf{W}_r \mathbf{x}) \in \mathbb{R}^{128}" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3VLTextAttention (QK-Norm, attention_bias=False)"
        sourcePath="references/qwen3vl/modeling_qwen3_vl.py"
        highlights={[2, 3, 7, 8]}
        code={`# Qwen3 移除 QKV Bias，新增 head_dim=128 维度的头内 QK-Norm
self.q_norm = Qwen3VLTextRMSNorm(self.head_dim, eps=config.rms_norm_eps)
self.k_norm = Qwen3VLTextRMSNorm(self.head_dim, eps=config.rms_norm_eps)

def forward(self, hidden_states, position_embeddings, ...):
    hidden_shape = (*hidden_states.shape[:-1], -1, self.head_dim)
    query_states = self.q_norm(self.q_proj(hidden_states).view(hidden_shape)).transpose(1, 2)
    key_states   = self.k_norm(self.k_proj(hidden_states).view(hidden_shape)).transpose(1, 2)
    value_states = self.v_proj(hidden_states).view(hidden_shape).transpose(1, 2)
    query_states, key_states = apply_rotary_pos_emb(query_states, key_states, *position_embeddings)`}
      />
    ),
    spatialLens: [
      '如果你实验室的卡（如单张或双张 A100/H100/4090）跑不动 72B Dense，Qwen3-VL-30B-A3B（激活仅 3.3B）和 Qwen3-VL-8B 是目前空间推理微调和 GRPO 强化学习性价比极高的黄金基座！',
    ],
  },
};
