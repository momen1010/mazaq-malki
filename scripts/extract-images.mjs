// Images are stored in the repo as .jpg.b64 text files so the full source
// can be published through text-only tooling. Large images are split into
// .jpg.b64.part1/.part2 chunks. This script materializes the .jpg files
// before `next dev` / `next build` (see predev/prebuild).
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
const names = readdirSync(dir);
const sources = new Map();
for (const name of names) {
  if (name.endsWith(".jpg.b64")) sources.set(name.slice(0, -4), [name]);
  const part = name.match(/^(.*\.jpg)\.b64\.part(\d+)$/);
  if (part) {
    const list = sources.get(part[1]) ?? [];
    list[Number(part[2]) - 1] = name;
    sources.set(part[1], list);
  }
}
let written = 0;
for (const [targetName, parts] of sources) {
  const target = join(dir, targetName);
  const b64 = parts.map((part) => readFileSync(join(dir, part), "utf8")).join("");
  const data = Buffer.from(b64.replace(/\s+/g, ""), "base64");
  if (!existsSync(target) || !readFileSync(target).equals(data)) {
    writeFileSync(target, data);
    written++;
  }
}
if (written) console.log(`extract-images: wrote ${written} image(s)`);
