import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const outDir = "/opt/cursor/artifacts";
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

await page.emulateMedia({ colorScheme: "light" });
await page.goto("http://localhost:3000/create", { waitUntil: "networkidle" });
await page.waitForTimeout(400);

const picker = page.locator("fieldset").filter({ hasText: "Accent color" });
await picker.scrollIntoViewIfNeeded();
await picker.screenshot({ path: `${outDir}/screenshot_picker_all_eight_light.png` });

const labels = ["Blue", "Orange", "Gold", "Teal", "Green", "Rose", "Violet", "Charcoal"];
for (const label of labels) {
  await page.locator(`label[for="accent-color-${label.toLowerCase()}"]`).click();
  await page.waitForTimeout(120);
}
await picker.screenshot({ path: `${outDir}/screenshot_picker_charcoal_selected_light.png` });

await page.locator('label[for="accent-color-orange"]').click();
await page.waitForTimeout(120);
await picker.screenshot({ path: `${outDir}/screenshot_picker_orange_selected_light.png` });

await page.locator('label[for="accent-color-gold"]').click();
await page.waitForTimeout(120);
await picker.screenshot({ path: `${outDir}/screenshot_picker_gold_selected_light.png` });

await page.emulateMedia({ colorScheme: "dark" });
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(400);
const pickerDark = page.locator("fieldset").filter({ hasText: "Accent color" });
await pickerDark.scrollIntoViewIfNeeded();
await page.locator('label[for="accent-color-gold"]').click();
await page.waitForTimeout(120);
await pickerDark.screenshot({ path: `${outDir}/screenshot_picker_gold_selected_dark.png` });
await pickerDark.screenshot({ path: `${outDir}/screenshot_picker_all_eight_dark.png` });

await browser.close();
console.log("done");
