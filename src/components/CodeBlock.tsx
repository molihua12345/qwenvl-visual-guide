import React, { useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';

interface CodeBlockProps {
  title?: string;
  sourcePath?: string;
  code: string;
  highlights?: number[];
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  title = 'Official PyTorch Implementation',
  sourcePath,
  code,
  highlights = [],
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const lines = code.trim().split('\n');

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-950 text-slate-100 shadow-sm dark:border-slate-800">
      <div className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-2 text-slate-300">
          <FileCode2 className="h-4 w-4 shrink-0 text-cyan-400" />
          <span className="truncate font-semibold">{title}</span>
          {sourcePath && (
            <span className="hidden shrink-0 rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-slate-400 sm:inline">
              {sourcePath}
            </span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
      <div className="overflow-x-auto py-3 text-[13px] leading-relaxed">
        <table className="w-full border-collapse font-mono">
          <tbody>
            {lines.map((line, i) => {
              const lineNo = i + 1;
              const isHighlighted = highlights.includes(lineNo);
              return (
                <tr
                  key={lineNo}
                  className={isHighlighted ? 'bg-cyan-500/15 border-l-2 border-cyan-400' : ''}
                >
                  <td className="w-10 select-none pr-3 pl-4 text-right text-slate-600">{lineNo}</td>
                  <td className="pr-4 whitespace-pre text-slate-200">{line}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
