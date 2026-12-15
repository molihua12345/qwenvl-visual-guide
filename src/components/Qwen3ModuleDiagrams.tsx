import React from 'react';

const Q3DiagramFrame: React.FC<{ caption: string; viewBox: string; children: React.ReactNode }> = ({
  caption,
  viewBox,
  children,
}) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0b1120]">
    <svg viewBox={viewBox} className="mx-auto h-auto w-full max-w-[740px] min-w-[540px] select-none">
      <defs>
        <marker id="q3m-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" className="fill-slate-600 dark:fill-slate-300" />
        </marker>
        <marker id="q3m-arr-f" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#c026d3" />
        </marker>
      </defs>
      {children}
    </svg>
    <p className="mt-2.5 text-center font-mono text-[11px] text-slate-500 dark:text-slate-400">{caption}</p>
  </div>
);

export const Qwen3ModuleDiagram: React.FC<{ moduleId: string }> = ({ moduleId }) => {
  switch (moduleId) {
    case 'vit-siglip2-pos':
      return (
        <Q3DiagramFrame viewBox="0 0 700 300" caption="Figure 1: Qwen3-VL Patch16 Conv3d + 48×48 双线性插值绝对位置 + 2D-RoPE 双模视觉编码">
          <text x="200" y="286" textAnchor="middle" className="fill-slate-700 font-mono text-[11.5px] font-bold dark:fill-slate-200">
            32px 对齐输入 → Patch16 (3×2×16×16 = 1536)
          </text>
          <line x1="200" y1="270" x2="200" y2="238" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3m-arr)" />

          <rect x="65" y="190" width="270" height="46" rx="10" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.6" />
          <text x="200" y="210" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-amber-100">
            Conv3d(3→1152, k=(2,16,16))
          </text>
          <text x="200" y="226" textAnchor="middle" className="fill-amber-800 font-mono text-[9.5px] dark:fill-amber-300">
            Token 数比 Qwen2-VL (p=14) 直降 ~23%
          </text>

          {/* Right branch: Bilinear 48x48 PosEmbed */}
          <rect x="425" y="190" width="245" height="46" rx="10" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.5" />
          <text x="547" y="210" textAnchor="middle" className="fill-violet-900 text-[11.5px] font-bold dark:fill-violet-100">
            48×48 pos_embed (2304)
          </text>
          <text x="547" y="226" textAnchor="middle" className="fill-violet-700 font-mono text-[9.5px] dark:fill-violet-300">
            fast_pos_embed_interpolate 双线性插值
          </text>

          <line x1="200" y1="190" x2="200" y2="156" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" />
          <path d="M 547 190 L 547 146 L 214 146" fill="none" stroke="#c026d3" strokeWidth="1.6" markerEnd="url(#q3m-arr-f)" />
          <circle cx="200" cy="146" r="11" className="fill-white stroke-slate-600 dark:fill-slate-900 dark:stroke-slate-300" strokeWidth="1.6" />
          <text x="200" y="151" textAnchor="middle" className="fill-slate-800 text-[14px] font-bold dark:fill-slate-100">+</text>

          <line x1="200" y1="135" x2="200" y2="106" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3m-arr)" />
          <rect x="75" y="54" width="490" height="50" rx="10" className="fill-orange-100 stroke-orange-500 dark:fill-orange-950/60" strokeWidth="1.6" />
          <text x="320" y="75" textAnchor="middle" className="fill-slate-900 text-[12px] font-bold dark:fill-orange-100">
            27× Qwen3VLVisionBlock (1152d · 16 Heads · 72d · gelu_pytorch_tanh)
          </text>
          <text x="320" y="93" textAnchor="middle" className="fill-orange-800 font-mono text-[9.5px] dark:fill-orange-300">
            叠加轴向 2D-RoPE（绝对画布方位 + 相对空间位移双重感知）
          </text>

          <line x1="320" y1="54" x2="320" y2="26" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.6" markerEnd="url(#q3m-arr)" />
          <text x="320" y="16" textAnchor="middle" className="fill-fuchsia-700 font-mono text-[11.5px] font-bold dark:fill-fuchsia-300">
            末层特征 + 第 [8, 16, 24] 层 DeepStack 多级特征
          </text>
        </Q3DiagramFrame>
      );

    case 'deepstack':
      return (
        <Q3DiagramFrame viewBox="0 0 700 300" caption="Figure 2: DeepStack — ViT 多层特征经独立 Merger 原位残差注入 LLM 前 3 层（0 额外序列长度）">
          {/* Left ViT column */}
          {[
            { y: 218, label: 'ViT Layer 8 (浅层几何)' },
            { y: 138, label: 'ViT Layer 16 (中层部件)' },
            { y: 58, label: 'ViT Layer 24 (高层语义)' },
          ].map((v, i) => (
            <g key={v.label}>
              <rect x="24" y={v.y} width="180" height="44" rx="9" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
              <text x="114" y={v.y + 26} textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-amber-100">
                {v.label}
              </text>
              <line x1="204" y1={v.y + 22} x2="248" y2={v.y + 22} stroke="#c026d3" strokeWidth="1.8" markerEnd="url(#q3m-arr-f)" />

              {/* Independent DeepStack Merger */}
              <rect x="250" y={v.y} width="194" height="44" rx="9" className="fill-fuchsia-100 stroke-fuchsia-500 dark:fill-fuchsia-950/60" strokeWidth="1.5" />
              <text x="347" y={v.y + 19} textAnchor="middle" className="fill-fuchsia-900 text-[10.5px] font-bold dark:fill-fuchsia-100">
                DeepStack Merger #{i}
              </text>
              <text x="347" y={v.y + 34} textAnchor="middle" className="fill-fuchsia-700 font-mono text-[9px] dark:fill-fuchsia-300">
                postshuffle LN → MLP → D_llm
              </text>
              <line x1="444" y1={v.y + 22} x2="486" y2={v.y + 22} stroke="#c026d3" strokeWidth="1.8" markerEnd="url(#q3m-arr-f)" />

              {/* LLM Layer + Residual Add */}
              <rect x="488" y={v.y} width="190" height="44" rx="9" className="fill-sky-100 stroke-sky-500 dark:fill-sky-950/60" strokeWidth="1.5" />
              <text x="583" y={v.y + 19} textAnchor="middle" className="fill-slate-900 text-[11px] font-bold dark:fill-sky-100">
                LLM Layer {i} 输出
              </text>
              <text x="583" y={v.y + 34} textAnchor="middle" className="fill-fuchsia-700 font-mono text-[9.5px] font-bold dark:fill-fuchsia-300">
                h[vis_mask] += ds_emb[{i}]
              </text>
              {i < 2 && (
                <>
                  <line x1="114" y1={v.y} x2="114" y2={v.y - 34} className="stroke-slate-500" strokeWidth="1.4" markerEnd="url(#q3m-arr)" />
                  <line x1="583" y1={v.y} x2="583" y2={v.y - 34} className="stroke-slate-500" strokeWidth="1.4" markerEnd="url(#q3m-arr)" />
                </>
              )}
            </g>
          ))}
          <text x="583" y="34" textAnchor="middle" className="fill-sky-700 font-mono text-[10.5px] font-bold dark:fill-sky-300">
            ↑ 进入 LLM Layer 3..35 (序列长度 L 零增长)
          </text>
        </Q3DiagramFrame>
      );

    case 'interleaved-mrope':
      return (
        <Q3DiagramFrame viewBox="0 0 700 240" caption="Figure 3: Qwen2-VL 分块 M-RoPE [16, 24, 24] vs Qwen3-VL 全频谱交错 Interleaved-MRoPE [24, 20, 20]">
          {/* Top: Qwen2-VL Blocked */}
          <text x="24" y="38" className="fill-slate-600 text-[11px] font-bold dark:fill-slate-300">
            Qwen2-VL 分块 M-RoPE（64 对旋转频率：高频 → 低频）
          </text>
          <rect x="24" y="48" width="160" height="36" rx="6" className="fill-rose-500" />
          <text x="104" y="70" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">T (0..15 高频)</text>
          <rect x="188" y="48" width="240" height="36" rx="6" className="fill-amber-500" />
          <text x="308" y="70" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">H (16..39 中频)</text>
          <rect x="432" y="48" width="240" height="36" rx="6" className="fill-sky-500" />
          <text x="552" y="70" textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">W (40..63 低频)</text>

          {/* Bottom: Qwen3-VL Interleaved */}
          <text x="24" y="130" className="fill-violet-700 text-[11.5px] font-bold dark:fill-violet-300">
            Qwen3-VL Interleaved-MRoPE（前 60 对按 T-H-W 交错，末 4 对归 T，base=5,000,000）
          </text>
          {Array.from({ length: 64 }).map((_, i) => {
            const axis = i >= 60 ? 'T' : i % 3 === 0 ? 'T' : i % 3 === 1 ? 'H' : 'W';
            const fill = axis === 'T' ? '#f43f5e' : axis === 'H' ? '#f59e0b' : '#0ea5e9';
            return (
              <rect
                key={i}
                x={24 + i * 10.15}
                y={142}
                width={8.6}
                height={40}
                rx="2"
                fill={fill}
              />
            );
          })}
          <text x="320" y="204" textAnchor="middle" className="fill-slate-600 font-mono text-[10px] dark:fill-slate-400">
            ← Pairs 0..59: T, H, W, T, H, W ... (20 组全频谱均匀覆盖) →
          </text>
          <text x="650" y="204" textAnchor="middle" className="fill-rose-600 font-mono text-[10px] font-bold dark:fill-rose-400">
            60..63: T
          </text>
        </Q3DiagramFrame>
      );

    case 'timestamp-alignment':
      return (
        <Q3DiagramFrame viewBox="0 0 700 220" caption="Figure 4: 视频时间定位演进 — 从 Qwen2-VL 隐式 T-RoPE 到 Qwen3-VL 显式文本时间戳分段对齐">
          <text x="24" y="34" className="fill-slate-500 text-[11px] font-bold">
            Qwen2-VL：整段视频打包成 1 块，靠隐式 T-RoPE 编号猜时间
          </text>
          <rect x="24" y="44" width="650" height="36" rx="8" className="fill-slate-200 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600" />
          <text x="349" y="66" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] dark:fill-slate-300">
            &lt;|vision_start|&gt; [ Frame0+1 (T=15) | Frame2+3 (T=16) | Frame4+5 (T=17) ] &lt;|vision_end|&gt;
          </text>

          <text x="24" y="118" className="fill-violet-700 text-[11.5px] font-bold dark:fill-violet-300">
            Qwen3-VL：按时间块拆开，每块前插入显式秒级文本时间戳（video_grid_thw 拆为多段 T=1）
          </text>
          {[
            { x: 24, ts: '<0.0s>', fr: 'Frame 0+1' },
            { x: 244, ts: '<1.0s>', fr: 'Frame 2+3' },
            { x: 464, ts: '<2.0s>', fr: 'Frame 4+5' },
          ].map((seg, i) => (
            <g key={seg.ts}>
              <rect x={seg.x} y={130} width={66} height={42} rx="8" className="fill-violet-600" />
              <text x={seg.x + 33} y={155} textAnchor="middle" className="fill-white font-mono text-[11px] font-bold">
                {seg.ts}
              </text>
              <rect x={seg.x + 70} y={130} width={132} height={42} rx="8" className="fill-amber-100 stroke-amber-500 dark:fill-amber-950/60" strokeWidth="1.5" />
              <text x={seg.x + 136} y={149} textAnchor="middle" className="fill-amber-900 font-mono text-[10px] font-bold dark:fill-amber-200">
                &lt;v_s&gt;{seg.fr}&lt;v_e&gt;
              </text>
              <text x={seg.x + 136} y={163} textAnchor="middle" className="fill-amber-700 font-mono text-[9px] dark:fill-amber-300">
                grid_t = 1
              </text>
              {i < 2 && <line x1={seg.x + 202} y1={151} x2={seg.x + 242} y2={151} className="stroke-slate-500" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />}
            </g>
          ))}
        </Q3DiagramFrame>
      );

    case 'qwen3-backbone':
    default:
      return (
        <Q3DiagramFrame viewBox="0 0 700 290" caption="Figure 5: Qwen3 LLM Backbone — 左：无 Bias + 头内 QK-Norm 注意力；右：128 专家 Top-8 稀疏 MoE 路由">
          {/* Left: QK-Norm */}
          <rect x="20" y="20" width="315" height="250" rx="14" className="fill-sky-50/60 stroke-sky-300 dark:fill-sky-950/20 dark:stroke-sky-800" strokeDasharray="4 3" />
          <text x="177" y="40" textAnchor="middle" className="fill-sky-700 font-mono text-[11px] font-bold dark:fill-sky-300">
            Qwen3VLTextAttention (QK-Norm)
          </text>
          <text x="177" y="256" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            h [B, L, D] → q/k/v_proj (bias=False)
          </text>
          <line x1="110" y1="240" x2="110" y2="210" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />
          <line x1="244" y1="240" x2="244" y2="210" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />

          <rect x="46" y="168" width="128" height="38" rx="8" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.5" />
          <text x="110" y="191" textAnchor="middle" className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-yellow-100">
            q_norm (128d)
          </text>

          <rect x="180" y="168" width="128" height="38" rx="8" className="fill-yellow-100 stroke-yellow-600 dark:fill-yellow-950/60" strokeWidth="1.5" />
          <text x="244" y="191" textAnchor="middle" className="fill-slate-900 font-mono text-[11px] font-bold dark:fill-yellow-100">
            k_norm (128d)
          </text>

          <line x1="110" y1="168" x2="110" y2="140" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />
          <line x1="244" y1="168" x2="244" y2="140" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />
          <rect x="46" y="96" width="262" height="42" rx="9" className="fill-violet-100 stroke-violet-500 dark:fill-violet-950/60" strokeWidth="1.5" />
          <text x="177" y="115" textAnchor="middle" className="fill-violet-900 text-[11px] font-bold dark:fill-violet-100">
            Interleaved M-RoPE + GQA (256K)
          </text>
          <text x="177" y="130" textAnchor="middle" className="fill-violet-700 font-mono text-[9.5px] dark:fill-violet-300">
            防止超长上下文 Q·K 注意力熵坍塌
          </text>

          {/* Right: Sparse MoE */}
          <rect x="355" y="20" width="325" height="250" rx="14" className="fill-indigo-50/60 stroke-indigo-300 dark:fill-indigo-950/20 dark:stroke-indigo-800" strokeDasharray="4 3" />
          <text x="517" y="40" textAnchor="middle" className="fill-indigo-700 font-mono text-[11px] font-bold dark:fill-indigo-300">
            Qwen3VLMoeSparseMoeBlock (128E / Top-8)
          </text>
          <text x="517" y="256" textAnchor="middle" className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200">
            Token x [1, D]
          </text>
          <line x1="517" y1="240" x2="517" y2="212" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />

          <rect x="405" y="172" width="224" height="38" rx="8" className="fill-indigo-100 stroke-indigo-500 dark:fill-indigo-950/60" strokeWidth="1.5" />
          <text x="517" y="195" textAnchor="middle" className="fill-indigo-900 font-mono text-[10.5px] font-bold dark:fill-indigo-100">
            Router Gate → Top-8 + Softmax 归一
          </text>

          <line x1="440" y1="172" x2="440" y2="142" className="stroke-indigo-500" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />
          <line x1="517" y1="172" x2="517" y2="142" className="stroke-indigo-500" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />
          <line x1="594" y1="172" x2="594" y2="142" className="stroke-indigo-500" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />

          {[
            { x: 376, label: 'Expert #12', active: true },
            { x: 472, label: 'Expert #57', active: true },
            { x: 568, label: '... (共8/128)', active: false },
          ].map((ex) => (
            <g key={ex.label}>
              <rect
                x={ex.x}
                y={104}
                width={88}
                height={34}
                rx="7"
                className={
                  ex.active
                    ? 'fill-emerald-100 stroke-emerald-500 dark:fill-emerald-950/60'
                    : 'fill-slate-100 stroke-slate-400 dark:fill-slate-800'
                }
                strokeWidth="1.4"
              />
              <text x={ex.x + 44} y={125} textAnchor="middle" className="fill-slate-900 font-mono text-[9.5px] font-bold dark:fill-slate-100">
                {ex.label}
              </text>
            </g>
          ))}

          <line x1="517" y1="104" x2="517" y2="74" className="stroke-slate-600 dark:stroke-slate-300" strokeWidth="1.5" markerEnd="url(#q3m-arr)" />
          <text x="517" y="64" textAnchor="middle" className="fill-emerald-700 font-mono text-[11px] font-bold dark:fill-emerald-300">
            Σ w_i · Expert_i(x) (仅激活 6.25% 专家)
          </text>
        </Q3DiagramFrame>
      );
  }
};
