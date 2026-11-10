import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const output = path.join(process.cwd(), "assets", "store");
await mkdir(output, { recursive: true });
const esc = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

function shell(title, subtitle, inner, accent = "#2f6df6") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 1280 800">
  <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset="1" stop-color="#132b50"/></linearGradient><filter id="s"><feDropShadow dy="16" stdDeviation="18" flood-opacity=".3"/></filter></defs>
  <rect width="1280" height="800" fill="url(#bg)"/><circle cx="1160" cy="20" r="260" fill="${accent}" opacity=".12"/><circle cx="100" cy="780" r="220" fill="#69a4ff" opacity=".07"/>
  <g font-family="Inter,Segoe UI,sans-serif"><text x="76" y="92" fill="#fff" font-size="46" font-weight="800">${esc(title)}</text><text x="76" y="132" fill="#a9bdd8" font-size="21">${esc(subtitle)}</text>${inner}</g>
  <g transform="translate(1048 704)"><rect width="164" height="48" rx="24" fill="#152b49" stroke="#31547f"/><text x="82" y="31" text-anchor="middle" fill="#cfe0f6" font-size="17" font-weight="750">Fix the Yap!</text></g></svg>`;
}

const cards = (items) => items.map((item, i) => `<g transform="translate(${76 + i * 288} 245)"><rect width="258" height="330" rx="24" fill="#111f34" stroke="#34537b" stroke-width="2" filter="url(#s)"/><circle cx="44" cy="48" r="24" fill="#2f6df6"/><text x="44" y="56" text-anchor="middle" fill="#fff" font-size="21" font-weight="800">${i + 1}</text><text x="28" y="112" fill="#fff" font-size="23" font-weight="800">${esc(item[0])}</text><text x="28" y="153" fill="#a9bdd8" font-size="16">${esc(item[1])}</text><text x="28" y="178" fill="#a9bdd8" font-size="16">${esc(item[2])}</text>${item[3] || ""}</g>`).join("");

const assets = {
  "01-one-click": shell("Fix the text. Keep your voice.", "Select it, right-click, and review the result.", cards([
    ["Select", "Choose only the words", "you want to improve.", `<path d="M30 225h190M30 252h145M30 279h172" stroke="#8fb8ff" stroke-width="9" stroke-linecap="round"/>`],
    ["Right-click", "Choose Fix the Yap!", "from Chrome's menu.", `<rect x="28" y="218" width="202" height="58" rx="13" fill="#2f6df6"/><text x="129" y="254" text-anchor="middle" fill="#fff" font-size="17" font-weight="800">Fix the Yap!</text>`],
    ["Rewrite", "Gemini returns only", "the cleaned-up text.", `<path d="m72 270 26-8 80-80 22 22-80 80-39 11Z" fill="#69a4ff"/>`],
    ["Review", "Replaced exactly once.", "Undo stays nearby.", `<path d="m58 252 35 35 102-116" fill="none" stroke="#34d399" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>`]
  ])),
  "02-modes": shell("One tool. Four ways to clean it up.", "Pick a mode once; use it anywhere normal text editing works.", `<g transform="translate(76 205)">${[["✓","Fix grammar","Correct mistakes, not personality."],["✨","Polish","Make wording smoother and clearer."],["✂","Make concise","Keep the point. Lose the padding."],["✎","Custom","Give it your own editing instruction."]].map((x,i)=>`<g transform="translate(${(i%2)*560} ${(i>1?1:0)*190})"><rect width="520" height="154" rx="24" fill="${i===0?'#173666':'#111f34'}" stroke="${i===0?'#5c91ff':'#34537b'}" stroke-width="2"/><circle cx="60" cy="77" r="32" fill="#2f6df6"/><text x="60" y="87" text-anchor="middle" fill="#fff" font-size="27">${x[0]}</text><text x="112" y="67" fill="#fff" font-size="25" font-weight="800">${x[1]}</text><text x="112" y="99" fill="#a9bdd8" font-size="17">${x[2]}</text></g>`).join('')}</g>`),
  "03-privacy": shell("Your key. Your click. Your text.", "No mystery backend and no permanent access to every page.", `<g transform="translate(76 215)"><rect width="1128" height="390" rx="28" fill="#111f34" stroke="#34537b" stroke-width="2"/><g transform="translate(55 58)"><path d="M84 0 168 34v80c0 74-49 122-84 140-35-18-84-66-84-140V34Z" fill="#173666" stroke="#5c91ff" stroke-width="4"/><path d="m48 120 27 27 50-65" fill="none" stroke="#34d399" stroke-width="13" stroke-linecap="round"/></g><g transform="translate(294 54)" fill="#fff"><text y="22" font-size="25" font-weight="800">Privacy by design</text>${["Only explicitly selected text is processed.","API key and settings stay in Chrome local storage.","Text goes directly to Gemini over HTTPS.","No backend, analytics, ads, tracking, or history."].map((x,i)=>`<circle cx="10" cy="${79+i*62}" r="6" fill="#34d399"/><text x="34" y="${86+i*62}" font-size="20">${x}</text>`).join('')}</g></g>`, "#18a875"),
  "04-undo": shell("Changed your mind? Undo it.", "Safe replacement refuses to guess when the page has changed.", `<g transform="translate(76 225)"><rect width="1128" height="225" rx="28" fill="#111f34" stroke="#34537b" stroke-width="2"/><text x="42" y="62" fill="#8fa5c3" font-size="17">Your draft</text><rect x="42" y="85" width="1044" height="78" rx="16" fill="#081426" stroke="#324b6d"/><text x="70" y="133" fill="#fff" font-size="23">This is the cleaner version, ready to send.</text></g><g transform="translate(705 490)"><rect width="499" height="92" rx="20" fill="#0f1c31" stroke="#34d399" stroke-width="2" filter="url(#s)"/><circle cx="40" cy="46" r="7" fill="#34d399"/><text x="65" y="54" fill="#fff" font-size="18" font-weight="700">Text replaced.</text><rect x="380" y="25" width="88" height="42" rx="11" fill="#223653"/><text x="424" y="52" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">Undo</text></g>`, "#34d399"),
  "social-preview": `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" viewBox="0 0 1280 640"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#07111f"/><stop offset="1" stop-color="#173666"/></linearGradient></defs><rect width="1280" height="640" fill="url(#g)"/><rect x="82" y="105" width="180" height="180" rx="52" fill="#2f6df6"/><path d="M127 156h90c14 0 25 11 25 25v45c0 14-11 25-25 25h-45l-31 27 8-27h-22c-14 0-25-11-25-25v-45c0-14 11-25 25-25Z" fill="#fff"/><path d="m166 224 12-3 40-40 14 14-40 40-18 5Z" fill="#2456e8"/><g font-family="Inter,Segoe UI,sans-serif"><text x="82" y="380" fill="#fff" font-size="76" font-weight="850">Fix the Yap!</text><text x="82" y="438" fill="#afd0ff" font-size="32">You write it. We clean it up.</text><text x="82" y="515" fill="#b9c8dc" font-size="23">Grammar · Polish · Concise · Custom · Undo</text></g></svg>`
};

for (const [name, svg] of Object.entries(assets)) {
  const svgPath = path.join(output, `${name}.svg`); const pngPath = path.join(output, `${name}.png`);
  await writeFile(svgPath, svg, "utf8"); await sharp(Buffer.from(svg)).png().toFile(pngPath);
}
console.log(`Generated ${Object.keys(assets).length} editable SVG and PNG store assets.`);
