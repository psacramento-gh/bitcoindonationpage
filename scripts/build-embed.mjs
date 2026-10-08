import * as esbuild from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");

const versionModule = await readFile(
  path.join(root, "lib/embed/version.ts"),
  "utf8"
);
const versionMatch = versionModule.match(
  /EMBED_RENDERER_VERSION\s*=\s*"([^"]+)"/
);
if (!versionMatch) {
  throw new Error("Could not read EMBED_RENDERER_VERSION from lib/embed/version.ts");
}
const version = versionMatch[1];
const outfile = path.join(root, "public", "embed", `v${version}.js`);

await mkdir(path.dirname(outfile), { recursive: true });

await esbuild.build({
  absWorkingDir: root,
  entryPoints: [path.join(root, "embed/src/index.ts")],
  outfile,
  bundle: true,
  // IIFE so hosts can load with a classic <script src> (no type=module / CORS
  // module graph) and so iframe data: documents can inline without modules.
  format: "iife",
  platform: "browser",
  target: ["es2020"],
  minify: true,
  legalComments: "none",
  logLevel: "info",
  // Keep relative imports into lib/ working without path aliases.
  alias: {
    "@/lib": path.join(root, "lib"),
  },
});

const built = await readFile(outfile, "utf8");
if (!built.includes("bitcoin-donation-page") && !built.includes("customElements")) {
  throw new Error("Embed build looks empty or invalid");
}

console.log(`Wrote ${path.relative(root, outfile)} (${built.length} bytes)`);
