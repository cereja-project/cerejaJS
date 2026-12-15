export interface PythonSessionOptions {
  assets: string | URL;
  wheel?: string | URL;
  onOutput?: (text: string, channel: "stdout" | "stderr") => void;
}

export interface PythonSession {
  run(code: string): Promise<void>;
  stop(): void;
}

export declare function createPythonSession(
  options: PythonSessionOptions,
): PythonSession;
