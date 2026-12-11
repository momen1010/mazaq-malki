// Images are stored in the repo as .jpg.b64 text files so the full source
// can be published through text-only tooling. This script materializes the
// .jpg files before `next dev` / `next build` (see predev/prebuild).
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
let written = 0;
for (const name of readdirSync(dir)) {
  if (!name.endsWith(".jpg.b64")) continue;
  const target = join(dir, name.slice(0, -4));
  const data = Buffer.from(readFileSync(join(dir, name), "utf8").replace(/\s+/g, ""), "base64");
  if (!existsSync(target) || !readFileSync(target).equals(data)) {
    writeFileSync(target, data);
    written++;
  }
}
if (written) console.log(`extract-images: wrote ${written} image(s)`);
