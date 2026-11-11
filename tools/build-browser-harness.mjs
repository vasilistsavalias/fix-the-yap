import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const output = path.join(root, "dist", "browser-harness");
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(path.join(root, "tests", "browser-harness"), output, { recursive: true });
await cp(path.join(root, "src", "content", "page-action.js"), path.join(output, "page-action.js"));
console.log(`Built ${path.relative(root, output)} (test-only; excluded from release ZIP).`);
