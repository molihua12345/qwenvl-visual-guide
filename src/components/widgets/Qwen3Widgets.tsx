import React, { useState } from 'react';
import { smartResize } from '../../data/qwen2vlSpecs';

/**
 * Qwen3 Widget 1: Patch14 (Qwen2) vs Patch16 (Qwen3) Token Budget Comparator
 */
export const Qwen3Patch16Widget: React.FC = () => {
  const [w, setW] = useState(1024);
  const [h, setH] = useState(768);

  const q2 = smartResize(h, w, 28);
  const q3 = smartResize(h, w, 32, 65536, 16777216);
  const q2Tokens = (q2.hBar / 28) * (q2.wBar / 28);
  const q3Tokens = (q3.hBar / 32) * (q3.wBar / 32);
  const savedPct = ((q2Tokens - q3Tokens) / Math.max(q2Tokens, 1)) * 100;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold">
            <span>图像宽度 W</span>
            <span className="font-mono text-violet-600">{w} px</span>
          </div>
          <input type="range" min={320} max={1920} step={32} value={w} onChange={(e) => setW(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold">
            <span>图像高度 H</span>
            <span className="font-mono text-violet-600">{h} px</span>
          </div>
          <input type="range" min={320} max={1080} step={32} value={h} onChange={(e) => setH(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
      </div>

      <div className="grid gap-3 font-mono text-xs sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="text-[10px] text-slate-400">Qwen2-VL (patch=14, 对齐28)</div>
          <div className="mt-1 text-lg font-extrabold text-slate-700 dark:text-slate-200">{q2Tokens} Tokens</div>
          <div className="text-[10px] text-slate-500">缩放至 {q2.wBar}×{q2.hBar}</div>
        </div>
        <div className="rounded-xl border border-violet-300 bg-violet-50/70 p-3.5 dark:border-violet-500/40 dark:bg-violet-950/40">
          <div className="text-[10px] text-violet-600 dark:text-violet-300">Qwen3-VL (patch=16, 对齐32)</div>
          <div className="mt-1 text-lg font-extrabold text-violet-700 dark:text-violet-300">{q3Tokens} Tokens</div>
          <div className="text-[10px] text-violet-600/80 dark:text-violet-300/80">缩放至 {q3.wBar}×{q3.hBar}</div>
        </div>
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5 dark:border-emerald-500/40 dark:bg-emerald-950/40">
          <div className="text-[10px] text-emerald-700 dark:text-emerald-300">序列压缩红利</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
            −{savedPct.toFixed(1)}%
          </div>
          <div className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80">
            LLM 注意力算力省 ~{(100 - Math.pow(1 - savedPct / 100, 2) * 100).toFixed(0)}%！
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Qwen3 Widget 2: DeepStack Multi-Level Visual Injection Simulator
 */
export const DeepStackWidget: React.FC = () => {
  const [enabled, setEnabled] = useState([true, true, true]);
  const taps = [
    {
      idx: 0,
      vitLayer: 'ViT Layer 8 (浅层)',
      llmLayer: 'LLM Layer 0',
      gain: '锐利边缘 / 小字 OCR / 细微遮挡边界',
      color: 'amber',
    },
    {
      idx: 1,
      vitLayer: 'ViT Layer 16 (中层)',
      llmLayer: 'LLM Layer 1',
      gain: '物体局部部件 / 杯口把手 / 键盘细节',
      color: 'fuchsia',
    },
    {
      idx: 2,
      vitLayer: 'ViT Layer 24 (深层)',
      llmLayer: 'LLM Layer 2',
      gain: '全局空间布局 / 物体间三维透视关系',
      color: 'violet',
    },
  ];

  const toggle = (i: number) => {
    const next = [...enabled];
    next[i] = !next[i];
    setEnabled(next);
  };

  const activeCount = enabled.filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">点击开关模拟消融实验（Ablation），观察 DeepStack 多层注入如何做到「0 额外序列长度」：</span>
        <span className="rounded-full bg-fuchsia-500/15 px-3 py-1 font-mono font-bold text-fuchsia-700 dark:text-fuchsia-300">
          已启用 {activeCount} / 3 路注入 · 额外序列长度 = 0！
        </span>
      </div>

      <div className="space-y-2.5">
        {taps.map((t) => {
          const on = enabled[t.idx];
          return (
            <button
              key={t.idx}
              onClick={() => toggle(t.idx)}
              className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
                on
                  ? 'border-fuchsia-400 bg-fuchsia-50/70 dark:border-fuchsia-500/50 dark:bg-fuchsia-950/30'
                  : 'border-slate-200 bg-slate-50 opacity-55 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className={`rounded-md px-2 py-1 font-bold ${on ? 'bg-fuchsia-600 text-white' : 'bg-slate-300 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                  {on ? 'ON' : 'OFF'}
                </span>
                <span className="font-bold">{t.vitLayer}</span>
                <span className="text-fuchsia-500">→ Merger #{t.idx} →</span>
                <span className="font-bold text-sky-700 dark:text-sky-300">{t.llmLayer} (h[vis] += ds)</span>
              </div>
              <span className="text-xs text-slate-600 dark:text-slate-300">{t.gain}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Qwen3 Widget 3: 64-Pair Frequency Spectrum Visualizer (Blocked vs Interleaved M-RoPE)
 */
export const InterleavedMRoPEWidget: React.FC = () => {
  const [hoveredPair, setHoveredPair] = useState<number>(3);

  const q2Axis = (i: number) => (i < 16 ? 'T' : i < 40 ? 'H' : 'W');
  const q3Axis = (i: number) => (i >= 60 ? 'T' : i % 3 === 0 ? 'T' : i % 3 === 1 ? 'H' : 'W');
  const colorOf = (ax: string) =>
    ax === 'T' ? 'bg-rose-500' : ax === 'H' ? 'bg-amber-500' : 'bg-sky-500';

  const freqQ3 = 1 / Math.pow(5000000, (2 * hoveredPair) / 128);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">悬停或点击下方任意频率对（Pair #0 高频 → Pair #63 低频），对比两代排布差异：</span>
        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-rose-500" /> T 时间</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-amber-500" /> H 高度</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-sky-500" /> W 宽度</span>
        </div>
      </div>

      {/* Qwen2-VL Blocked */}
      <div className="space-y-1">
        <div className="flex justify-between font-mono text-[11px] text-slate-500">
          <span>Qwen2-VL 分块 [16, 24, 24]（T 全在高频，W 全在低频）</span>
          <span>Pair #{hoveredPair} → {q2Axis(hoveredPair)}</span>
        </div>
        <div className="grid grid-cols-32 gap-0.5 sm:grid-cols-64">
          {Array.from({ length: 64 }).map((_, i) => (
            <button
              key={`q2-${i}`}
              onMouseEnter={() => setHoveredPair(i)}
              onClick={() => setHoveredPair(i)}
              className={`h-7 rounded-[2px] transition ${colorOf(q2Axis(i))} ${
                hoveredPair === i ? 'scale-y-125 ring-2 ring-slate-900 dark:ring-white' : 'opacity-85 hover:opacity-100'
              }`}
              title={`Qwen2 Pair #${i}: ${q2Axis(i)}`}
            />
          ))}
        </div>
      </div>

      {/* Qwen3-VL Interleaved */}
      <div className="space-y-1">
        <div className="flex justify-between font-mono text-[11px] font-bold text-violet-700 dark:text-violet-300">
          <span>Qwen3-VL 交错 [24, 20, 20]（前 60 对 T-H-W 交错，末 4 对归 T）</span>
          <span>Pair #{hoveredPair} → {q3Axis(hoveredPair)}</span>
        </div>
        <div className="grid grid-cols-32 gap-0.5 sm:grid-cols-64">
          {Array.from({ length: 64 }).map((_, i) => (
            <button
              key={`q3-${i}`}
              onMouseEnter={() => setHoveredPair(i)}
              onClick={() => setHoveredPair(i)}
              className={`h-7 rounded-[2px] transition ${colorOf(q3Axis(i))} ${
                hoveredPair === i ? 'scale-y-125 ring-2 ring-slate-900 dark:ring-white' : 'opacity-90 hover:opacity-100'
              }`}
              title={`Qwen3 Pair #${i}: ${q3Axis(i)}`}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-slate-100 px-4 py-2.5 font-mono text-xs dark:bg-slate-900">
        当前查看 <strong>Pair #{hoveredPair}</strong>（对应 head_dim 第 {hoveredPair * 2} &amp; {hoveredPair * 2 + 1} 维）：
        Qwen3 逆频率 ω = <strong>{freqQ3.toExponential(2)}</strong>（base = 5,000,000） ·
        Qwen2 分配给 <strong>{q2Axis(hoveredPair)}</strong>，Qwen3 分配给 <strong className="text-violet-600 dark:text-violet-400">{q3Axis(hoveredPair)}</strong>。
      </div>
    </div>
  );
};

/**
 * Qwen3 Widget 4: Text-Timestamp Alignment Video Timeline
 */
export const TimestampAlignmentWidget: React.FC = () => {
  const [fps, setFps] = useState(2);
  const [seconds, setSeconds] = useState(4);
  const totalFrames = fps * seconds;
  const numBlocks = Math.ceil(totalFrames / 2);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold">
            <span>视频采样帧率 (FPS)</span>
            <span className="font-mono text-violet-600">{fps} fps</span>
          </div>
          <input type="range" min={1} max={4} step={1} value={fps} onChange={(e) => setFps(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold">
            <span>视频时长</span>
            <span className="font-mono text-violet-600">{seconds} 秒 ({totalFrames} 帧 → {numBlocks} 个时间块)</span>
          </div>
          <input type="range" min={2} max={6} step={1} value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} className="w-full accent-violet-600" />
        </label>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-900/70">
        {Array.from({ length: Math.min(numBlocks, 8) }).map((_, i) => {
          const tSec = ((i * 2) / fps).toFixed(1);
          return (
            <div key={i} className="flex items-center gap-1 rounded-lg border border-violet-300 bg-white p-1.5 shadow-xs dark:border-violet-700 dark:bg-slate-950">
              <span className="rounded bg-violet-600 px-1.5 py-0.5 font-bold text-white">&lt;{tSec}s&gt;</span>
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                &lt;v_s&gt;Block#{i}&lt;v_e&gt;
              </span>
            </div>
          );
        })}
        {numBlocks > 8 && <span className="self-center text-slate-400">... 共 {numBlocks} 段</span>}
      </div>
    </div>
  );
};

/**
 * Qwen3 Widget 5: 128-Expert Top-8 Sparse MoE Router Simulator
 */
export const Qwen3MoERouterWidget: React.FC = () => {
  const [tokenType, setTokenType] = useState<'spatial' | 'ocr' | 'code'>('spatial');

  const routedMap: Record<string, { desc: string; active: number[]; weights: number[] }> = {
    spatial: {
      desc: '空间推理 Token（如「红杯子在左前方」）：路由门控精准激活 8 个擅长几何方位与跨模态对齐的专家',
      active: [3, 14, 29, 41, 68, 82, 105, 119],
      weights: [0.22, 0.17, 0.14, 0.12, 0.11, 0.09, 0.08, 0.07],
    },
    ocr: {
      desc: '文档 OCR Token（如表格数字与细小文字）：切换激活另一组擅长字符纹理与版面结构的 8 个专家',
      active: [7, 19, 33, 52, 64, 77, 94, 121],
      weights: [0.24, 0.18, 0.13, 0.11, 0.10, 0.09, 0.08, 0.07],
    },
    code: {
      desc: '视觉编程 Token（如截图转 HTML/CSS）：路由至代码逻辑与布局结构专家组',
      active: [1, 11, 25, 48, 73, 89, 102, 126],
      weights: [0.21, 0.19, 0.15, 0.12, 0.10, 0.09, 0.08, 0.06],
    },
  };

  const cur = routedMap[tokenType];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">切换当前进入 MoE 层的 Token 类型（128 专家中仅激活 Top-8，占比 6.25%）：</span>
        <div className="flex gap-1.5">
          {[
            { id: 'spatial', label: '空间推理 Token' },
            { id: 'ocr', label: '细粒度 OCR Token' },
            { id: 'code', label: '视觉编程 Token' },
          ].map((b) => (
            <button
              key={b.id}
              onClick={() => setTokenType(b.id as 'spatial' | 'ocr' | 'code')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                tokenType === b.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-300">{cur.desc}</p>

      {/* 128 Expert Grid (16x8) */}
      <div className="grid grid-cols-16 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/70">
        {Array.from({ length: 128 }).map((_, i) => {
          const pos = cur.active.indexOf(i);
          const isOn = pos !== -1;
          return (
            <div
              key={i}
              className={`flex h-6 items-center justify-center rounded font-mono text-[9px] font-bold transition ${
                isOn
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'bg-slate-200/70 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
              }`}
              title={isOn ? `Expert #${i}: 激活权重 ${cur.weights[pos]}` : `Expert #${i}: 休眠 (0 算力)`}
            >
              {isOn ? `E${i}` : ''}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
        {cur.active.map((eId, idx) => (
          <span key={eId} className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
            E{eId}: {(cur.weights[idx] * 100).toFixed(0)}%
          </span>
        ))}
      </div>
    </div>
  );
};
