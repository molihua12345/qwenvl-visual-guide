import React, { useState } from 'react';

/**
 * Widget 2: Tokenizer & Special Vision Placeholder Visualizer
 */
export const TokenizerWidget: React.FC = () => {
  const [nVis, setNVis] = useState(4);
  const [hovered, setHovered] = useState<number | null>(null);

  const tokens = [
    { text: '<|im_start|>', id: 151644, type: 'special' },
    { text: 'user', id: 872, type: 'text' },
    { text: '<|vision_start|>', id: 151652, type: 'vision-special' },
    ...Array.from({ length: nVis }).map((_, i) => ({
      text: `<|image_pad|> #${i + 1}`,
      id: 151655,
      type: 'vision-pad',
    })),
    { text: '<|vision_end|>', id: 151653, type: 'vision-special' },
    { text: '红杯子', id: 104321, type: 'text' },
    { text: '在', id: 18493, type: 'text' },
    { text: '笔记本', id: 105812, type: 'text' },
    { text: '的哪边？', id: 99812, type: 'text' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">模拟合并后视觉 Token 数量 (llm_grid_h × llm_grid_w)：</span>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={2}
            max={12}
            step={2}
            value={nVis}
            onChange={(e) => setNVis(Number(e.target.value))}
            className="w-32 accent-sky-500"
          />
          <span className="font-mono font-bold text-violet-600">{nVis} 个占位符</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        {tokens.map((tok, i) => {
          const style =
            tok.type === 'vision-pad'
              ? 'border-amber-400 bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
              : tok.type === 'vision-special'
                ? 'border-violet-400 bg-violet-100 text-violet-900 dark:bg-violet-950/60 dark:text-violet-200'
                : tok.type === 'special'
                  ? 'border-slate-400 bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                  : 'border-sky-300 bg-sky-100 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200';
          return (
            <button
              key={i}
              onMouseEnter={() => setHovered(i)}
              onClick={() => setHovered(i)}
              className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition hover:scale-105 ${style}`}
            >
              <div>{tok.text}</div>
              <div className="text-[9px] opacity-75">id={tok.id}</div>
            </button>
          );
        })}
      </div>

      <div className="text-xs text-slate-500 dark:text-slate-400">
        {hovered !== null && tokens[hovered] ? (
          <span>
            当前选中第 <strong className="font-mono">{hovered}</strong> 个 Token：
            <code className="mx-1 rounded bg-slate-100 px-1.5 py-0.5 dark:bg-slate-800">
              {tokens[hovered].text}
            </code>
            (Token ID = <strong className="font-mono">{tokens[hovered].id}</strong>)。
            {tokens[hovered].type === 'vision-pad' &&
              ' 注意：所有 <|image_pad|> 共享同一个 ID 151655，它们只是「占坑符号」，下一步会被真实视觉特征覆盖！'}
          </span>
        ) : (
          '悬停或点击上方任意 Token 查看其真实 Qwen2-VL 词表 ID。'
        )}
      </div>
    </div>
  );
};

/**
 * Widget 6: Multimodal Masked Scatter Fusion
 */
export const MultimodalFusionWidget: React.FC = () => {
  const [scattered, setScattered] = useState(false);

  const slots = [
    { label: '<|vision_start|>', isImg: false, vec: 'E[151652]' },
    { label: '<|image_pad|>', isImg: true, vec: 'E[151655]', visVec: 'Vis[0,0] (桌面)' },
    { label: '<|image_pad|>', isImg: true, vec: 'E[151655]', visVec: 'Vis[0,1] (笔记本)' },
    { label: '<|image_pad|>', isImg: true, vec: 'E[151655]', visVec: 'Vis[1,0] (红杯子)' },
    { label: '<|image_pad|>', isImg: true, vec: 'E[151655]', visVec: 'Vis[1,1] (桌角)' },
    { label: '<|vision_end|>', isImg: false, vec: 'E[151653]' },
    { label: '红杯子', isImg: false, vec: 'E[104321]' },
    { label: '在哪边?', isImg: false, vec: 'E[99812]' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold">点击切换执行 <code>inputs_embeds.masked_scatter_(image_mask, image_embeds)</code>：</span>
        <button
          onClick={() => setScattered(!scattered)}
          className={`rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition ${
            scattered ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-violet-600 hover:bg-violet-700'
          }`}
        >
          {scattered ? '✓ 已完成 masked_scatter（点击复位）' : '▶ 执行 masked_scatter 注入视觉特征'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {slots.map((s, idx) => {
          const replaced = scattered && s.isImg;
          return (
            <div
              key={idx}
              className={`rounded-xl border p-3 text-center transition-all duration-300 ${
                replaced
                  ? 'scale-[1.02] border-amber-500 bg-amber-100 shadow-sm dark:bg-amber-950/60'
                  : s.isImg
                    ? 'border-dashed border-violet-400 bg-violet-50/70 dark:bg-violet-950/30'
                    : 'border-sky-300 bg-sky-50/70 dark:bg-sky-950/30'
              }`}
            >
              <div className="font-mono text-[10px] text-slate-400">pos {idx}</div>
              <div className="mt-0.5 text-xs font-bold">{s.label}</div>
              <div
                className={`mt-1.5 rounded px-1.5 py-1 font-mono text-[10px] font-semibold ${
                  replaced
                    ? 'bg-amber-500 text-white'
                    : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {replaced ? s.visVec : s.vec}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Widget 7: M-RoPE 3D Coordinate & [16, 24, 24] Section Explorer
 */
export const MRoPEWidget: React.FC = () => {
  const [isVideo, setIsVideo] = useState(false);
  const [selectedIdx, setSelectedIdx] = useState(5);

  // Small concrete sequence: 2 text prefix + vision (T=1 or 2, H=2, W=2) + 2 text suffix
  const sequence = isVideo
    ? [
        { label: 'user', kind: 'text', t: 0, h: 0, w: 0 },
        { label: '<v_s>', kind: 'text', t: 1, h: 1, w: 1 },
        // Frame block 0 (t=2)
        { label: 'F0(0,0)', kind: 'vis', t: 2, h: 2, w: 2 },
        { label: 'F0(0,1)', kind: 'vis', t: 2, h: 2, w: 3 },
        { label: 'F0(1,0)', kind: 'vis', t: 2, h: 3, w: 2 },
        { label: 'F0(1,1)', kind: 'vis', t: 2, h: 3, w: 3 },
        // Frame block 1 (t=3)
        { label: 'F1(0,0)', kind: 'vis', t: 3, h: 2, w: 2 },
        { label: 'F1(0,1)', kind: 'vis', t: 3, h: 2, w: 3 },
        { label: 'F1(1,0)', kind: 'vis', t: 3, h: 3, w: 2 },
        { label: 'F1(1,1)', kind: 'vis', t: 3, h: 3, w: 3 },
        { label: '<v_e>', kind: 'text', t: 4, h: 4, w: 4 },
        { label: '红杯子?', kind: 'text', t: 5, h: 5, w: 5 },
      ]
    : [
        { label: 'user', kind: 'text', t: 0, h: 0, w: 0 },
        { label: '<v_s>', kind: 'text', t: 1, h: 1, w: 1 },
        { label: 'Img(0,0)', kind: 'vis', t: 2, h: 2, w: 2 },
        { label: 'Img(0,1)', kind: 'vis', t: 2, h: 2, w: 3 },
        { label: 'Img(1,0)', kind: 'vis', t: 2, h: 3, w: 2 },
        { label: 'Img(1,1)', kind: 'vis', t: 2, h: 3, w: 3 },
        { label: '<v_e>', kind: 'text', t: 4, h: 4, w: 4 },
        { label: '红杯子?', kind: 'text', t: 5, h: 5, w: 5 },
      ];

  const safeIdx = Math.min(selectedIdx, sequence.length - 1);
  const tok = sequence[safeIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">点击序列中的任意 Token，观察其 (T, H, W) 三维位置 ID：</span>
        <div className="flex gap-1.5">
          <button
            onClick={() => setIsVideo(false)}
            className={`rounded-lg px-3 py-1 text-xs font-semibold ${
              !isVideo ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            单图 (T 恒定)
          </button>
          <button
            onClick={() => setIsVideo(true)}
            className={`rounded-lg px-3 py-1 text-xs font-semibold ${
              isVideo ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
            }`}
          >
            视频 (T 递增)
          </button>
        </div>
      </div>

      {/* Token strip */}
      <div className="flex flex-wrap gap-1.5">
        {sequence.map((item, idx) => (
          <button
            key={idx}
            onClick={() => setSelectedIdx(idx)}
            className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] transition ${
              idx === safeIdx
                ? 'border-violet-600 bg-violet-600 font-bold text-white shadow-sm'
                : item.kind === 'vis'
                  ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200'
                  : 'border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-700 dark:bg-sky-950/40 dark:text-sky-200'
            }`}
          >
            <div>{item.label}</div>
            <div className="text-[9px] opacity-80">
              ({item.t},{item.h},{item.w})
            </div>
          </button>
        ))}
      </div>

      {/* 128-dim head_dim allocation bar */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span>
            Token <strong className="font-mono">{tok.label}</strong> 的 128 维 <code>head_dim</code> 频段分配（64 组旋转对）：
          </span>
          <span className="font-mono font-bold text-violet-600 dark:text-violet-400">
            (T={tok.t}, H={tok.h}, W={tok.w})
          </span>
        </div>
        <div className="flex h-10 w-full overflow-hidden rounded-lg font-mono text-xs font-bold text-white">
          <div
            style={{ width: '25%' }}
            className="flex items-center justify-center bg-rose-500"
            title="Temporal: 16 pairs = 32 dims"
          >
            T={tok.t} (16对/32维)
          </div>
          <div
            style={{ width: '37.5%' }}
            className="flex items-center justify-center bg-amber-500"
            title="Height: 24 pairs = 48 dims"
          >
            H={tok.h} (24对/48维)
          </div>
          <div
            style={{ width: '37.5%' }}
            className="flex items-center justify-center bg-sky-500"
            title="Width: 24 pairs = 48 dims"
          >
            W={tok.w} (24对/48维)
          </div>
        </div>
        <p className="mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
          注意看视觉块结束后的 <code className="font-mono">&lt;v_e&gt;</code>：它的位置 ID 是 <code>max(T,H,W) + 1 = 4</code>，而不是序列长度 <code>{sequence.length - 2}</code>！这让 M-RoPE 天然节省位置预算并支持更长图文上下文。
        </p>
      </div>
    </div>
  );
};

/**
 * Widget 8: RMSNorm Calculator
 */
export const RMSNormWidget: React.FC = () => {
  const [vals, setVals] = useState([2.0, -1.0, 0.5, 3.0]);
  const eps = 1e-6;
  const meanSq = vals.reduce((acc, v) => acc + v * v, 0) / vals.length;
  const rms = Math.sqrt(meanSq + eps);
  const normVals = vals.map((v) => v / rms);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-4">
        {vals.map((v, i) => (
          <label key={i} className="space-y-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-900/70">
            <div className="flex justify-between font-mono font-semibold">
              <span>x[{i}]</span>
              <span className="text-sky-600">{v.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-5}
              max={5}
              step={0.5}
              value={v}
              onChange={(e) => {
                const next = [...vals];
                next[i] = Number(e.target.value);
                setVals(next);
              }}
              className="w-full accent-sky-500"
            />
          </label>
        ))}
      </div>

      <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div>
          <div className="text-[10px] text-slate-400">均方值 mean(x²)</div>
          <div className="mt-1 text-base font-bold text-slate-800 dark:text-slate-100">{meanSq.toFixed(3)}</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">RMS = √(mean(x²) + ε)</div>
          <div className="mt-1 text-base font-bold text-indigo-600 dark:text-indigo-400">{rms.toFixed(3)}</div>
        </div>
        <div>
          <div className="text-[10px] text-slate-400">归一化输出 x / RMS (假设 γ=1)</div>
          <div className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            [{normVals.map((n) => n.toFixed(2)).join(', ')}]
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Widget 9: GQA Head Sharing & Causal Mask Visualizer
 */
export const GQAAttentionWidget: React.FC = () => {
  const [selectedKV, setSelectedKV] = useState(0);
  // Qwen2-VL-7B: 28 Q heads, 4 KV heads (7 Q heads per KV head)
  const kvHeads = [0, 1, 2, 3];
  const maskTokens = ['<v_s>', '红杯', '电脑', '<v_e>', '左前方'];

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-3">
        <div className="text-xs font-semibold">
          Qwen2-VL-7B 分组查询注意力（28 Q / 4 KV，7:1 共享）：点击任意 KV 头高亮其服务的 7 个 Q 头
        </div>
        <div className="grid grid-cols-4 gap-2">
          {kvHeads.map((kv) => (
            <button
              key={kv}
              onClick={() => setSelectedKV(kv)}
              className={`rounded-xl border py-2 font-mono text-xs font-bold transition ${
                selectedKV === kv
                  ? 'border-sky-500 bg-sky-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              KV #{kv}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: 28 }).map((_, qIdx) => {
            const owner = Math.floor(qIdx / 7);
            const active = owner === selectedKV;
            return (
              <div
                key={qIdx}
                className={`rounded py-1.5 text-center font-mono text-[10px] font-semibold transition ${
                  active
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-400 dark:bg-slate-800'
                }`}
              >
                Q{qIdx}
              </div>
            );
          })}
        </div>
        <p className="text-[11px] text-slate-500">
          相比传统 MHA（28 KV 头），GQA 将 KV Cache 显存直接压缩为 <strong>1/7（节省 85.7%）</strong>！
        </p>
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold">因果注意力掩码（下三角可见，上三角 −∞ 屏蔽）：</div>
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
          <table className="w-full text-center font-mono text-[10px]">
            <thead>
              <tr>
                <th className="p-1 text-slate-400">Q \ K</th>
                {maskTokens.map((t) => (
                  <th key={t} className="p-1 font-semibold">
                    {t}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {maskTokens.map((rowTok, r) => (
                <tr key={rowTok}>
                  <td className="p-1 font-semibold">{rowTok}</td>
                  {maskTokens.map((_, c) => {
                    const visible = c <= r;
                    return (
                      <td key={c} className="p-1">
                        <span
                          className={`inline-block w-full rounded py-1 ${
                            visible
                              ? 'bg-emerald-500/20 font-bold text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-200/70 text-slate-400 dark:bg-slate-800'
                          }`}
                        >
                          {visible ? '✓' : '−∞'}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/**
 * Widget 10: SwiGLU + Softmax Temperature Decoding Simulator
 */
export const SwiGLUDecodeWidget: React.FC = () => {
  const [temp, setTemp] = useState(0.7);
  const candidates = [
    { token: '左前方', logit: 9.4 },
    { token: '左边', logit: 7.8 },
    { token: '前方', logit: 6.9 },
    { token: '右后方', logit: 2.1 },
    { token: '上方', logit: 1.4 },
  ];

  const scaled = candidates.map((c) => Math.exp(c.logit / Math.max(temp, 0.1)));
  const sum = scaled.reduce((a, b) => a + b, 0);
  const probs = scaled.map((s) => (s / sum) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">
          调节采样温度 Temperature（观察 LM Head 输出 Logits 经 Softmax 后的概率分布）：
        </span>
        <div className="flex items-center gap-2">
          <input
            type="range"
            min={0.1}
            max={2.0}
            step={0.1}
            value={temp}
            onChange={(e) => setTemp(Number(e.target.value))}
            className="w-36 accent-indigo-600"
          />
          <span className="font-mono font-bold text-indigo-600">T = {temp.toFixed(1)}</span>
        </div>
      </div>

      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        {candidates.map((c, i) => (
          <div key={c.token} className="space-y-1">
            <div className="flex justify-between font-mono text-xs">
              <span>
                <strong>「{c.token}」</strong>{' '}
                <span className="text-slate-400">(logit = {c.logit})</span>
              </span>
              <span className="font-bold text-indigo-600 dark:text-indigo-400">
                {probs[i].toFixed(1)}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-200 ${
                  i === 0 ? 'bg-emerald-500' : 'bg-sky-500/80'
                }`}
                style={{ width: `${Math.max(probs[i], 1)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
