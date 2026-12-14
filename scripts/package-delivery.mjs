import { readdir, readFile, writeFile, mkdir, mkdtemp } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import { execFileSync } from "node:child_process";
import { zipSync } from "fflate";
const npmCli = process.env.npm_execpath;
if (!npmCli)
  throw new Error("Execute este script pelo comando npm run correspondente.");
const root = fileURLToPath(new URL("../", import.meta.url));
const artifacts = join(root, "artifacts");
await mkdir(artifacts, { recursive: true });
const out = await mkdtemp(join(artifacts, "delivery-"));
const packages = ["ui-core", "ui-providers", "ui-react", "python-playground"];
const files = {};
const tarballs = [];
for (const name of packages) {
  const workspace = `@cereja-project/${name}`;
  const result = execFileSync(
    process.execPath,
    [
      npmCli,
      "pack",
      "--json",
      "--workspace",
      workspace,
      "--pack-destination",
      out,
    ],
    { cwd: root, encoding: "utf8" },
  );
  const packed = JSON.parse(result);
  if (packed.length !== 1 || packed[0].name !== workspace)
    throw new Error(`Esperado um pacote para ${workspace}.`);
  tarballs.push(packed[0].filename);
}
const produced = (await readdir(out)).sort();
if (JSON.stringify(produced) !== JSON.stringify(tarballs.toSorted()))
  throw new Error("Os arquivos gerados não correspondem aos quatro pacotes.");
for (const filename of tarballs)
  files[`cereja-ui/artifacts/${filename}`] = new Uint8Array(
    await readFile(join(out, filename)),
  );
const ignored = new Set([
  "node_modules",
  ".git",
  ".superpowers",
  "test-results",
  "playwright-report",
]);
async function visit(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (ignored.has(entry.name) || entry.name.startsWith(".env")) continue;
    const path = join(dir, entry.name);
    if (
      path === artifacts ||
      path === join(root, "apps", "docs", "public", "fixtures")
    )
      continue;
    if (entry.isDirectory()) await visit(path);
    else if (entry.isFile() && !entry.name.endsWith(".zip"))
      files["cereja-ui/" + relative(root, path).replaceAll("\\", "/")] =
        new Uint8Array(await readFile(path));
  }
}
await visit(root);
const archive = zipSync(files, { level: 6 });
const path = join(out, "cereja-ui.zip");
await writeFile(path, archive);
console.log(
  `${path} — ${Object.keys(files).length} arquivos — ${archive.byteLength} bytes`,
);
