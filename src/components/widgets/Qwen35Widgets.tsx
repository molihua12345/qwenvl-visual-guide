import React, { useState } from 'react';
import { QWEN35_VL_CONFIGS, Qwen35ModelSize } from '../../data/qwen35vlSpecs';

/**
 * Qwen3.5 Widget 1: Interactive 3:1 Hybrid Layer Stack Explorer
 */
export const Hybrid3to1Widget: React.FC = () => {
  const [size, setSize] = useState<Qwen35ModelSize>('9B');
  const cfg = QWEN35_VL_CONFIGS[size];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">切换模型规格，查看全部 {cfg.numHiddenLayers} 层的 3:1 混合排布：</span>
        <div className="flex gap-1.5">
          {(['9B', '27B', '35B-A3B', '397B-A17B'] as Qwen35ModelSize[]).map((sz) => (
            <button
              key={sz}
              onClick={() => setSize(sz)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-semibold ${
                size === sz ? 'bg-cyan-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {sz} ({QWEN35_VL_CONFIGS[sz].numHiddenLayers}L)
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-16 dark:border-slate-800 dark:bg-slate-900/70">
        {Array.from({ length: cfg.numHiddenLayers }).map((_, i) => {
          const isFull = (i + 1) % 4 === 0;
          return (
            <div
              key={i}
              className={`rounded-md py-1.5 text-center font-mono text-[10px] font-bold ${
                isFull
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-200'
              }`}
              title={`Layer ${i}: ${isFull ? 'Full Gated Attention (KV Cache)' : 'Gated DeltaNet (Fixed State S)'}`}
            >
              {isFull ? `F${i}` : `D${i}`}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-4 font-mono text-xs text-slate-500">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-cyan-200 dark:bg-cyan-900" /> D = Gated DeltaNet ({cfg.numLinearLayers} 层 · 75%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-sky-600" /> F = Full Gated Attention ({cfg.numFullAttnLayers} 层 · 25%)
        </span>
      </div>
    </div>
  );
};

/**
 * Qwen3.5 Widget 2: Delta Rule Recurrent State S Simulator
 */
export const GatedDeltaNetWidget: React.FC = () => {
  const [alpha, setAlpha] = useState(0.85); // decay gate
  const [beta, setBeta] = useState(0.7); // write step

  // Toy scalar memory demo: old memory S_{t-1} = 10.0 ("红杯子在旧位置"), new value v_t = 4.0 ("红杯子移到新位置")
  const oldS = 10.0;
  const newV = 4.0;
  // Standard Linear Attn (no delta erasure): S_t = alpha * oldS + beta * newV -> bloats to 11.3!
  const naiveLinearS = alpha * oldS + beta * newV;
  // Gated DeltaNet (erases old before writing new): S_t = alpha * oldS * (1 - beta) + beta * newV
  const deltaNetS = alpha * oldS * (1 - beta) + beta * newV;

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold">
            <span>遗忘/衰减门 α_t（保留多少旧记忆）</span>
            <span className="font-mono text-cyan-600">{alpha.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={1} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full accent-cyan-600" />
        </label>
        <label className="space-y-1 text-xs">
          <div className="flex justify-between font-semibold">
            <span>写入步长 β_t（擦除旧值并覆盖新值的力度）</span>
            <span className="font-mono text-amber-600">{beta.toFixed(2)}</span>
          </div>
          <input type="range" min={0} max={1} step={0.05} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="w-full accent-amber-500" />
        </label>
      </div>

      <div className="grid gap-3 font-mono text-xs sm:grid-cols-2">
        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5 dark:border-rose-500/30 dark:bg-rose-950/25">
          <div className="text-[10px] font-bold text-rose-700 dark:text-rose-300">普通线性注意力（只叠加不擦除）</div>
          <div className="mt-1 text-lg font-extrabold text-rose-600 dark:text-rose-400">
            S_t = {naiveLinearS.toFixed(2)}
          </div>
          <div className="mt-1 text-[10px] text-slate-500">旧记忆(10.0)和新记忆(4.0)糊在一起，越加越乱！</div>
        </div>
        <div className="rounded-xl border border-cyan-300 bg-cyan-50/70 p-3.5 dark:border-cyan-500/40 dark:bg-cyan-950/35">
          <div className="text-[10px] font-bold text-cyan-700 dark:text-cyan-300">Gated DeltaNet（先擦除旧关联再写入新值）</div>
          <div className="mt-1 text-lg font-extrabold text-cyan-700 dark:text-cyan-300">
            S_t = {deltaNetS.toFixed(2)}
          </div>
          <div className="mt-1 text-[10px] text-slate-600 dark:text-slate-300">
            当 β→1 时精准覆盖为新值 4.0，精准追踪物体位置变化！
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Qwen3.5 Widget 3: Attention Sink Suppression via Sigmoid Output Gate
 */
export const GatedAttentionWidget: React.FC = () => {
  const [useGate, setUseGate] = useState(true);
  const bars = [
    { label: '<|im_start|> (开头无意义 Sink)', raw: 68, gated: 4 },
    { label: 'Vis(红杯子)', raw: 14, gated: 52 },
    { label: 'Vis(笔记本)', raw: 12, gated: 36 },
    { label: 'Text(左前方)', raw: 6, gated: 8 },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold">切换 Sigmoid Output Gate，观察 Attention Sink 现象如何被消灭：</span>
        <button
          onClick={() => setUseGate(!useGate)}
          className={`rounded-xl px-4 py-1.5 text-xs font-bold text-white transition ${
            useGate ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
          }`}
        >
          {useGate ? '✓ 已开启 Sigmoid Output Gate' : '✗ 关闭 Gate（传统 Attention Sink）'}
        </button>
      </div>

      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/70">
        {bars.map((b, i) => {
          const val = useGate ? b.gated : b.raw;
          return (
            <div key={b.label} className="flex items-center gap-2">
              <span className="w-52 shrink-0 truncate">{b.label}</span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    i === 0 ? 'bg-rose-500' : 'bg-cyan-500'
                  }`}
                  style={{ width: `${val}%` }}
                />
              </div>
              <span className="w-10 text-right font-bold">{val}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Qwen3.5 Widget 4: Shared + Ultra-Fine Routed MoE Comparator
 */
export const Qwen35MoEWidget: React.FC = () => {
  const [variant, setVariant] = useState<'35B-A3B' | '397B-A17B'>('397B-A17B');
  const is397 = variant === '397B-A17B';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold">切换 Qwen3.5 稀疏 MoE 规格：</span>
        <div className="flex gap-1.5">
          {(['35B-A3B', '397B-A17B'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setVariant(v)}
              className={`rounded-lg px-3 py-1.5 font-mono font-semibold ${
                variant === v ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 font-mono text-xs sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 p-3.5 dark:border-emerald-500/40 dark:bg-emerald-950/35">
          <div className="text-[10px] text-emerald-700 dark:text-emerald-300">常驻共享专家 (Shared)</div>
          <div className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-300">1 个 (100% 激活)</div>
          <div className="text-[10px] text-slate-500">inter = {is397 ? 1024 : 512}</div>
        </div>
        <div className="rounded-xl border border-indigo-300 bg-indigo-50/70 p-3.5 dark:border-indigo-500/40 dark:bg-indigo-950/35">
          <div className="text-[10px] text-indigo-700 dark:text-indigo-300">超细粒度路由专家</div>
          <div className="mt-1 text-lg font-extrabold text-indigo-700 dark:text-indigo-300">
            Top-{is397 ? 10 : 8} / {is397 ? 512 : 256}
          </div>
          <div className="text-[10px] text-slate-500">激活率仅 {is397 ? '1.95%' : '3.13%'}</div>
        </div>
        <div className="rounded-xl border border-cyan-300 bg-cyan-50/70 p-3.5 dark:border-cyan-500/40 dark:bg-cyan-950/35">
          <div className="text-[10px] text-cyan-700 dark:text-cyan-300">总参 vs 激活参</div>
          <div className="mt-1 text-lg font-extrabold text-cyan-700 dark:text-cyan-300">
            {is397 ? '17B / 397B' : '3B / 35B'}
          </div>
          <div className="text-[10px] text-slate-500">旗舰容量 · 轻量延迟</div>
        </div>
      </div>
    </div>
  );
};

/**
 * Qwen3.5 Widget 5: MTP Speculative Decoding Simulator
 */
export const MTPDecodeWidget: React.FC = () => {
  const [mtpOn, setMtpOn] = useState(true);
  const answer = ['红', '杯', '子', '在', '笔', '记', '本', '左', '前', '方'];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold">对比标准逐词解码 vs MTP（Multi-Token Prediction）自投机解码：</span>
        <button
          onClick={() => setMtpOn(!mtpOn)}
          className={`rounded-xl px-4 py-1.5 font-bold text-white transition ${
            mtpOn ? 'bg-cyan-600 hover:bg-cyan-700' : 'bg-slate-600 hover:bg-slate-700'
          }`}
        >
          {mtpOn ? 'MTP 开启：每步出 2 词 (只需 5 次前向!)' : '标准解码：每步出 1 词 (需 10 次前向)'}
        </button>
      </div>

      <div className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-800 dark:bg-slate-900/70">
        {mtpOn
          ? [0, 2, 4, 6, 8].map((start, step) => (
              <div key={step} className="rounded-lg border border-cyan-400 bg-white px-2.5 py-1.5 shadow-xs dark:bg-slate-950">
                <span className="mr-1.5 text-[10px] text-slate-400">Step {step + 1}:</span>
                <span className="font-bold text-cyan-700 dark:text-cyan-300">{answer[start]}</span>
                <span className="mx-0.5 text-slate-300">+</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{answer[start + 1]}</span>
              </div>
            ))
          : answer.map((ch, idx) => (
              <div key={idx} className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 dark:border-slate-700 dark:bg-slate-950">
                <span className="mr-1 text-[10px] text-slate-400">S{idx + 1}:</span>
                <span className="font-bold">{ch}</span>
              </div>
            ))}
      </div>
    </div>
  );
};
