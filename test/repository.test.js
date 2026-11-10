import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const manifest = JSON.parse(await readFile(path.join(root, "src", "manifest.json"), "utf8"));

test("manifest is least privilege", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.content_scripts, undefined);
  assert.equal(manifest.host_permissions, undefined);
  assert.deepEqual(manifest.optional_host_permissions, ["https://generativelanguage.googleapis.com/*"]);
});

async function sourceFiles(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if ([".git", "node_modules", "dist", ".agents", ".claude", ".codex", ".gemini", "conductor", "for_ais"].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await sourceFiles(full)); else result.push(full);
  }
  return result;
}

test("tracked source contains no obvious real credential", async () => {
  for (const file of await sourceFiles(root)) {
    const content = await readFile(file, "utf8").catch(() => "");
    assert.doesNotMatch(content, /AIza[0-9A-Za-z_-]{30,}/, file);
  }
});
