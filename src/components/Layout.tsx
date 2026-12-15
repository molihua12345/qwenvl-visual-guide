import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Cpu,
  Layers,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
  Compass,
  ChevronRight,
} from 'lucide-react';
import { QWEN2VL_MODULES } from '../data/qwen2vlSpecs';
import { QWEN3VL_MODULES } from '../data/qwen3vlSpecs';
import { QWEN35VL_MODULES } from '../data/qwen35vlSpecs';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem('qwenvl-theme') === 'dark';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add('dark');
      localStorage.setItem('qwenvl-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('qwenvl-theme', 'light');
    }
  }, [dark]);

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const isQwen2Route = location.pathname.startsWith('/qwen2-vl');
  const isQwen3Route = location.pathname.startsWith('/qwen3-vl');
  const isQwen35Route = location.pathname.startsWith('/qwen3.5-vl');

  const navItems = [
    { path: '/', label: '演进总览', badge: 'Start' },
    { path: '/qwen2-vl', label: 'Ch.1 Qwen2-VL', badge: '完整' },
    { path: '/qwen3-vl', label: 'Ch.2 Qwen3-VL', badge: '完整' },
    { path: '/qwen3.5-vl', label: 'Ch.3 Qwen3.5-VL', badge: '完整' },
  ];

  const modalityDot = (m: 'vision' | 'fusion' | 'llm') => {
    if (m === 'vision') return 'bg-amber-500';
    if (m === 'fusion') return 'bg-violet-500';
    return 'bg-sky-500';
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#090d16] dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#0b1120]/85">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden dark:text-slate-300 dark:hover:bg-slate-800"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/" className="flex shrink-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-violet-500 to-sky-500 text-white shadow-sm">
                <Layers className="h-5 w-5" />
              </div>
              <div className="leading-tight whitespace-nowrap">
                <div className="flex items-center gap-2 text-base font-bold tracking-tight">
                  <span>Qwen-VL 架构图解</span>
                  <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600 xl:inline dark:bg-indigo-500/15 dark:text-indigo-300">
                    Interactive Guide
                  </span>
                </div>
                <p className="hidden text-[11px] text-slate-500 xl:block dark:text-slate-400">
                  从 Qwen2-VL 到 Qwen3.5-VL · 空间推理与张量流教科书
                </p>
              </div>
            </Link>
          </div>

          {/* Chapter Navigation */}
          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-950'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      active
                        ? 'bg-white/20 text-white dark:bg-slate-900/15 dark:text-slate-900'
                        : item.badge === '完整'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-slate-200/70 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Theme toggle + Modality legend pill */}
          <div className="flex items-center gap-2">
            <div className="hidden items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium text-slate-600 xl:flex dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-amber-500" /> 视觉通路
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-violet-500" /> 跨模态融合
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-sky-500" /> 语言主干
              </span>
            </div>
            <button
              onClick={() => setDark(!dark)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-amber-300 dark:hover:bg-slate-800"
              title={dark ? '切换到亮色模式' : '切换到暗色模式'}
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-30 overflow-y-auto bg-white p-4 lg:hidden dark:bg-[#0b1120]">
          <div className="space-y-1 pb-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span>{item.label}</span>
                <span className="text-xs text-slate-400">{item.badge}</span>
              </Link>
            ))}
          </div>
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Qwen2-VL 十大组件精讲
            </div>
            <div className="space-y-1">
              {QWEN2VL_MODULES.map((m) => (
                <Link
                  key={m.id}
                  to={`/qwen2-vl/${m.id}`}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className={`h-2 w-2 shrink-0 rounded-full ${modalityDot(m.modality)}`} />
                  <span className="font-mono text-xs text-slate-400">{String(m.index).padStart(2, '0')}</span>
                  <span>{m.title}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area with Sidebar on Qwen2-VL routes */}
      <div className="mx-auto flex max-w-[1440px]">
        {isQwen2Route && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white/60 px-4 py-6 lg:block dark:border-slate-800/80 dark:bg-[#0b1120]/50">
            <div className="mb-4">
              <Link
                to="/qwen2-vl"
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/qwen2-vl'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-800 hover:bg-slate-200/70 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Compass className="h-4 w-4" />
                  <span>全景架构图与张量流</span>
                </span>
                <ChevronRight className="h-4 w-4 opacity-70" />
              </Link>
            </div>

            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                10 个核心模块精讲
              </span>
              <span className="text-[11px] text-slate-400">Qwen2-VL</span>
            </div>

            <nav className="space-y-1">
              {QWEN2VL_MODULES.map((m) => {
                const target = `/qwen2-vl/${m.id}`;
                const active = location.pathname === target;
                return (
                  <Link
                    key={m.id}
                    to={target}
                    className={`group flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span
                      className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${modalityDot(m.modality)}`}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 font-medium leading-snug">
                        <span
                          className={`font-mono text-[11px] ${
                            active ? 'opacity-70' : 'text-slate-400'
                          }`}
                        >
                          {String(m.index).padStart(2, '0')}
                        </span>
                        <span className="truncate">{m.title}</span>
                      </div>
                      <div
                        className={`mt-0.5 truncate text-[11px] ${
                          active
                            ? 'text-slate-300 dark:text-slate-600'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {m.enTitle}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-6 rounded-xl border border-indigo-200/70 bg-indigo-50/70 p-3.5 text-xs text-indigo-900 dark:border-indigo-500/20 dark:bg-indigo-500/10 dark:text-indigo-200">
              <div className="mb-1 flex items-center gap-1.5 font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                <span>空间推理科研提示</span>
              </div>
              <p className="leading-relaxed opacity-90">
                每个组件页底部都附有「空间推理视角」，结合几何保真度、2D/3D 坐标编码与注意力机制，帮你把底层架构和课题实验打通。
              </p>
            </div>
          </aside>
        )}

        {isQwen3Route && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white/60 px-4 py-6 lg:block dark:border-slate-800/80 dark:bg-[#0b1120]/50">
            <div className="mb-4">
              <Link
                to="/qwen3-vl"
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/qwen3-vl'
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-800 hover:bg-slate-200/70 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Compass className="h-4 w-4" />
                  <span>Qwen3-VL 全景架构图</span>
                </span>
                <ChevronRight className="h-4 w-4 opacity-70" />
              </Link>
            </div>

            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                5 大核心升级精讲
              </span>
              <span className="text-[11px] text-violet-500">Qwen3-VL</span>
            </div>

            <nav className="space-y-1">
              {QWEN3VL_MODULES.map((m) => {
                const target = `/qwen3-vl/${m.id}`;
                const active = location.pathname === target;
                return (
                  <Link
                    key={m.id}
                    to={target}
                    className={`group flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${modalityDot(m.modality)}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 font-medium leading-snug">
                        <span className={`font-mono text-[11px] ${active ? 'opacity-70' : 'text-slate-400'}`}>
                          0{m.index}
                        </span>
                        <span className="truncate">{m.title}</span>
                      </div>
                      <div
                        className={`mt-0.5 truncate text-[11px] ${
                          active ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {m.deltaBadge} · {m.sourceClass}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        {isQwen35Route && (
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-72 shrink-0 overflow-y-auto border-r border-slate-200/80 bg-white/60 px-4 py-6 lg:block dark:border-slate-800/80 dark:bg-[#0b1120]/50">
            <div className="mb-4">
              <Link
                to="/qwen3.5-vl"
                className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  location.pathname === '/qwen3.5-vl'
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-800 hover:bg-slate-200/70 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Compass className="h-4 w-4" />
                  <span>Qwen3.5-VL 全景架构图</span>
                </span>
                <ChevronRight className="h-4 w-4 opacity-70" />
              </Link>
            </div>

            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                5 大核心革新精讲
              </span>
              <span className="text-[11px] text-cyan-600 dark:text-cyan-400">Qwen3.5-VL</span>
            </div>

            <nav className="space-y-1">
              {QWEN35VL_MODULES.map((m) => {
                const target = `/qwen3.5-vl/${m.id}`;
                const active = location.pathname === target;
                return (
                  <Link
                    key={m.id}
                    to={target}
                    className={`group flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-slate-100 dark:text-slate-950'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${modalityDot(m.modality)}`} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 font-medium leading-snug">
                        <span className={`font-mono text-[11px] ${active ? 'opacity-70' : 'text-slate-400'}`}>
                          0{m.index}
                        </span>
                        <span className="truncate">{m.title}</span>
                      </div>
                      <div
                        className={`mt-0.5 truncate text-[11px] ${
                          active ? 'text-slate-300 dark:text-slate-600' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {m.badge} · {m.sourceClass}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </nav>
          </aside>
        )}

        <main className="min-w-0 flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200/80 bg-white/50 py-8 text-center text-xs text-slate-500 dark:border-slate-800/80 dark:bg-[#0b1120]/50 dark:text-slate-400">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-indigo-500" />
            <span>Qwen-VL Visual Architecture Textbook · 面向多模态与空间推理初学者</span>
          </div>
          <div className="flex items-center gap-3 font-mono text-[11px]">
            <span className="flex items-center gap-1">
              <Cpu className="h-3.5 w-3.5" /> 数据严格核对自 HuggingFace Transformers & Qwen2-VL Paper (arXiv:2409.12191)
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};
