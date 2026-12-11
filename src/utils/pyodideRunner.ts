// On-demand Pyodide (WebAssembly CPython 3.12) runner in browser

declare global {
  interface Window {
    loadPyodide?: (config: { indexURL: string }) => Promise<PyodideInstance>;
  }
}

interface PyodideInstance {
  runPythonAsync: (code: string) => Promise<unknown>;
  setStdout: (options: { batched: (msg: string) => void }) => void;
  setStderr: (options: { batched: (msg: string) => void }) => void;
}

let pyodidePromise: Promise<PyodideInstance> | null = null;

const PYODIDE_INDEX = 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/';

function injectPyodideScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.loadPyodide) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[data-pyodide="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Не удалось загрузить Pyodide CDN')));
      return;
    }
    const script = document.createElement('script');
    script.src = `${PYODIDE_INDEX}pyodide.js`;
    script.async = true;
    script.dataset.pyodide = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Нет доступа к CDN Pyodide (проверьте интернет)'));
    document.head.appendChild(script);
  });
}

export async function getPyodide(): Promise<PyodideInstance> {
  if (!pyodidePromise) {
    pyodidePromise = (async () => {
      await injectPyodideScript();
      if (!window.loadPyodide) {
        throw new Error('Pyodide не инициализирован');
      }
      return await window.loadPyodide({ indexURL: PYODIDE_INDEX });
    })().catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  return pyodidePromise;
}

export interface PythonExecutionResult {
  stdout: string;
  stderr: string;
  durationMs: number;
  engine: 'pyodide-wasm';
}

export async function executePythonInBrowser(code: string): Promise<PythonExecutionResult> {
  const t0 = performance.now();
  const py = await getPyodide();
  const outLines: string[] = [];
  const errLines: string[] = [];

  py.setStdout({ batched: (msg: string) => outLines.push(msg) });
  py.setStderr({ batched: (msg: string) => errLines.push(msg) });

  try {
    const result = await py.runPythonAsync(code);
    if (outLines.length === 0 && result !== undefined && result !== null) {
      outLines.push(String(result));
    }
  } catch (err: unknown) {
    errLines.push(err instanceof Error ? err.message : String(err));
  }

  return {
    stdout: outLines.join('\n'),
    stderr: errLines.join('\n'),
    durationMs: Math.round(performance.now() - t0),
    engine: 'pyodide-wasm',
  };
}
