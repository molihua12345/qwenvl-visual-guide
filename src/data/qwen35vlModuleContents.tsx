import React from 'react';
import { MathFormula } from '../components/MathFormula';
import { CodeBlock } from '../components/CodeBlock';
import { IntuitionGuide } from '../components/IntuitionVisualWalkthrough';

export interface Qwen35ModuleDeepDive {
  layer1Intuition: React.ReactNode;
  layer2Math: React.ReactNode;
  layer4Code: React.ReactNode;
  spatialLens: string[];
}

export const QWEN35VL_MODULE_CONTENTS: Record<string, Qwen35ModuleDeepDive> = {
  'hybrid-3to1': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="75% 交由「速记大师（线性状态机）」高速压缩记忆，25% 留给「放大镜专家（全注意力）」做全局精查"
        analogyBody="纯 Transformer 每走一层都要把过去所有 Token 的 K 和 V 存进显存。当多视角空间视频冲上 128K~256K Token 时，KV Cache 会迅速把显卡塞爆。Qwen3.5 采用严格的 3:1 混合架构：每 4 层里有 3 层是 O(1) 恒定显存的 Gated DeltaNet，只有第 4 层保留 Full Gated Attention 作为全局精确检索锚点！"
        oldWayTitle="Qwen2-VL / Qwen3-VL：100% Full Softmax Attention"
        oldWayDesc="每一层都要维护 O(L) 的 KV Cache 和 O(L²) 的 Prefill 算力，长视频、高分辨率多图和长思维链（CoT）推理成本随长度急剧恶化。"
        qwenWayTitle="Qwen3.5：full_attention_interval = 4（75% 线性 + 25% 全注意力）"
        qwenWayDesc="仅四分之一的层需要 KV Cache！在 64K~256K 上下文下，显存直接砍掉 65~74%，Decode 吞吐成倍飙升，同时保留 25% 全注意力确保精准细节检索不掉点。"
        steps={[
          {
            step: 1,
            title: '前 3 层（Layer 0, 1, 2）：Gated DeltaNet 高速扫描并更新固定状态 S',
            desc: '无论输入是 1,000 Token 还是 200,000 Token，这 3 层的状态矩阵显存大小纹丝不动（每层仅 ~2 MB）！',
            visual: (
              <div className="flex flex-wrap justify-center gap-2 font-mono text-xs">
                {['L0: DeltaNet', 'L1: DeltaNet', 'L2: DeltaNet'].map((l) => (
                  <span key={l} className="rounded-lg bg-cyan-100 px-3 py-1.5 font-bold text-cyan-900 dark:bg-cyan-950/60 dark:text-cyan-200">
                    {l} (O(1) 显存)
                  </span>
                ))}
              </div>
            ),
          },
          {
            step: 2,
            title: '第 4 层（Layer 3）：Full Gated Attention 执行全局精确交叉检索',
            desc: '就像每隔 3 章做一次全书索引：这 1 层拥有完整的全局视野，精准回看任意一张历史帧里的红杯子细节，然后继续进入下一组 3:1 循环！',
            visual: (
              <div className="flex justify-center font-mono text-xs">
                <span className="rounded-lg bg-sky-600 px-4 py-1.5 font-bold text-white">
                  L3: Full Gated Attention（全局精确检索锚点） → 重复 N/4 组
                </span>
              </div>
            ),
          },
        ]}
        takeaway="3:1 混合架构把 75% 的层换成 O(1) 显存的线性状态层，既保留全局精确检索力，又彻底击穿长上下文显存墙。"
      />
    ),
    layer2Math: (
      <>
        <p>在总层数 <MathFormula math="N" />、序列长度 <MathFormula math="L" /> 下，混合架构的总缓存显存为：</p>
        <MathFormula block math="M_{\text{hybrid}}(L) = \underbrace{\frac{3N}{4} \cdot C_{\text{state}}}_{O(1)\text{ 固定状态 } S} + \underbrace{\frac{N}{4} \cdot (4 H_{kv} d_h L)}_{O(L)\text{ 仅 1/4 层 KV Cache}}" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3_5DecoderLayer: 3:1 Hybrid Token Mixer Dispatch"
        sourcePath="references/qwen35vl/modeling_qwen3_5.py"
        highlights={[4, 5, 6, 7]}
        code={`class Qwen3_5DecoderLayer(GradientCheckpointingLayer):
    def __init__(self, config: Qwen3_5TextConfig, layer_idx: int):
        super().__init__()
        self.block_type = config.layer_types[layer_idx]  # 3x linear_attention, 1x full_attention
        if self.block_type == "linear_attention":
            self.linear_attn = Qwen3_5GatedDeltaNet(config, layer_idx)
        else:
            self.self_attn = Qwen3_5Attention(config, layer_idx)`}
      />
    ),
    spatialLens: [
      '具身智能与 3D 场景重建需要连续输入几十甚至上百帧环绕视频（轻易超过 64K Token）。3:1 混合架构让单卡也能轻松吃下超长空间视频流。',
    ],
  },

  'gated-deltanet': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="一块能「定点擦黑板 + 写新笔记」的固定大小白板（状态矩阵 S）"
        analogyBody="传统线性注意力的问题是「只往黑板上叠加写字、从不擦旧字」，写几千个词后黑板就糊成一团！Gated DeltaNet 引入了 Delta Rule（增量擦写规则）和遗忘门 α：每来一个新 Token，先按衰减门 α 淡化过时记忆，再按步长 β 精准擦除同名旧键值对、写入新值！"
        oldWayTitle="传统线性注意力（无擦除项：S_t = S_{t-1} + k_t v_tᵀ）"
        oldWayDesc="遇到键值对更新（如物体移动、多轮对话改条件）时，旧记忆与新记忆混杂碰撞，精确回忆（Associative Recall）能力很差。"
        qwenWayTitle="Qwen3.5 Gated DeltaNet（Conv1d + 衰减门 α + Delta 擦写 β）"
        qwenWayDesc="先用深度因果卷积 Conv1d(k=4) 捕捉紧邻 4 个 Token 的局部特征，再用 FP32 固定矩阵 S 执行带擦除项的 Delta Rule 更新，最后经 RMSNormGated 门控输出！"
        steps={[
          {
            step: 1,
            title: '输入先过 1D 因果短卷积 Conv1d(k=4)，融合相邻 4 个 Token 的局部纹理',
            desc: 'in_proj_qkv 投影后经过 kernel_size=4 的深度因果卷积，补充线性状态机对极短程局部语法/相邻视觉块的敏感度。',
            visual: (
              <div className="flex justify-center font-mono text-xs">
                <span className="rounded bg-cyan-100 px-3 py-1.5 font-bold text-cyan-900 dark:bg-cyan-950/60 dark:text-cyan-200">
                  x_t → in_proj_qkv → Causal Conv1d(k=4) → Q, K, V
                </span>
              </div>
            ),
          },
          {
            step: 2,
            title: 'Delta Rule 状态更新：先衰减 α，再精准擦除旧值 (I − β k kᵀ)，最后写入新值 β k vᵀ',
            desc: '状态矩阵 S 始终固定为 [H_v, 128, 128]（FP32 防精度漂移），哪怕读完 20 万字也只占固定几 MB！',
            visual: (
              <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                  衰减 α_t
                </span>
                <span>+</span>
                <span className="rounded bg-rose-100 px-2.5 py-1 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200">
                  擦除旧 k_t
                </span>
                <span>+</span>
                <span className="rounded bg-emerald-100 px-2.5 py-1 font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                  写入新 (k_t, v_t) → S_t
                </span>
              </div>
            ),
          },
        ]}
        takeaway="Gated DeltaNet 用固定尺寸的 FP32 白板矩阵 S + 「衰减 + 擦除 + 写入」三步曲，让线性层同时具备 O(1) 显存和精准记忆更新能力。"
      />
    ),
    layer2Math: (
      <>
        <p>Gated DeltaNet 核心递推状态方程（<MathFormula math="\mathbf{S}_t \in \mathbb{R}^{d_k \times d_v}" /> 为固定大小 FP32 状态矩阵）：</p>
        <MathFormula block math="\mathbf{S}_t = \alpha_t \mathbf{S}_{t-1}\!\left(\mathbf{I} - \beta_t \mathbf{k}_t \mathbf{k}_t^\top\right) + \beta_t \mathbf{k}_t \mathbf{v}_t^\top, \qquad \mathbf{o}_t = \mathbf{S}_t^\top \mathbf{q}_t" />
        <p>其中衰减门 <MathFormula math="\alpha_t = \exp\!\big(-e^{A_{\log}} \operatorname{softplus}(a_t + b_{\text{dt}})\big) \in (0, 1)" />，写入步长 <MathFormula math="\beta_t = \sigma(b_t) \in (0, 1)" />。</p>
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3_5GatedDeltaNet: Projections & Conv1d"
        sourcePath="references/qwen35vl/modeling_qwen3_5.py"
        highlights={[2, 3, 7, 8, 9, 10]}
        code={`self.conv1d = nn.Conv1d(
    in_channels=self.conv_dim, out_channels=self.conv_dim,
    kernel_size=4, groups=self.conv_dim, padding=3, bias=False
)
self.norm = Qwen3_5RMSNormGated(self.head_v_dim, eps=config.rms_norm_eps)
# 四路输入投影：QKV、输出门控 z、写入步长 b、衰减门 a
self.in_proj_qkv = nn.Linear(self.hidden_size, self.key_dim * 2 + self.value_dim, bias=False)
self.in_proj_z   = nn.Linear(self.hidden_size, self.value_dim, bias=False)
self.in_proj_b   = nn.Linear(self.hidden_size, self.num_v_heads, bias=False)
self.in_proj_a   = nn.Linear(self.hidden_size, self.num_v_heads, bias=False)`}
      />
    ),
    spatialLens: [
      '在动态视频空间推理中，物体位置会随时间改变。Delta Rule 的「擦除旧坐标、写入新坐标」特性使状态矩阵 S 天然充当动态 3D 场景工作记忆！',
    ],
  },

  'gated-attention-partial-rope': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="给全注意力加一道「防垃圾阀（Sigmoid Output Gate）」，并只旋转 25% 维度留出 75% 空间做超长外推"
        analogyBody="Qwen3.5 保留的 25% 全注意力层可不是普通的旧注意力，而是做了三项大手术：① head_dim 翻倍到 256；② q_proj 同时输出一个 Sigmoid 门控乘在注意力输出上，一举根治困扰 Transformer 多年的 Attention Sink；③ 只对前 25%（64 维）做 [11, 11, 10] 交错 M-RoPE，后 75%（192 维）保持纯 NoPE！"
        oldWayTitle="传统 Softmax 注意力（Attention Sink + 100% 维度旋转）"
        oldWayDesc="Softmax 强制所有权重加起来等于 1，当某个头没什么可看时，只好把 70% 权重倾倒在开头第一个 Token（Attention Sink）上造成激活异常尖峰；且 100% 旋转在 256K→1M 外推时高频易衰减。"
        qwenWayTitle="Qwen3.5 Gated Attention (256d) + 25% Partial M-RoPE (θ=10M)"
        qwenWayDesc="Sigmoid Gate 允许注意力头在无需聚合时直接把输出压成 0，彻底消灭 Attention Sink；25% 局部旋转 + 75% NoPE 让长程外推稳如泰山。"
        steps={[
          {
            step: 1,
            title: '256 维注意力头拆成「25% 位置旋转 + 75% 纯语义 NoPE」',
            desc: '前 64 维（32 对）按 [11, 11, 10] 交错编码 (T, H, W) 空间坐标，基频 rope_theta 暴增到 10,000,000；后 192 维完全不做旋转，纯粹比较跨距离语义相似度。',
            visual: (
              <div className="flex h-8 w-full overflow-hidden rounded-lg font-mono text-[11px] font-bold text-white">
                <div style={{ width: '25%' }} className="flex items-center justify-center bg-violet-600">
                  64d M-RoPE [11,11,10]
                </div>
                <div style={{ width: '75%' }} className="flex items-center justify-center bg-slate-600">
                  192d 纯 NoPE (无位置衰减，超长上下文外推)
                </div>
              </div>
            ),
          },
          {
            step: 2,
            title: 'q_proj 顺带算出 gate，对注意力输出执行 attn_output * sigmoid(gate)',
            desc: '仅增加极小计算量，就让每个注意力头拥有「静音开关」，彻底根除 Attention Sink 异常大激活！',
            visual: (
              <div className="flex justify-center font-mono text-xs">
                <span className="rounded bg-emerald-600 px-3 py-1.5 font-bold text-white">
                  attn_output = attn_output ⊙ sigmoid(gate) → o_proj
                </span>
              </div>
            ),
          },
        ]}
        takeaway="Full Gated Attention 用 256 维大头 + Sigmoid 门控根治 Attention Sink，用 25% Partial M-RoPE + 75% NoPE 打通百万上下文外推。"
      />
    ),
    layer2Math: (
      <>
        <p><code>q_proj</code> 输出两倍维度并拆分为 <MathFormula math="\mathbf{Q}" /> 与门控 <MathFormula math="\mathbf{G}" />，最终输出经 Sigmoid 逐元素门控：</p>
        <MathFormula block math="[\mathbf{Q}, \mathbf{G}] = \operatorname{chunk}(\mathbf{H}\mathbf{W}_{QG}, 2), \qquad \mathbf{O} = \Big(\operatorname{Attn}(\hat{\mathbf{Q}}_{\text{part-rot}}, \hat{\mathbf{K}}_{\text{part-rot}}, \mathbf{V}) \odot \sigma(\mathbf{G})\Big)\mathbf{W}_O" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3_5Attention: Dual Q/Gate Projection & Sigmoid Output Gate"
        sourcePath="references/qwen35vl/modeling_qwen3_5.py"
        highlights={[2, 3, 4, 8, 9]}
        code={`# q_proj 输出 2 * head_dim，一半是 Q，一半是 Output Gate！
query_states, gate = torch.chunk(
    self.q_proj(hidden_states).view(*input_shape, -1, self.head_dim * 2), 2, dim=-1
)
query_states = self.q_norm(query_states.view(hidden_shape)).transpose(1, 2)
key_states   = self.k_norm(self.k_proj(hidden_states).view(hidden_shape)).transpose(1, 2)
...
attn_output = attn_output * torch.sigmoid(gate)  # 消除 Attention Sink！
attn_output = self.o_proj(attn_output)`}
      />
    ),
    spatialLens: [
      '在空间推理的可解释性研究中，Qwen2/3 经常因为 Attention Sink 导致开头 Token 吸走大量视觉注意力权重；Qwen3.5 的 Output Gate 让视觉 Attention Map 更干净、定位更精准！',
    ],
  },

  'shared-sparse-moe': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="1 位全科常驻医生（Shared Expert）+ 512 位超细粒度专科医生（每次只叫 10 位会诊）"
        analogyBody="相比 Qwen3-VL 的 128 专家 Top-8，Qwen3.5 把专家拆得更细、数量翻到 256（35B-A3B）甚至 512 个（397B-A17B），并且增加了一位「常驻 Shared Expert」：不管什么 Token 进来，共享专家永远在线兜底基础语言与视觉常识，路由专家则只需专注高度细分的高难推理！"
        oldWayTitle="Qwen3-VL MoE（128 专家 Top-8，无共享专家）"
        oldWayDesc="如果没有常驻共享专家，很多路由专家不得不各自重复背诵一份「通用语法和基础几何常识」，造成专家参数冗余。"
        qwenWayTitle="Qwen3.5 MoE（1 Shared Expert + 256/512 超细粒度 Routed Experts）"
        qwenWayDesc="通用知识全部沉淀在 Shared Expert 中，512 个细粒度小专家彻底解放出来专攻不同模态与高难推理，397B 总参仅激活 17B！"
        steps={[
          {
            step: 1,
            title: '双路并行：所有 Token 必经 1 个带门控的 Shared Expert',
            desc: '保证多模态基础语法、常见物体与基本空间词表征高度稳定。',
            visual: (
              <div className="flex justify-center font-mono text-xs">
                <span className="rounded bg-emerald-100 px-3 py-1.5 font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                  y_shared = sigmoid(W_sg · x) · SharedMLP(x)
                </span>
              </div>
            ),
          },
          {
            step: 2,
            title: '同时从 256 或 512 个小专家里动态挑 Top-8 / Top-10 相加输出',
            desc: '细粒度专家单块极小（moe_intermediate_size 仅 512 或 1024），组合自由度呈指数级提升！',
            visual: (
              <div className="flex justify-center font-mono text-xs">
                <span className="rounded bg-indigo-600 px-3 py-1.5 font-bold text-white">
                  y_final = y_shared + Σ(Top-10 / 512 Routed Experts)
                </span>
              </div>
            ),
          },
        ]}
        takeaway="Shared Expert 管通用兜底 + 256/512 超细粒度专家管深度专精，让 397B 旗舰模型跑出轻量级的推理延迟。"
      />
    ),
    layer2Math: (
      <>
        <p>共享专家与超细粒度路由专家的双路加和输出（<MathFormula math="E \in \{256, 512\}, K \in \{8, 10\}" />）：</p>
        <MathFormula block math="\mathbf{y} = \sigma(\mathbf{W}_{\text{sg}}\mathbf{x})\cdot \operatorname{Expert}_{\text{shared}}(\mathbf{x}) + \sum_{i \in \operatorname{TopK}(\mathbf{p}, K)} \tilde{p}_i \cdot \operatorname{Expert}_i(\mathbf{x})" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3_5MoeSparseMoeBlock (Shared + 256/512 Routed)"
        sourcePath="references/qwen35vl/modeling_qwen3_5_moe.py"
        highlights={[2, 3, 6, 7]}
        code={`# 1. 常驻共享专家 (带 Sigmoid 门控)
shared_expert_output = self.shared_expert(hidden_states)
shared_expert_output = F.sigmoid(self.shared_expert_gate(hidden_states)) * shared_expert_output

# 2. 路由专家 (35B-A3B: Top-8/256; 397B-A17B: Top-10/512)
routed_output = self.experts(hidden_states, top_k_index, top_k_weights)
final_hidden_states = routed_output + shared_expert_output`}
      />
    ),
    spatialLens: [
      'Qwen3.5-35B-A3B（35B 总参仅激活 3B）配合 3:1 混合注意力，是目前在消费级/实验室单卡上兼顾超长视频与强空间推理能力的梦幻基座。',
    ],
  },

  'native-early-fusion-mtp': {
    layer1Intuition: (
      <IntuitionGuide
        analogyTitle="从「后期外挂眼镜」进化为「天生自带双眼」，外加「一眼看两词」的 MTP 加速器"
        analogyBody="在官方 config.json 里有一个极其耐人寻味的细节：Qwen3.5 的 deepstack_visual_indexes 变成了空数组 []！因为 Qwen3.5 从底层预训练阶段就是原生早期融合（Native Early Fusion）的多模态模型，不再需要靠 DeepStack 事后打补丁。同时词表扩至 248,320，并原生内置 MTP（Multi-Token Prediction）头实现自投机解码提速！"
        oldWayTitle="后期拼接 VLM（纯文本预训练 → 后期挂 ViT + 补丁融合）"
        oldWayDesc="先训纯文本大模型，最后阶段才外挂视觉编码器，跨模态表征存在天然鸿沟；且推理时每前向一次只能吐 1 个 Token。"
        qwenWayTitle="Qwen3.5：原生早期融合 + 248K 词表 + 内置 MTP (mtp=1)"
        qwenWayDesc="从预训练起点统一训练图文视频与混合主干，架构反倒更干净；248K 大词表提升多语言与代码压缩率；MTP 额外预测 t+2 词，在 vLLM/SGLang 中直接开启自投机解码提速 1.5~2 倍！"
        steps={[
          {
            step: 1,
            title: '原生早期融合：27 层 Patch16 ViT + PatchMerger 直接无缝对接混合主干',
            desc: '视觉特殊 Token ID 升级为 248053/248054/248056/248057，配合 248,320 扩容词表，更高效编码中英多语与视觉坐标文本。',
            visual: (
              <div className="flex flex-wrap justify-center gap-2 font-mono text-xs">
                <span className="rounded bg-amber-100 px-2.5 py-1 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                  Vocab: 151,936 → 248,320
                </span>
                <span className="rounded bg-emerald-100 px-2.5 py-1 font-bold text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                  Native Early Fusion (deepstack=[])
                </span>
              </div>
            ),
          },
          {
            step: 2,
            title: '内置 MTP 头（mtp_num_hidden_layers = 1）实现零外部草稿模型的投机解码',
            desc: '训练时强制模型同时预测第 t+1 和 t+2 个词，既增强长远规划能力，推理时又能用 MTP 头免费草拟下一词、单次前向验证多个 Token！',
            visual: (
              <div className="flex justify-center font-mono text-xs">
                <span className="rounded bg-cyan-600 px-3 py-1.5 font-bold text-white">
                  1 次前向同时产出 y_(t+1) + 草稿 y_(t+2) → 推理吞吐显著提升
                </span>
              </div>
            ),
          },
        ]}
        takeaway="Qwen3.5 通过原生早期融合化繁为简，用 248K 词表提升编码密度，用内置 MTP 让超长空间思维链（Spatial CoT）生成速度大幅提速。"
      />
    ),
    layer2Math: (
      <>
        <p>Multi-Token Prediction 训练目标同时优化主头（<MathFormula math="t+1" />）与 MTP 辅头（<MathFormula math="t+2" />）：</p>
        <MathFormula block math="\mathcal{L}_{\text{total}} = \mathcal{L}_{\text{CE}}\!\left(y_{t+1} \mid \mathbf{h}_t\right) + \lambda \cdot \mathcal{L}_{\text{CE}}\!\left(y_{t+2} \mid \operatorname{MTP}(\mathbf{h}_t, \mathbf{e}_{t+1})\right)" />
      </>
    ),
    layer4Code: (
      <CodeBlock
        title="Qwen3.5 Official Config Highlights (config_35b_a3b.json)"
        sourcePath="references/qwen35vl/config_35b_a3b.json"
        highlights={[2, 3, 5, 6]}
        code={`{
  "vocab_size": 248320,
  "mtp_num_hidden_layers": 1,
  "image_token_id": 248056,
  "vision_config": {
    "deepstack_visual_indexes": [],  // 原生早期融合，无需外挂 DeepStack
    "depth": 27, "hidden_size": 1152, "patch_size": 16
  }
}`}
      />
    ),
    spatialLens: [
      '空间推理常需要长思维链（Spatial CoT：先识别物体坐标 → 再分析相机视角 → 最后推导前后左右关系）。MTP 自投机解码 + 3:1 混合线性注意力让长 CoT 的推理时间大幅缩短！',
    ],
  },
};
