import React from 'react';

const Q35DiagramFrame: React.FC<{ caption: string; viewBox: string; children: React.ReactNode }> = ({
  caption,
  viewBox,
  children,
}) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1120]">
    <svg viewBox={viewBox} className="mx-auto h-auto w-full max-w-[740px] min-w-[540px] select-none">
      <defs>
        <marker id="q35m-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" className="fill-slate-600 dark:fill-slate-300" />
        </marker>
        <marker id="q35m-arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#0891b2" />
        </marker>
      </defs>
      {children}
    </svg>
    <p className="mt-2.5 text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">{caption}</p>
  </div>
);

export const Qwen35ModuleDiagram: React.FC<{ moduleId: string }> = ({ moduleId }) => {
  switch (moduleId) {
    case 'hybrid-3to1':
      return (
        <Q35DiagramFrame viewBox="0 0 700 220" caption="Figure 1: Qwen3.5 严格 3:1 混合层排布（full_attention_interval=4，重复 N/4 组）">
          {[
            { x: 24, title: 'Layer 4k+0', sub: 'Gated DeltaNet', tag: 'O(1) 固定状态 S', full: false },
            { x: 192, title: 'Layer 4k+1', sub: 'Gated DeltaNet', tag: 'O(1) 固定状态 S', full: false },
            { x: 360, title: 'Layer 4k+2', sub: 'Gated DeltaNet', tag: 'O(1) 固定状态 S', full: false },
            { x: 528, title: 'Layer 4k+3', sub: 'Full Gated Attn', tag: 'O(L) 全局锚点', full: true },
          ].map((b, i) => (
            <g key={b.title}>
              <rect
                x={b.x}
                y="46"
                width="148"
                height="120"
                rx="12"
                className={
                  b.full
                    ? 'fill-sky-100 stroke-sky-500 dark:fill-sky-950/60'
                    : 'fill-cyan-50 stroke-cyan-500 dark:fill-cyan-950/45'
                }
                strokeWidth="1.7"
              />
              <text x={b.x + 74} y="74" textAnchor="middle" className="fill-slate-500 font-mono text-[10px] font-bold">
                {b.title}
              </text>
              <text x={b.x + 74} y="104" textAnchor="middle" className="fill-slate-900 text-[12.5px] font-extrabold dark:fill-white">
                {b.sub}
              </text>
              <rect
                x={b.x + 14}
                y="122"
                width="120"
                height="26"
                rx="6"
                className={b.full ? 'fill-sky-600' : 'fill-cyan-600'}
              />
              <text x={b.x + 74} y="139" textAnchor="middle" className="fill-white font-mono text-[9.5px] font-bold">
                {b.tag}
              </text>
              {i < 3 && (
                <line x1={b.x + 148} y1="106" x2={b.x + 190} y2="106" stroke="#0891b2" strokeWidth="1.8" markerEnd="url(#q35m-arr-c)" />
              )}
            </g>
          ))}
        </Q35DiagramFrame>
      );

    case 'gated-deltanet':
      return (
        <Q35DiagramFrame viewBox="0 0 700 320" caption="Figure 2: Qwen3_5GatedDeltaNet — 因果短卷积 + Delta Rule 双门控循环状态更新 + RMSNormGated">
          <text x="350" y="306" textAnchor="middle" className="fill-slate-700 font-mono text-[11.5px] font-bold dark:fill-slate-200">
            Normalized Hidden States x_t [B, L, D]
          </text>
          <path d="M 350 290 L 350 270 M 140 274 L 560 274 M 140 274 L 140 256 M 350 274 L 350 256 M 560 274 L 560 256" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />

          <rect x="46" y="210" width="188" height="44" rx="9" className="fill-cyan-100 stroke-cyan-500 dark:fill-cyan-950/60" strokeWidth="1.5" />
          <text x="140" y="229" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-cyan-100">
            in_proj_qkv → Conv1d(k=4)
          </text>
          <text x="140" y="244" textAnchor="middle" className="fill-cyan-800 font-mono text-[9px] dark:fill-cyan-300">
            局部短程特征 → Q, K, V
          </text>

          <rect x="256" y="210" width="188" height="44" rx="9" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="350" y="229" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-amber-100">
            in_proj_a &amp; in_proj_b
          </text>
          <text x="350" y="244" textAnchor="middle" className="fill-amber-800 font-mono text-[9px] dark:fill-amber-300">
            遗忘门 α_t &amp; 写入步长 β_t
          </text>

          <rect x="466" y="210" width="188" height="44" rx="9" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.5" />
          <text x="560" y="229" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-violet-100">
            in_proj_z (输出门控)
          </text>
          <text x="560" y="244" textAnchor="middle" className="fill-violet-800 font-mono text-[9px] dark:fill-violet-300">
            送入 RMSNormGated
          </text>

          <line x1="140" y1="210" x2="140" y2="178" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35m-arr)" />
          <line x1="350" y1="210" x2="350" y2="178" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35m-arr)" />

          {/* Core Delta Rule State Box */}
          <rect x="34" y="114" width="432" height="62" rx="11" className="fill-cyan-200/80 stroke-cyan-600 dark:fill-cyan-900/60" strokeWidth="1.8" />
          <text x="250" y="137" textAnchor="middle" className="fill-slate-900 text-[12px] font-extrabold dark:fill-cyan-100">
            Gated Delta Rule 状态更新 (FP32 固定矩阵 S)
          </text>
          <text x="250" y="156" textAnchor="middle" className="fill-cyan-900 font-mono text-[9.5px] dark:fill-cyan-200">
            S_t = α_t·S_(t-1)(I − β_t k_t k_tᵀ) + β_t k_t v_tᵀ ;  o_t = S_tᵀ q_t
          </text>

          <line x1="250" y1="114" x2="250" y2="86" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35m-arr)" />
          <path d="M 560 210 L 560 70 L 444 70" fill="none" stroke="#7c3aed" strokeWidth="1.5" markerEnd="url(#q35m-arr)" />

          <rect x="140" y="48" width="302" height="36" rx="8" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.5" />
          <text x="291" y="70" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-emerald-100">
            RMSNormGated(o_t, z) → out_proj → [B, L, D]
          </text>
        </Q35DiagramFrame>
      );

    case 'gated-attention-partial-rope':
      return (
        <Q35DiagramFrame viewBox="0 0 700 260" caption="Figure 3: Full Gated Attention — 256d 头内 25% 交错 M-RoPE [11,11,10] + 75% NoPE + Sigmoid Output Gate">
          {/* Top bar: 256d split */}
          <text x="24" y="34" className="fill-slate-700 text-[11px] font-bold dark:fill-slate-200">
            head_dim = 256 的局部旋转分配（partial_rotary_factor = 0.25，rope_theta = 10,000,000）：
          </text>
          <rect x="24" y="44" width="164" height="44" rx="7" className="fill-violet-600" />
          <text x="106" y="61" textAnchor="middle" className="fill-white font-mono text-[10px] font-bold">
            前 64 维 (25%)
          </text>
          <text x="106" y="77" textAnchor="middle" className="fill-violet-100 font-mono text-[9.5px] font-bold">
            M-RoPE [11, 11, 10]
          </text>
          <rect x="194" y="44" width="482" height="44" rx="7" className="fill-slate-200 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600" />
          <text x="435" y="70" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            后 192 维 (75%): 纯 NoPE（不加位置旋转，极强超长外推能力）
          </text>

          {/* Output Gate Flow */}
          <text x="24" y="122" className="fill-sky-700 text-[11px] font-bold dark:fill-sky-300">
            q_proj 双倍投影与 Sigmoid Output Gate（彻底消除 Attention Sink）：
          </text>
          <rect x="24" y="136" width="160" height="46" rx="9" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.5" />
          <text x="104" y="156" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-sky-100">q_proj (×2 输出)</text>
          <text x="104" y="172" textAnchor="middle" className="fill-sky-800 font-mono text-[9.5px] dark:fill-sky-300">chunk → Q &amp; gate</text>

          <line x1="184" y1="159" x2="226" y2="159" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35m-arr)" />

          <rect x="228" y="136" width="182" height="46" rx="9" className="fill-sky-200/80 stroke-sky-600 dark:fill-sky-900/60" strokeWidth="1.5" />
          <text x="319" y="156" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-sky-100">QK-Norm + GQA Attn</text>
          <text x="319" y="172" textAnchor="middle" className="fill-sky-900 font-mono text-[9.5px] dark:fill-sky-200">attn_output [B, L, H·256]</text>

          <line x1="410" y1="159" x2="452" y2="159" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q35m-arr)" />

          <rect x="454" y="136" width="222" height="46" rx="9" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.6" />
          <text x="565" y="156" textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-emerald-100">
            attn_output ⊙ sigmoid(gate)
          </text>
          <text x="565" y="172" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] dark:fill-emerald-300">
            → o_proj (零 Attention Sink!)
          </text>
        </Q35DiagramFrame>
      );

    case 'shared-sparse-moe':
      return (
        <Q35DiagramFrame viewBox="0 0 700 250" caption="Figure 4: Qwen3.5 MoE — 常驻 Shared Expert 与 256/512 超细粒度 Routed Experts 双路并行相加">
          <text x="350" y="236" textAnchor="middle" className="fill-slate-700 font-mono text-[11.5px] font-bold dark:fill-slate-200">
            Token x [1, D]
          </text>
          <path d="M 350 220 L 350 202 M 170 206 L 520 206 M 170 206 L 170 184 M 520 206 L 520 184" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" />

          {/* Left: Shared Expert */}
          <rect x="46" y="106" width="248" height="76" rx="11" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.6" />
          <text x="170" y="132" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-emerald-100">
            1× Shared Expert (常驻激活)
          </text>
          <text x="170" y="150" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] dark:fill-emerald-300">
            SwiGLU (inter=512 / 1024) × sigmoid(gate)
          </text>
          <text x="170" y="166" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] dark:fill-emerald-300">
            稳定兜底通用跨模态与语法知识
          </text>

          {/* Right: Routed Experts */}
          <rect x="366" y="106" width="308" height="76" rx="11" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.6" />
          <text x="520" y="132" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-indigo-100">
            Routed Experts (256 选 8 / 512 选 10)
          </text>
          <text x="520" y="150" textAnchor="middle" className="fill-indigo-800 font-mono text-[9.5px] dark:fill-indigo-300">
            超细粒度小专家 (inter=512 / 1024)
          </text>
          <text x="520" y="166" textAnchor="middle" className="fill-indigo-700 font-mono text-[9px] dark:fill-indigo-300">
            397B 总参数每 Token 仅激活 17B (4.3%)
          </text>

          <path d="M 170 106 L 170 64 L 336 64" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
          <path d="M 520 106 L 520 64 L 364 64" fill="none" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
          <circle cx="350" cy="64" r="12" className="fill-white stroke-indigo-600 dark:fill-slate-900" strokeWidth="1.6" />
          <text x="350" y="69" textAnchor="middle" className="fill-indigo-700 text-[14px] font-bold dark:fill-indigo-300">+</text>
          <line x1="350" y1="52" x2="350" y2="26" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35m-arr)" />
          <text x="350" y="16" textAnchor="middle" className="fill-indigo-700 font-mono text-[11.5px] font-bold dark:fill-indigo-300">
            输出 y = Shared(x) + Σ w_i · Expert_i(x)
          </text>
        </Q35DiagramFrame>
      );

    case 'native-early-fusion-mtp':
    default:
      return (
        <Q35DiagramFrame viewBox="0 0 700 220" caption="Figure 5: 原生早期融合 + 248,320 扩容词表 + Multi-Token Prediction (MTP) 投机解码加速">
          <rect x="24" y="66" width="180" height="84" rx="11" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
          <text x="114" y="96" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-amber-100">Native Early Fusion</text>
          <text x="114" y="116" textAnchor="middle" className="fill-amber-800 font-mono text-[9.5px] dark:fill-amber-300">无 DeepStack 外挂</text>
          <text x="114" y="132" textAnchor="middle" className="fill-amber-700 font-mono text-[9px] dark:fill-amber-300">248,320 多语言词表</text>

          <line x1="204" y1="108" x2="246" y2="108" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q35m-arr)" />

          <rect x="248" y="66" width="180" height="84" rx="11" className="fill-cyan-100 stroke-cyan-500 dark:fill-cyan-950/60" strokeWidth="1.5" />
          <text x="338" y="96" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-cyan-100">Main LM Head</text>
          <text x="338" y="116" textAnchor="middle" className="fill-cyan-800 font-mono text-[9.5px] dark:fill-cyan-300">预测 Token t+1</text>
          <text x="338" y="132" textAnchor="middle" className="fill-cyan-700 font-mono text-[9px] dark:fill-cyan-300">h_t → P(y_(t+1))</text>

          <line x1="428" y1="108" x2="470" y2="108" stroke="#0891b2" strokeWidth="1.6" markerEnd="url(#q35m-arr-c)" />

          <rect x="472" y="66" width="204" height="84" rx="11" className="fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60" strokeWidth="1.6" />
          <text x="574" y="96" textAnchor="middle" className="fill-slate-900 text-[11.5px] font-bold dark:fill-emerald-100">MTP Head (mtp=1)</text>
          <text x="574" y="116" textAnchor="middle" className="fill-emerald-800 font-mono text-[9.5px] dark:fill-emerald-300">并行草拟 Token t+2</text>
          <text x="574" y="132" textAnchor="middle" className="fill-emerald-700 font-mono text-[9px] dark:fill-emerald-300">自投机解码提速 ~1.5-2×</text>
        </Q35DiagramFrame>
      );
  }
};
