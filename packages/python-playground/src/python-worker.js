let python;
const OUTPUT_LIMIT = 32_768;

self.onmessage = async ({ data: { assets, wheel, code } }) => {
  let remaining = OUTPUT_LIMIT;
  let truncated = false;
  function print(text, channel) {
    if (text.length <= remaining) {
      remaining -= text.length;
      self.postMessage({ type: "output", text, channel });
    } else if (!truncated) {
      truncated = true;
      if (remaining)
        self.postMessage({
          type: "output",
          text: text.slice(0, remaining),
          channel,
        });
      remaining = 0;
      self.postMessage({
        type: "output",
        text: "\n[Output truncated]\n",
        channel: "stderr",
      });
    }
  }
  try {
    if (!python) {
      const { loadPyodide } = await import(new URL("pyodide.mjs", assets).href);
      const runtime = await loadPyodide({ indexURL: assets });
      if (wheel) await runtime.loadPackage(wheel);
      python = runtime;
    }
    python.setStdout({ batched: (line) => print(line + "\n", "stdout") });
    python.setStderr({ batched: (line) => print(line + "\n", "stderr") });
    const result = await python.runPythonAsync(code);
    try {
      if (result !== undefined) print(String(result) + "\n", "stdout");
    } finally {
      if (result instanceof python.ffi.PyProxy) result.destroy();
    }
    self.postMessage({ type: "done" });
  } catch (error) {
    self.postMessage({
      type: "done",
      error: String(error).slice(0, OUTPUT_LIMIT),
    });
  }
};
