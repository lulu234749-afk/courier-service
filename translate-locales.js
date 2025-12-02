// translate-locales.js (ESM) — writes to ./message/<lang>.json
import fs from "fs-extra";
import path from "path";
import translate from "@vitalets/google-translate-api";
import chokidar from "chokidar";

const baseLang = "en";
const targetLangs = ["zh", "fr", "es", "de", "ar"]; // do NOT include baseLang here
const messagesDir = path.resolve("./message"); // <-- points to your message/ folder
const baseFile = path.join(messagesDir, `${baseLang}.json`);

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/** translate a single text with simple retry */
async function translateText(text, lang, retries = 2) {
  try {
    const res = await translate(text, { to: lang });
    return res.text;
  } catch (err) {
    if (retries > 0) {
      console.warn(`Retrying translate for "${text}" -> ${lang} (${retries} left)`);
      await sleep(300);
      return translateText(text, lang, retries - 1);
    }
    console.error(`❌ Translation failed for "${text}" to ${lang}:`, err?.message || err);
    // fall back to original text to keep file valid
    return text;
  }
}

/** recursively translate only new/changed fields */
async function translateObject(baseObj, existingObj = {}, lang) {
  const output = Array.isArray(baseObj) ? [] : {};
  // If baseObj is array, map entries
  if (Array.isArray(baseObj)) {
    for (let i = 0; i < baseObj.length; i++) {
      const value = baseObj[i];
      const existingVal = (existingObj && existingObj[i]) || undefined;
      if (typeof value === "string") {
        // translate strings (if existing missing/empty)
        if (!existingVal || existingVal.trim() === "" || existingVal === value) {
          output[i] = await translateText(value, lang);
        } else {
          output[i] = existingVal;
        }
      } else if (typeof value === "object" && value !== null) {
        output[i] = await translateObject(value, existingVal || {}, lang);
      } else {
        output[i] = value;
      }
      // small delay to avoid hitting translate rate
      await sleep(50);
    }
    return output;
  }

  // object case
  for (const [key, value] of Object.entries(baseObj)) {
    const existingVal = existingObj?.[key];
    if (typeof value === "string") {
      if (!existingVal || existingVal.trim() === "" || existingVal === value) {
        output[key] = await translateText(value, lang);
      } else {
        output[key] = existingVal;
      }
    } else if (typeof value === "object" && value !== null) {
      output[key] = await translateObject(value, existingVal || {}, lang);
    } else {
      output[key] = value;
    }
    await sleep(20);
  }
  return output;
}

async function translateLocales() {
  console.log(`\n🌍 Syncing translations from ${baseLang}.json (in ${messagesDir})...`);

  if (!(await fs.pathExists(baseFile))) {
    console.error(`✖ Base file not found: ${baseFile}`);
    console.error("Create the base file (message/en.json) with your English messages and re-run.");
    process.exit(1);
  }

  const baseData = await fs.readJson(baseFile);

  for (const lang of targetLangs) {
    // skip if same as base for safety
    if (lang === baseLang) continue;

    const outPath = path.join(messagesDir, `${lang}.json`);
    let existingData = {};

    if (await fs.pathExists(outPath)) {
      existingData = await fs.readJson(outPath);
    }

    console.log(`🔁 Translating ${baseLang} → ${lang} (only new/changed keys)...`);
    const updatedData = await translateObject(baseData, existingData, lang);

    await fs.ensureDir(messagesDir);
    await fs.writeJson(outPath, updatedData, { spaces: 2 });
    console.log(`✅ ${path.basename(outPath)} updated`);
  }

  console.log("🎉 All locales synced!");
}

function watchBaseFile() {
  console.log(`👀 Watching ${baseFile} for changes...`);
  const watcher = chokidar.watch(baseFile, { ignoreInitial: true });
  watcher.on("change", async () => {
    console.log(`\n✏️ Detected changes in ${baseFile} — syncing updates...`);
    try {
      await translateLocales();
    } catch (err) {
      console.error("Error during sync:", err);
    }
  });
}

async function main() {
  await translateLocales();
  watchBaseFile();
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
