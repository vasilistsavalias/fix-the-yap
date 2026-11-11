import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import test from "node:test";
import { PROVIDERS } from "../src/shared/core.js";

const root = process.cwd();
const execFileAsync = promisify(execFile);
const manifest = JSON.parse(await readFile(path.join(root, "src", "manifest.json"), "utf8"));

test("manifest is least privilege", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.content_scripts, undefined);
  assert.equal(manifest.host_permissions, undefined);
  assert.deepEqual(manifest.optional_host_permissions, Object.values(PROVIDERS).map((provider) => provider.origin));
  assert.equal(manifest.version, "1.0.0");
});

async function committableFiles() {
  const { stdout } = await execFileAsync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { cwd: root, encoding: "buffer" });
  return stdout.toString("utf8").split("\0").filter(Boolean).map((file) => path.join(root, file));
}

test("committable source contains no obvious real credential", async () => {
  for (const file of await committableFiles()) {
    const content = await readFile(file, "utf8").catch(() => "");
    assert.doesNotMatch(content, /AIza[0-9A-Za-z_-]{30,}/, file);
  }
});
