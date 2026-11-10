import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = path.join(root, "src");
const output = path.join(root, "dist", "fix-the-yap");
const manifest = JSON.parse(await readFile(path.join(source, "manifest.json"), "utf8"));
if (manifest.manifest_version !== 3) throw new Error("Expected Manifest V3.");
if (manifest.content_scripts || manifest.host_permissions?.includes("<all_urls>")) throw new Error("Persistent broad page access is not allowed.");
if (manifest.version !== JSON.parse(await readFile(path.join(root, "package.json"), "utf8")).version) throw new Error("Package and manifest versions differ.");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });
await mkdir(path.join(output, "icons"), { recursive: true });
const logo = path.join(root, "assets", "brand", "fix-the-yap.svg");
for (const size of [16, 32, 48, 128]) await sharp(logo).resize(size, size).png().toFile(path.join(output, "icons", `icon${size}.png`));
await writeFile(path.join(output, "BUILD.txt"), `Fix the Yap! ${manifest.version}\n`, "utf8");
console.log(`Built ${path.relative(root, output)}`);
