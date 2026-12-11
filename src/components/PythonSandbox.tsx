import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal } from 'lucide-react';
import { executePythonInBrowser } from '../utils/pyodideRunner';

interface PythonSandboxProps {
  defaultCode: string;
  instantPreviewOutput: string;
  labId: string;
  onCodeExecuted?: (code: string, output: string) => void;
}

export const PythonSandbox: React.FC<PythonSandboxProps> = ({
  defaultCode,
  instantPreviewOutput,
  labId,
  onCodeExecuted,
}) => {
  const [code, setCode] = useState(defaultCode);
  const [isEdited, setIsEdited] = useState(false);
  const [output, setOutput] = useState<string>(instantPreviewOutput);
  const [stderr, setStderr] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [execMeta, setExecMeta] = useState<string>(
    'Предпросмотр синхронизирован • нажмите «Запустить» для CPython 3.12 (WebAssembly)'
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIsEdited(false);
    setCode(defaultCode);
    setOutput(instantPreviewOutput);
    setStderr('');
    setExecMeta('Синхронизировано с параметрами графика');
  }, [labId]);

  useEffect(() => {
    if (!isEdited) {
      setCode(defaultCode);
      setOutput(instantPreviewOutput);
    }
  }, [defaultCode, instantPreviewOutput, isEdited]);

  const handleRun = async () => {
    setIsRunning(true);
    setStderr('');
    setExecMeta('Выполнение Python 3.12 (Pyodide WebAssembly)...');
    try {
      const res = await executePythonInBrowser(code);
      const finalOut = res.stdout || '(Код выполнен без вывода print)';
      setOutput(finalOut);
      setStderr(res.stderr);
      setExecMeta(`Выполнено в CPython (WebAssembly) за ${res.durationMs} мс`);
      onCodeExecuted?.(code, res.stderr ? `${finalOut}\nОшибка: ${res.stderr}` : finalOut);
    } catch (err) {
      setOutput(instantPreviewOutput);
      setStderr(
        err instanceof Error
          ? `${err.message}. Показан локальный расчёт.`
          : 'Ошибка загрузки Pyodide'
      );
      setExecMeta('Локальный вычислительный режим');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setIsEdited(false);
    setCode(defaultCode);
    setOutput(instantPreviewOutput);
    setStderr('');
    setExecMeta('Код сброшен к параметрам графика');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950 text-slate-100">
      {/* Minimal Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-sky-400" />
          <span className="text-xs font-mono font-medium text-slate-200">
            experiment_{labId}.py
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleReset}
            title="Сбросить к параметрам графика"
            className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Сброс</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition cursor-pointer inline-flex items-center gap-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{copied ? 'Скопировано' : 'Копия'}</span>
          </button>
          <button
            type="button"
            onClick={handleRun}
            disabled={isRunning}
            className="min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold bg-sky-500 hover:bg-sky-400 text-slate-950 transition disabled:opacity-60 cursor-pointer inline-flex items-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isRunning ? 'Запуск...' : 'Запустить'}</span>
          </button>
        </div>
      </div>

      {/* Editor & Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
        <div className="lg:col-span-7">
          <textarea
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setIsEdited(true);
            }}
            spellCheck={false}
            rows={9}
            className="w-full h-full min-h-[190px] p-3.5 bg-slate-950 text-sky-200 font-mono text-xs leading-relaxed focus:outline-none resize-y"
          />
        </div>

        <div className="lg:col-span-5 p-3.5 bg-slate-900/60 flex flex-col justify-between min-h-[150px]">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-mono text-slate-400">Консоль (stdout)</span>
              {isEdited && (
                <span className="text-[10px] text-amber-300 font-mono">изменён</span>
              )}
            </div>
            <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap break-words leading-relaxed max-h-40 overflow-y-auto">
              {output}
            </pre>
            {stderr && (
              <pre className="mt-2 text-xs font-mono text-rose-400 whitespace-pre-wrap break-words">
                {stderr}
              </pre>
            )}
          </div>
          <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] font-mono text-slate-400">
            {execMeta}
          </div>
        </div>
      </div>
    </div>
  );
};
