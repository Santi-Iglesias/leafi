import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSwManifest,
  renderServiceWorker,
  toPrecacheUrl,
} from "./sw-manifest.mjs";

const OUT_DIR = fileURLToPath(new URL("../out", import.meta.url));
const SW_OUTPUT_PATH = path.join(OUT_DIR, "sw.js");

/**
 * Recursively collects relative file paths inside `dir`.
 * @param {string} rootDir
 * @param {string} currentDir
 * @returns {Promise<string[]>}
 */
async function collectRelativeFilePaths(rootDir, currentDir = rootDir) {
  const entries = await readdir(currentDir, { withFileTypes: true });
  const results = [];

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      const nested = await collectRelativeFilePaths(rootDir, fullPath);
      results.push(...nested);
    } else if (entry.isFile()) {
      results.push(path.relative(rootDir, fullPath));
    }
  }

  return results;
}

async function main() {
  try {
    const info = await stat(OUT_DIR);
    if (!info.isDirectory()) {
      throw new Error("out is not a directory");
    }
  } catch {
    console.error(
      `[build-sw] Export directory not found at ${OUT_DIR}. Run "next build" first.`,
    );
    process.exitCode = 1;
    return;
  }

  const relativePaths = await collectRelativeFilePaths(OUT_DIR);
  const includedFiles = [];

  for (const relativePath of relativePaths) {
    if (toPrecacheUrl(relativePath) === null) {
      continue;
    }
    const content = await readFile(path.join(OUT_DIR, relativePath));
    includedFiles.push({ relativePath, content });
  }

  const manifest = buildSwManifest(includedFiles);
  const serviceWorkerSource = renderServiceWorker(manifest);

  await writeFile(SW_OUTPUT_PATH, serviceWorkerSource, "utf8");
  console.log(
    `[build-sw] Wrote out/sw.js (${manifest.urls.length} files, cache ${manifest.cacheName}).`,
  );
}

main().catch((error) => {
  console.error("[build-sw] Failed to generate out/sw.js:", error);
  process.exitCode = 1;
});
