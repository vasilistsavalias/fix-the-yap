import { zipSync } from "fflate";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";

const root = process.cwd();
const pkg = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
await new Promise((resolve, reject) => { const child = spawn(process.execPath, ["tools/build.mjs"], { cwd: root, stdio: "inherit" }); child.on("exit", (code) => code === 0 ? resolve() : reject(new Error(`Build failed: ${code}`))); });
const source = path.join(root, "dist", "fix-the-yap");
const target = path.join(root, "dist", `fix-the-yap-v${pkg.version}.zip`);
await mkdir(path.dirname(target), { recursive: true });

async function files(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const result = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const disk = path.join(dir, entry.name); const name = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) result.push(...await files(disk, name)); else result.push({ disk, name });
  }
  return result;
}

const entries = {};
for (const file of await files(source)) entries[file.name] = [new Uint8Array(await readFile(file.disk)), { mtime: new Date("2000-01-01T00:00:00Z"), attrs: 0o644 << 16 }];
await writeFile(target, zipSync(entries, { level: 9 }));
console.log(`Packaged ${path.relative(root, target)}`);
