/**
 * One lazy browser worker and Python environment per session.
 * The URL must be a trusted static Pyodide distribution with a trailing slash.
 * @param {{assets: string|URL, wheel?: string|URL, onOutput?: (text: string, channel: 'stdout'|'stderr') => void}} options
 */
export function createPythonSession({ assets, wheel, onOutput = () => {} }) {
  const assetsURL = new URL(assets, globalThis.location.href);
  if (!assetsURL.pathname.endsWith("/"))
    throw new TypeError("Expected a Pyodide directory URL.");
  const wheelURL = wheel
    ? new URL(wheel, globalThis.location.href).href
    : undefined;
  let worker, pending;

  function stop() {
    worker?.terminate();
    worker = undefined;
    const interrupted = pending;
    pending = undefined;
    interrupted?.reject(
      new DOMException("Python session stopped.", "AbortError"),
    );
  }

  /** @param {string} code */
  async function run(code) {
    if (pending) throw new Error("This session is already running.");
    if (!worker) {
      const current = new Worker(
        new URL("./python-worker.js", import.meta.url),
        { type: "module" },
      );
      worker = current;
      const fail = () => {
        if (current !== worker) return;
        const stopped = pending;
        pending = undefined;
        stop();
        stopped?.reject(new Error("Python worker is unavailable."));
      };
      current.onerror = fail;
      current.onmessageerror = fail;
      current.onmessage = ({ data }) => {
        if (worker !== current || !pending) return;
        if (data.type === "output") {
          onOutput(data.text, data.channel);
          return;
        }
        if (data.type === "done") {
          const finished = pending;
          pending = undefined;
          if (data.error) finished.reject(new Error(data.error));
          else finished.resolve();
        }
      };
    }
    return new Promise((resolve, reject) => {
      pending = { resolve, reject };
      try {
        worker.postMessage({ assets: assetsURL.href, wheel: wheelURL, code });
      } catch (error) {
        pending = undefined;
        reject(error);
      }
    });
  }

  return { run, stop };
}
