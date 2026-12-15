import { createPythonSession } from "./session.js";

/** Use on an origin that does not hold sensitive data when users run untrusted code. */
class PythonPlayground extends HTMLElement {
  #session;
  #epoch = 0;

  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>
        :host{display:block;color-scheme:light dark;max-width:55rem}
        textarea,pre{box-sizing:border-box;width:100%;font:inherit;padding:.6rem}
        pre{min-height:5rem;max-height:18rem;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid GrayText}
        textarea,pre{font-family:ui-monospace,monospace}
        button{font:inherit;margin:.25rem .5rem .25rem 0}
      </style>
      <label>Python code<textarea rows="6" spellcheck="false"></textarea></label>
      <div><button type="button">Run</button><button type="button" disabled>Stop</button></div>
      <p role="status">Ready</p>
      <pre tabindex="0" aria-label="Python output"></pre>`;
    const [run, stop] = root.querySelectorAll("button");
    const input = root.querySelector("textarea");
    const output = root.querySelector("pre");
    const status = root.querySelector("p");
    const append = (text) => {
      output.textContent = (output.textContent + text).slice(-65_536);
    };
    input.onkeydown = (event) => {
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        if (!run.disabled) run.click();
      }
    };
    run.onclick = async () => {
      const epoch = ++this.#epoch;
      run.disabled = true;
      stop.disabled = false;
      status.textContent = "Running…";
      try {
        const assets = this.getAttribute("assets");
        if (!assets) throw new Error("Configure the Pyodide assets URL.");
        this.#session ??= createPythonSession({
          assets,
          wheel: this.getAttribute("wheel"),
          onOutput: append,
        });
        await this.#session.run(input.value);
        if (epoch === this.#epoch) status.textContent = "Done";
      } catch (error) {
        if (epoch !== this.#epoch) return;
        append(String(error) + "\n");
        status.textContent = "Error";
      } finally {
        if (epoch === this.#epoch) {
          run.disabled = false;
          stop.disabled = true;
        }
      }
    };
    stop.onclick = () => {
      this.#epoch++;
      this.#session?.stop();
      status.textContent = "Stopped. Python state was reset.";
      run.disabled = false;
      stop.disabled = true;
    };
  }

  connectedCallback() {
    const input = this.shadowRoot.querySelector("textarea");
    if (!input.value) input.value = this.getAttribute("code") ?? "";
  }

  disconnectedCallback() {
    if (!this.shadowRoot.querySelectorAll("button")[1].disabled) {
      this.shadowRoot.querySelectorAll("button")[1].click();
    } else {
      this.#session?.stop();
    }
  }
}

if (!customElements.get("cereja-python-playground")) {
  customElements.define("cereja-python-playground", PythonPlayground);
}
