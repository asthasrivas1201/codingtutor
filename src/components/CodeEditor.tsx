import React, { useRef, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';

interface CodeEditorProps {
  language: string;
  code: string;
  starterCode: string;
  onChange: (value: string) => void;
  onSubmitShortcut: () => void;
  disabled?: boolean;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  language,
  code,
  starterCode,
  onChange,
  onSubmitShortcut,
  disabled = false,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  const lines = code.split('\n');
  const lineCount = Math.max(lines.length, 14);

  const handleScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      onSubmitShortcut();
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const indent = language.toLowerCase() === 'python' || language.toLowerCase() === 'rust' ? '    ' : '  ';
      const updated = code.slice(0, start) + indent + code.slice(end);
      onChange(updated);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + indent.length;
          textareaRef.current.selectionEnd = start + indent.length;
        }
      });
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked in some iframe policies
    }
  };

  const handleReset = () => {
    onChange(starterCode);
    textareaRef.current?.focus();
  };

  return (
    <div className="flex flex-col border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden">
      {/* Editor bar */}
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 truncate">
          <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
            Solution Editor
          </span>
          <span aria-hidden="true">·</span>
          <span>{language}</span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="hidden sm:inline">Ctrl/Cmd + Enter to submit</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={disabled}
            title="Reset to starter code"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 rounded hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 disabled:opacity-40"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleCopy}
            title="Copy your code"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 rounded hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Line numbers + Code textarea */}
      <div className="relative flex min-h-[280px] max-h-[420px] bg-white dark:bg-slate-900">
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="select-none py-4 px-3 text-right font-mono text-xs leading-6 text-slate-400 dark:text-slate-600 bg-slate-50/70 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800 overflow-hidden tabular-nums min-w-[3rem]"
        >
          {Array.from({ length: lineCount }).map((_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label={`${language} code solution editor`}
          placeholder={`Write your ${language} solution here...`}
          className="code-input flex-1 w-full resize-none py-4 px-4 font-mono text-sm leading-6 text-slate-900 dark:text-slate-100 bg-transparent placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none overflow-auto"
        />
      </div>
    </div>
  );
};
