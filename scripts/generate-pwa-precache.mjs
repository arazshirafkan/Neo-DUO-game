import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const outputDirectory = "dist";

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collectFiles(fullPath));
    else if (entry.isFile()) files.push(fullPath);
  }
  return files;
}

const files = (await collectFiles(outputDirectory))
  .map((file) => relative(outputDirectory, file).split(sep).join("/"))
  .filter((file) => file !== "sw.js" && file !== "precache-manifest.js" && !file.endsWith(".map"))
  .sort();

if (!files.includes("index.html") || !files.includes("manifest.webmanifest") || !files.includes("offline.html")) {
  throw new Error("PWA shell is incomplete: index.html, manifest.webmanifest and offline.html are required.");
}

const version = createHash("sha256").update(files.join("\n")).digest("hex").slice(0, 12);
await writeFile(join(outputDirectory, "precache-manifest.js"), `self.__ARAZ_PRECACHE__ = ${JSON.stringify(files)};\n`, "utf8");

const workerPath = join(outputDirectory, "sw.js");
const worker = await readFile(workerPath, "utf8");
if (!worker.includes("__PRECACHE_VERSION__")) throw new Error("Service worker cache version placeholder is missing.");
await writeFile(workerPath, worker.replaceAll("__PRECACHE_VERSION__", version), "utf8");

console.log(`Generated PWA precache v${version} with ${files.length} files.`);
