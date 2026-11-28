// doppio-poster: copy the proof of posting (POST.json) from the bot
// directory into the output folder, so the submission can be verified.

import { copyFile, mkdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// Where the bot keeps its files; overridable for local testing.
const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";

// Where the finished proof should land; also overridable.
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The single file that proves the poster was posted on X.
const proofName = "POST.json";

try {
  // Make sure the destination exists before we try to write into it.
  await mkdir(outputDir, { recursive: true });

  // Move the proof file across, keeping its exact contents.
  await copyFile(join(botDir, proofName), join(outputDir, proofName));

  // Double-check the copy landed and holds a real X status URL.
  const copied = JSON.parse(await readFile(join(outputDir, proofName), "utf8"));
  if (typeof copied.url !== "string" || !copied.url.startsWith("https://x.com/") || !copied.url.includes("/status/")) {
    throw new Error(`${proofName} does not contain a valid X status URL`);
  }

  console.log(`Copied ${proofName} from ${botDir} to ${outputDir}.`);
} catch (error) {
  // If anything failed, the proof never arrived: say so and stop.
  console.error(`Failed to copy ${proofName}: ${error.message}`);
  process.exit(1);
}
