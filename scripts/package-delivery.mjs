import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = fileURLToPath(new URL("../", import.meta.url));
const artifacts = join(root, "artifacts");
await mkdir(artifacts, { recursive: true });
const out = await mkdtemp(join(artifacts, "delivery-"));
const staging = join(out, "package");
await mkdir(staging);
const readJSON = async (path) =>
  JSON.parse(await readFile(join(root, path), "utf8"));
const modules = ["core", "providers", "react"];
const dependencies = {};
for (const name of modules) {
  const manifest = await readJSON(`packages/${name}/package.json`);
  for (const [dependency, version] of Object.entries(
    manifest.dependencies ?? {},
  )) {
    if (!dependency.startsWith("@cereja-project/"))
      dependencies[dependency] = version;
  }
  await cp(join(root, "packages", name, "dist"), join(staging, name), {
    recursive: true,
  });
}
await cp(
  join(root, "packages/python-playground/src"),
  join(staging, "python"),
  { recursive: true },
);

// Keep each emitted module intact and map workspace imports to the public package.
// Node and bundlers resolve one shared core, including across the provider boundary.
const publicNames = {
  "@cereja-project/ui-core": "cereja/core",
  "@cereja-project/ui-providers": "cereja/providers",
  "@cereja-project/ui-react": "cereja",
};
async function rewriteImports(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await rewriteImports(path);
    else if (/\.(?:js|d\.ts)$/.test(entry.name)) {
      const content = await readFile(path, "utf8");
      const rewritten = content.replace(
        /(["'])(@cereja-project\/ui-(?:core|providers|react))(?=[/"'])/g,
        (_, quote, name) => quote + publicNames[name],
      );
      if (rewritten !== content) await writeFile(path, rewritten);
    }
  }
}
await rewriteImports(staging);
for (const file of ["LICENSE", "README.md", "THIRD_PARTY_NOTICES.md"])
  await cp(join(root, file), join(staging, file));
const entry = (path) => ({ types: `./${path}.d.ts`, import: `./${path}.js` });
const { peerDependencies, repository } = await readJSON(
  "packages/react/package.json",
);
await writeFile(
  join(staging, "package.json"),
  JSON.stringify(
    {
      name: "cereja",
      version: "2.0.0",
      description:
        "Componentes React para aplicações web, mídia e formulários.",
      type: "module",
      license: "MIT",
      repository: { type: repository.type, url: repository.url },
      files: [...modules, "python", "THIRD_PARTY_NOTICES.md"],
      sideEffects: ["**/*.css", "./python/element.js"],
      main: "./react/index.js",
      types: "./react/index.d.ts",
      exports: {
        ".": entry("react/index"),
        "./core": entry("core/index"),
        "./providers": entry("providers/index"),
        ...Object.fromEntries(
          ["native", "hls", "dash", "youtube", "vimeo", "config"].map(
            (name) => [`./providers/${name}`, entry(`providers/${name}`)],
          ),
        ),
        ...Object.fromEntries(
          ["styles", "tokens", "components"].map((name) => [
            `./${name}.css`,
            `./react/${name}.css`,
          ]),
        ),
        "./python": entry("python/session"),
        "./python/element": "./python/element.js",
      },
      dependencies,
      peerDependencies,
      publishConfig: { access: "public" },
    },
    null,
    2,
  ) + "\n",
);

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error("Execute npm run pack:delivery.");
const [packed] = JSON.parse(
  execFileSync(
    process.execPath,
    [npmCli, "pack", "--json", "--pack-destination", out],
    { cwd: staging, encoding: "utf8" },
  ),
);
if (packed?.id !== "cereja@2.0.0") throw new Error("Pacote inesperado.");
console.log(join(out, packed.filename));
