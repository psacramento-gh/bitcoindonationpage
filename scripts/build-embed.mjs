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
const frozen = new Set([
  "1.0.0",
  "1.0.1",
  "1.0.2",
  "1.0.3",
  "1.0.4",
  "1.0.5",
  "1.0.6",
  "1.0.7",
  "1.0.8",
  "1.0.9",
  "1.0.10",
  "1.0.11",
  "1.0.12",
  "1.0.13",
  "1.0.14",
  "1.0.15",
  "1.0.16",
]);
if (frozen.has(version)) {
  throw new Error(
    `Refusing to overwrite published embed v${version}.js. Bump EMBED_RENDERER_VERSION.`
  );
}
const elementName = `bitcoin-donation-page-v${version.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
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
if (!built.includes(elementName) || !built.includes("customElements")) {
  throw new Error(`Embed build did not register ${elementName}`);
}

console.log(`Wrote ${path.relative(root, outfile)} (${built.length} bytes)`);
