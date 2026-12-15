import React, { useEffect, useState } from 'react';
import { smartResize } from '../../data/qwen2vlSpecs';

/**
 * Widget 1: Smart Resize & 2x2 Patchify Order Explorer
 */
export const DynamicResolutionWidget: React.FC = () => {
  const [w, setW] = useState(224);
  const [h, setH] = useState(168);
  const [hoverBlock, setHoverBlock] = useState<number | null>(0);

  const { hBar, wBar } = smartResize(h, w, 28, 3136, 12845056);
  const gridH = hBar / 14;
  const gridW = wBar / 14;
  const mergeH = gridH / 2;
  const mergeW = gridW / 2;

  // Cap rendered grid cells for clean visualization
  const dispMergeH = Math.min(mergeH, 6);
  const dispMergeW = Math.min(mergeW, 8);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>原始宽度 W</span>
            <span className="font-mono text-amber-600">{w} px → 对齐后 {wBar} px</span>
          </div>
          <input
            type="range"
            min={84}
            max={448}
            step={14}
            value={w}
            onChange={(e) => setW(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>
        <label className="space-y-1.5 text-xs">
          <div className="flex justify-between font-semibold">
            <span>原始高度 H</span>
            <span className="font-mono text-amber-600">{h} px → 对齐后 {hBar} px</span>
          </div>
          <input
            type="range"
            min={84}
            max={336}
            step={14}
            value={h}
            onChange={(e) => setH(Number(e.target.value))}
            className="w-full accent-amber-500"
          />
        </label>
      </div>

      <div className="grid gap-2 text-center font-mono text-xs sm:grid-cols-3">
        <div className="rounded-xl bg-amber-50 p-2.5 dark:bg-amber-950/40">
          <div className="text-[10px] text-slate-500">14×14 网格 (grid_h × grid_w)</div>
          <div className="font-bold text-amber-700 dark:text-amber-300">
            {gridH} × {gridW} = {gridH * gridW} Patches
          </div>
        </div>
        <div className="rounded-xl bg-violet-50 p-2.5 dark:bg-violet-950/40">
          <div className="text-[10px] text-slate-500">28×28 合并大块 (merge 2×2)</div>
          <div className="font-bold text-violet-700 dark:text-violet-300">
            {mergeH} × {mergeW} = {mergeH * mergeW} 视觉 Tokens
          </div>
        </div>
        <div className="rounded-xl bg-slate-100 p-2.5 dark:bg-slate-900">
          <div className="text-[10px] text-slate-500">长宽比变化</div>
          <div className="font-bold">
            {(w / h).toFixed(2)} → {(wBar / hBar).toFixed(2)}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-2 text-xs text-slate-500">
          悬停或点击任意 <strong>28×28 合并大块</strong>，观察 <code>patchify()</code> 如何把同一 2×2 邻域的 4 个 14×14 Patch 排成连续序号（方便后续 PatchMerger 直接 <code>.view(-1, 5120)</code>）：
        </div>
        <div
          className="mx-auto grid gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${dispMergeW}, minmax(0, 1fr))`,
            maxWidth: `${dispMergeW * 74}px`,
          }}
        >
          {Array.from({ length: dispMergeH * dispMergeW }).map((_, bIdx) => {
            const base = bIdx * 4;
            const active = hoverBlock === bIdx;
            return (
              <div
                key={bIdx}
                onMouseEnter={() => setHoverBlock(bIdx)}
                onClick={() => setHoverBlock(bIdx)}
                className={`cursor-pointer rounded-lg border p-1 transition ${
                  active
                    ? 'border-violet-500 bg-violet-100 shadow-sm dark:bg-violet-900/40'
                    : 'border-amber-300/70 bg-white dark:border-slate-700 dark:bg-slate-800'
                }`}
              >
                <div className="grid grid-cols-2 gap-0.5 text-center font-mono text-[9px]">
                  {[0, 1, 2, 3].map((sub) => (
                    <span
                      key={sub}
                      className={`rounded py-0.5 ${
                        active
                          ? 'bg-violet-600 font-bold text-white'
                          : 'bg-amber-100/80 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200'
                      }`}
                    >
                      #{base + sub}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {hoverBlock !== null && (
          <div className="mt-3 text-center font-mono text-xs text-violet-700 dark:text-violet-300">
            大块 Block #{hoverBlock} 包含连续 Patch [{hoverBlock * 4}, {hoverBlock * 4 + 1}, {hoverBlock * 4 + 2}, {hoverBlock * 4 + 3}] → 经 PatchMerger 合并为 1 个 LLM 视觉 Token！
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Widget 3: Animated 3D Conv on Image Flowchart + 2x2x2 Mini-Cube Calculator
 */
export const PatchEmbedWidget: React.FC = () => {
  const [tab, setTab] = useState<'flow' | 'calc'>('flow');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVideo, setIsVideo] = useState(false);
  // 3 rows x 4 cols = 12 patches for clean animated walkthrough
  const rows = 3;
  const cols = 4;
  const totalPatches = rows * cols;
  const [activePatch, setActivePatch] = useState(0);

  useEffect(() => {
    if (tab !== 'flow' || !isPlaying) return;
    const id = setInterval(() => {
      setActivePatch((p) => (p + 1) % totalPatches);
    }, 1150);
    return () => clearInterval(id);
  }, [tab, isPlaying, totalPatches]);

  const curRow = Math.floor(activePatch / cols);
  const curCol = activePatch % cols;

  // Mini semantic tags for the 3x4 desk scene
  const patchLabels = [
    '背景墙', '背景墙', '笔记本顶', '笔记本顶',
    '桌面左', '桌面中', '笔记本屏', '笔记本屏',
    '红杯子!', '红杯子!', '键盘区', '桌面右',
  ];
  const patchColors = [
    '#cbd5e1', '#cbd5e1', '#64748b', '#475569',
    '#fde68a', '#fde68a', '#38bdf8', '#0ea5e9',
    '#ef4444', '#dc2626', '#94a3b8', '#fcd34d',
  ];

  // --- Tab 2 state: 2x2x2 clickable calculator ---
  const [preset, setPreset] = useState<'video-move' | 'video-static' | 'single-image'>('video-move');
  const [f0, setF0] = useState<number[]>([1, 0, 1, 0]);
  const [f1, setF1] = useState<number[]>([0, 1, 0, 1]);
  const w0 = [1, 0, 1, 0];
  const w1 = [0, 1, 0, 1];

  const applyPreset = (p: 'video-move' | 'video-static' | 'single-image') => {
    setPreset(p);
    if (p === 'video-move') {
      setF0([1, 0, 1, 0]);
      setF1([0, 1, 0, 1]);
    } else {
      setF0([1, 0, 1, 0]);
      setF1([1, 0, 1, 0]);
    }
  };

  const togglePixel = (frame: 0 | 1, idx: number) => {
    if (preset === 'single-image') {
      const next = [...f0];
      next[idx] = next[idx] === 1 ? 0 : 1;
      setF0(next);
      setF1(next);
      return;
    }
    if (frame === 0) {
      const next = [...f0];
      next[idx] = next[idx] === 1 ? 0 : 1;
      setF0(next);
    } else {
      const next = [...f1];
      next[idx] = next[idx] === 1 ? 0 : 1;
      setF1(next);
    }
  };

  const sum0 = f0.reduce((acc, v, i) => acc + v * w0[i], 0);
  const sum1 = f1.reduce((acc, v, i) => acc + v * w1[i], 0);
  const total = sum0 + sum1;

  // Coordinates for active cell in SVG
  const cellW = 46;
  const cellH = 38;
  const baseX = 28;
  const baseY = 66;
  const f0X = baseX + curCol * cellW;
  const f0Y = baseY + curRow * cellH;
  // Back frame offset (isometric shift)
  const dx = 22;
  const dy = -18;

  return (
    <div className="space-y-4">
      {/* Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900">
          <button
            onClick={() => setTab('flow')}
            className={`rounded-lg px-3 py-1.5 transition ${
              tab === 'flow'
                ? 'bg-white text-indigo-600 shadow-sm dark:bg-indigo-600 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            动态整图 3D 卷积流程图
          </button>
          <button
            onClick={() => setTab('calc')}
            className={`rounded-lg px-3 py-1.5 transition ${
              tab === 'calc'
                ? 'bg-white text-indigo-600 shadow-sm dark:bg-indigo-600 dark:text-white'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            2×2×2 逐元素手算实验
          </button>
        </div>

        {tab === 'flow' && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsVideo(!isVideo)}
              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 dark:border-amber-600/50 dark:bg-amber-950/50 dark:text-amber-200"
            >
              {isVideo ? '视频模式 (Frame t & t+1)' : '单图模式 (Frame 0 复制成 2 帧)'}
            </button>
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold text-white transition ${
                isPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {isPlaying ? '暂停动画' : '播放动画'}
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setActivePatch((p) => (p + 1) % totalPatches);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              下一步 →
            </button>
          </div>
        )}
      </div>

      {tab === 'flow' ? (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#0b1120]">
            <svg viewBox="0 0 820 265" className="mx-auto h-auto w-full min-w-[680px] select-none">
              <defs>
                <marker id="c3d-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#f59e0b" />
                </marker>
                <marker id="c3d-arrow-indigo" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                  <path d="M 0 1.2 L 9 5 L 0 8.8 z" fill="#6366f1" />
                </marker>
              </defs>

              {/* Stage Titles */}
              <text x="128" y="20" textAnchor="middle" className="fill-amber-600 text-[11px] font-bold dark:fill-amber-400">
                ① 双帧输入图 (T=2, 3×4 网格演示)
              </text>
              <text x="412" y="20" textAnchor="middle" className="fill-indigo-600 text-[11px] font-bold dark:fill-indigo-400">
                ② 3D 卷积核组 (1280 个 2×14×14 核)
              </text>
              <text x="690" y="20" textAnchor="middle" className="fill-emerald-600 text-[11px] font-bold dark:fill-emerald-400">
                ③ 输出视觉序列 [N_patch, 1280]
              </text>

              {/* Back Frame (Frame 1) */}
              <g opacity="0.65">
                <rect
                  x={baseX + dx - 3}
                  y={baseY + dy - 3}
                  width={cols * cellW + 6}
                  height={rows * cellH + 6}
                  rx="6"
                  className="fill-slate-200 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600"
                  strokeDasharray={isVideo ? 'none' : '4 2'}
                />
                {Array.from({ length: totalPatches }).map((_, i) => {
                  const r = Math.floor(i / cols);
                  const c = i % cols;
                  return (
                    <rect
                      key={`b-${i}`}
                      x={baseX + dx + c * cellW + 1}
                      y={baseY + dy + r * cellH + 1}
                      width={cellW - 2}
                      height={cellH - 2}
                      rx="3"
                      fill={patchColors[i]}
                      fillOpacity={isVideo ? 0.55 : 0.4}
                    />
                  );
                })}
                <text x={baseX + dx + cols * cellW + 4} y={baseY + dy + 12} className="fill-slate-500 font-mono text-[9px] font-semibold">
                  {isVideo ? 'Frame t+1' : 'Frame 0(复制)'}
                </text>
              </g>

              {/* Front Frame (Frame 0) - clickable cells */}
              <g>
                <rect
                  x={baseX - 3}
                  y={baseY - 3}
                  width={cols * cellW + 6}
                  height={rows * cellH + 6}
                  rx="6"
                  className="fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600"
                />
                {Array.from({ length: totalPatches }).map((_, i) => {
                  const r = Math.floor(i / cols);
                  const c = i % cols;
                  const x = baseX + c * cellW;
                  const y = baseY + r * cellH;
                  const isActive = i === activePatch;
                  const isDone = i < activePatch;
                  return (
                    <g
                      key={`f-${i}`}
                      onClick={() => {
                        setIsPlaying(false);
                        setActivePatch(i);
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x + 1}
                        y={y + 1}
                        width={cellW - 2}
                        height={cellH - 2}
                        rx="3"
                        fill={patchColors[i]}
                        fillOpacity={isActive ? 0.95 : isDone ? 0.65 : 0.45}
                        stroke={isActive ? '#f59e0b' : '#ffffff'}
                        strokeWidth={isActive ? 2.5 : 1}
                      />
                      <text x={x + cellW / 2} y={y + 15} textAnchor="middle" className="fill-slate-900 font-mono text-[9px] font-bold">
                        #{i}
                      </text>
                      <text x={x + cellW / 2} y={y + 29} textAnchor="middle" className="fill-slate-800 text-[8.5px] font-semibold">
                        {patchLabels[i]}
                      </text>
                    </g>
                  );
                })}
                <text x={baseX} y={baseY + rows * cellH + 18} className="fill-slate-600 font-mono text-[9.5px] font-semibold dark:fill-slate-300">
                  Frame 0 (点击任意块可跳转)
                </text>
              </g>

              {/* 3D Wireframe Cube connecting active patch on Frame 0 and Frame 1 */}
              <g pointerEvents="none">
                {/* Back patch highlight */}
                <rect
                  x={f0X + dx}
                  y={f0Y + dy}
                  width={cellW}
                  height={cellH}
                  rx="3"
                  fill="#f59e0b"
                  fillOpacity="0.25"
                  stroke="#f59e0b"
                  strokeWidth="2"
                />
                {/* Depth edges connecting Front & Back */}
                <line x1={f0X} y1={f0Y} x2={f0X + dx} y2={f0Y + dy} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="3 2" />
                <line x1={f0X + cellW} y1={f0Y} x2={f0X + cellW + dx} y2={f0Y + dy} stroke="#f59e0b" strokeWidth="1.8" />
                <line x1={f0X + cellW} y1={f0Y + cellH} x2={f0X + cellW + dx} y2={f0Y + cellH + dy} stroke="#f59e0b" strokeWidth="1.8" />
                <line x1={f0X} y1={f0Y + cellH} x2={f0X + dx} y2={f0Y + cellH + dy} stroke="#f59e0b" strokeWidth="1.8" strokeDasharray="3 2" />
                {/* Front patch glowing border */}
                <rect
                  x={f0X}
                  y={f0Y}
                  width={cellW}
                  height={cellH}
                  rx="3"
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="2.6"
                />
              </g>

              {/* Animated Arrow: Active 3D Patch -> Conv3d Engine */}
              <path
                d={`M ${f0X + cellW + dx} ${f0Y + cellH / 2 + dy / 2} C 268 ${f0Y + 10}, 272 126, 304 126`}
                fill="none"
                stroke="#f59e0b"
                strokeWidth="2.2"
                className="animate-flow"
                markerEnd="url(#c3d-arrow)"
              />

              {/* Stage 2: 3D Conv Kernel Bank */}
              <g transform="translate(308, 46)">
                <rect
                  x="0"
                  y="0"
                  width="210"
                  height="168"
                  rx="14"
                  className="fill-indigo-50/90 stroke-indigo-400 dark:fill-indigo-950/50 dark:stroke-indigo-500"
                  strokeWidth="1.8"
                />
                <text x="105" y="24" textAnchor="middle" className="fill-indigo-900 font-mono text-[11px] font-bold dark:fill-indigo-200">
                  Patch #{activePatch} ({patchLabels[activePatch]})
                </text>
                <text x="105" y="40" textAnchor="middle" className="fill-slate-500 font-mono text-[9.5px] dark:fill-slate-400">
                  输入立方体: (3, 2, 14, 14) = 1176 维
                </text>

                {/* Stacked filter cards */}
                {[
                  { y: 54, label: 'Kernel #0 (W₀, W₁) → 通道 0' },
                  { y: 84, label: 'Kernel #1 (W₀, W₁) → 通道 1' },
                  { y: 114, label: '... 共 1,280 个 3D 核并行 ...' },
                ].map((k, idx) => (
                  <g key={k.label}>
                    <rect
                      x="14"
                      y={k.y}
                      width="182"
                      height="24"
                      rx="6"
                      className={
                        idx === 2
                          ? 'fill-indigo-100/70 stroke-indigo-300 dark:fill-indigo-900/40 dark:stroke-indigo-700'
                          : 'fill-white stroke-indigo-300 dark:fill-slate-900 dark:stroke-indigo-600'
                      }
                    />
                    <text x="105" y={k.y + 15} textAnchor="middle" className="fill-indigo-800 font-mono text-[9.5px] font-semibold dark:fill-indigo-200">
                      {k.label}
                    </text>
                  </g>
                ))}

                <text x="105" y="156" textAnchor="middle" className="fill-emerald-700 font-mono text-[9.5px] font-bold dark:fill-emerald-300">
                  Σ(I₀⊙W₀) + Σ(I₁⊙W₁) → ℝ^1280
                </text>
              </g>

              {/* Animated Arrow: Conv3d -> Active Row in Output Matrix */}
              <path
                d={`M 518 126 C 554 126, 558 ${48 + activePatch * 16 + 7}, 588 ${48 + activePatch * 16 + 7}`}
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.2"
                className="animate-flow"
                markerEnd="url(#c3d-arrow-indigo)"
              />

              {/* Stage 3: Output Token Matrix [12, 1280] */}
              <g transform="translate(592, 42)">
                <rect
                  x="0"
                  y="0"
                  width="206"
                  height="202"
                  rx="12"
                  className="fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
                  strokeWidth="1.5"
                />
                {Array.from({ length: totalPatches }).map((_, i) => {
                  const isCurrent = i === activePatch;
                  const isFilled = i <= activePatch;
                  const rowY = 6 + i * 16;
                  return (
                    <g key={`row-${i}`}>
                      <rect
                        x="8"
                        y={rowY}
                        width="190"
                        height="13"
                        rx="3"
                        className={
                          isCurrent
                            ? 'fill-emerald-500'
                            : isFilled
                              ? 'fill-emerald-100 dark:fill-emerald-950/70'
                              : 'fill-slate-100 dark:fill-slate-800/70'
                        }
                      />
                      <text
                        x="14"
                        y={rowY + 9.5}
                        className={`font-mono text-[8.5px] font-bold ${
                          isCurrent
                            ? 'fill-white'
                            : isFilled
                              ? 'fill-emerald-800 dark:fill-emerald-300'
                              : 'fill-slate-400'
                        }`}
                      >
                        Token #{String(i).padStart(2, '0')} ({patchLabels[i]})
                      </text>
                      <text
                        x="192"
                        y={rowY + 9.5}
                        textAnchor="end"
                        className={`font-mono text-[8px] ${
                          isCurrent
                            ? 'fill-emerald-50 font-bold'
                            : isFilled
                              ? 'fill-emerald-600 dark:fill-emerald-400'
                              : 'fill-slate-400'
                        }`}
                      >
                        {isFilled ? '[1280 维 ✓]' : '等待计算'}
                      </text>
                    </g>
                  );
                })}
              </g>

              {/* Bottom caption inside SVG */}
              <text x="410" y="256" textAnchor="middle" className="fill-slate-500 font-mono text-[10px]">
                无重叠跳跃 (stride = kernel = 2×14×14)：每个时空块只算 1 次，最终产出 [N_patch, 1280]（640×480 图即 [1564, 1280]）
              </text>
            </svg>
          </div>
        </div>
      ) : (
        /* Tab 2: 2x2x2 Clickable Calculator */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              微缩版 3D 卷积实验（1通道 × 2帧 × 2×2 像素，点击格子可翻转 0/1）：
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'video-move', label: '视频：物体右移' },
                { id: 'video-static', label: '视频：物体静止' },
                { id: 'single-image', label: '单图：复制成 2 帧' },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => applyPreset(btn.id as 'video-move' | 'video-static' | 'single-image')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    preset === btn.id
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:grid-cols-11 dark:border-slate-800 dark:bg-slate-900/70">
            <div className="space-y-2 text-center lg:col-span-4">
              <div className="text-[11px] font-bold text-amber-600">输入 2 帧像素（点击切换 0/1）</div>
              <div className="flex justify-center gap-3">
                {[
                  { title: 'Frame 0 (I₀)', data: f0, frameIdx: 0 as const },
                  { title: preset === 'single-image' ? 'Frame 1 (复制)' : 'Frame 1 (I₁)', data: f1, frameIdx: 1 as const },
                ].map((fr) => (
                  <div key={fr.title} className="space-y-1">
                    <div className="font-mono text-[10px] text-slate-500">{fr.title}</div>
                    <div className="grid grid-cols-2 gap-1">
                      {fr.data.map((val, i) => (
                        <button
                          key={i}
                          onClick={() => togglePixel(fr.frameIdx, i)}
                          className={`flex h-9 w-9 items-center justify-center rounded-md border font-mono text-xs font-bold transition ${
                            val === 1
                              ? 'border-amber-500 bg-amber-500 text-white'
                              : 'border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                          }`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center font-mono text-lg font-bold text-slate-400 lg:col-span-1">⊙</div>

            <div className="space-y-2 text-center lg:col-span-4">
              <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                1 个 3D 卷积核（检测「左→右移动」）
              </div>
              <div className="flex justify-center gap-3">
                {[
                  { title: '权重 W₀ (第0帧)', data: w0 },
                  { title: '权重 W₁ (第1帧)', data: w1 },
                ].map((kr) => (
                  <div key={kr.title} className="space-y-1">
                    <div className="font-mono text-[10px] text-slate-500">{kr.title}</div>
                    <div className="grid grid-cols-2 gap-1">
                      {kr.data.map((val, i) => (
                        <div
                          key={i}
                          className={`flex h-9 w-9 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                            val === 1
                              ? 'border-indigo-400 bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200'
                              : 'border-slate-200 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800'
                          }`}
                        >
                          {val}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-center lg:col-span-2">
              <div className="text-[11px] font-bold text-emerald-600">逐位乘再求和</div>
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 p-2.5 font-mono dark:bg-emerald-950/50">
                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                  {sum0} + {sum1} =
                </div>
                <div className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">{total}</div>
                <div className="text-[9px] text-emerald-700/80 dark:text-emerald-300/80">
                  输出 1 个通道值
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Widget 4: Axial 2D-RoPE Explorer
 */
export const Vision2DRoPEWidget: React.FC = () => {
  const [selH, setSelH] = useState(2);
  const [selW, setSelW] = useState(3);
  const rows = 4;
  const cols = 6;

  // Compute representative angles for inv_freq[0] = 1.0 and inv_freq[5]
  const theta0 = 1.0;
  const thetaMid = 1 / Math.pow(10000, 10 / 40);
  const angleH0 = selH * theta0;
  const angleW0 = selW * theta0;
  const angleHMid = selH * thetaMid;
  const angleWMid = selW * thetaMid;

  const ClockSvg = ({ angle, label, color }: { angle: number; label: string; color: string }) => {
    const x2 = 32 + 22 * Math.cos(angle);
    const y2 = 32 - 22 * Math.sin(angle);
    return (
      <div className="flex flex-col items-center">
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="2" />
          <line x1="32" y1="32" x2="54" y2="32" stroke="currentColor" strokeOpacity="0.2" strokeDasharray="2 2" />
          <line x1="32" y1="32" x2={x2} y2={y2} stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx={x2} cy={y2} r="3.5" fill={color} />
        </svg>
        <span className="font-mono text-[10px] font-semibold">{label}</span>
        <span className="font-mono text-[10px] text-slate-400">{((angle * 180) / Math.PI % 360).toFixed(0)}°</span>
      </div>
    );
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <div className="mb-2 text-xs font-semibold text-slate-500">
          点击网格中任意 Patch，观察其二维坐标 (h, w) 对应的旋转相位：
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: rows * cols }).map((_, i) => {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const active = r === selH && c === selW;
            return (
              <button
                key={i}
                onClick={() => {
                  setSelH(r);
                  setSelW(c);
                }}
                className={`rounded-lg border py-2.5 font-mono text-[11px] font-semibold transition ${
                  active
                    ? 'border-amber-500 bg-amber-500 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-amber-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                ({r},{c})
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="text-xs">
          当前选中 Patch 坐标：
          <span className="ml-1 rounded bg-amber-500/20 px-2 py-0.5 font-mono font-bold text-amber-700 dark:text-amber-300">
            h = {selH}, w = {selW}
          </span>
          <p className="mt-1.5 text-[11px] text-slate-500">
            ViT 的 head_dim = 80 被平分为两部分：前 40 维仅由 <strong>h</strong> 旋转，后 40 维仅由 <strong>w</strong> 旋转。
          </p>
        </div>

        <div className="my-3 grid grid-cols-4 gap-2 text-center">
          <ClockSvg angle={angleH0} label="H 高频" color="#f59e0b" />
          <ClockSvg angle={angleHMid} label="H 中频" color="#fbbf24" />
          <ClockSvg angle={angleW0} label="W 高频" color="#0ea5e9" />
          <ClockSvg angle={angleWMid} label="W 中频" color="#38bdf8" />
        </div>

        <div className="rounded-lg bg-white px-3 py-2 font-mono text-[11px] text-slate-600 dark:bg-slate-950 dark:text-slate-300">
          q(h₁,w₁) · k(h₂,w₂) 只依赖相对位移 (h₁−h₂, w₁−w₂)！
        </div>
      </div>
    </div>
  );
};

/**
 * Widget 5: 2x2 PatchMerger Compression Demo
 */
export const PatchMergerWidget: React.FC = () => {
  const [targetSize, setTargetSize] = useState<'2B' | '7B' | '72B'>('7B');
  const outDim = targetSize === '2B' ? 1536 : targetSize === '7B' ? 3584 : 8192;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">切换目标 LLM 规格查看投影维度变化：</span>
        <div className="flex gap-1.5">
          {(['2B', '7B', '72B'] as const).map((sz) => (
            <button
              key={sz}
              onClick={() => setTargetSize(sz)}
              className={`rounded-lg px-3 py-1 font-mono text-xs font-semibold ${
                targetSize === sz
                  ? 'bg-violet-600 text-white'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {sz} (D={sz === '2B' ? 1536 : sz === '7B' ? 3584 : 8192})
            </button>
          ))}
        </div>
      </div>

      <div className="grid items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="text-center">
          <div className="mb-1.5 text-[11px] font-bold text-amber-600">4 个相邻 ViT Token</div>
          <div className="mx-auto grid w-28 grid-cols-2 gap-1.5">
            {['TL', 'TR', 'BL', 'BR'].map((pos) => (
              <div
                key={pos}
                className="rounded-lg border border-amber-400 bg-amber-100 py-2 font-mono text-[10px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200"
              >
                {pos}
                <div className="text-[9px] font-normal">1280d</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <div className="mb-1.5 text-[11px] font-bold text-violet-600">LayerNorm + Concat</div>
          <div className="rounded-xl border border-violet-300 bg-violet-100/80 p-3 font-mono text-xs font-bold text-violet-900 dark:border-violet-500/40 dark:bg-violet-950/50 dark:text-violet-200">
            [1, 5120]
            <div className="mt-1 text-[10px] font-normal">1280 × 4 拼接</div>
          </div>
        </div>

        <div className="text-center">
          <div className="mb-1.5 text-[11px] font-bold text-indigo-600">2-Layer GELU MLP</div>
          <div className="rounded-xl border border-indigo-300 bg-indigo-50 p-3 font-mono text-[11px] text-indigo-900 dark:border-indigo-500/40 dark:bg-indigo-950/40 dark:text-indigo-200">
            Linear(5120→5120)
            <br />↓ GELU ↓<br />
            Linear(5120→{outDim})
          </div>
        </div>

        <div className="text-center">
          <div className="mb-1.5 text-[11px] font-bold text-sky-600">1 个 LLM 视觉 Token</div>
          <div className="rounded-xl border-2 border-sky-400 bg-sky-50 p-3 font-mono text-xs font-bold text-sky-900 dark:bg-sky-950/50 dark:text-sky-200">
            [1, {outDim}]
            <div className="mt-1 text-[10px] font-normal text-emerald-600 dark:text-emerald-400">
              序列长度直降 75%！
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
