import { chromium } from "playwright";
import { mkdirSync } from "fs";

const BASE = "http://localhost:3000";
const OUT = "screenshots";
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

async function shot(name) {
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  console.log("captured", name);
}

const nextBtn = () => page.getByRole("button", { name: "Next →", exact: true });

// Fill any empty text fields and ensure at least one choice is picked,
// so required questions don't block the Next button.
async function satisfyStep() {
  const inputs = page.locator('input[type="text"], input[type="url"], textarea');
  const n = await inputs.count();
  for (let i = 0; i < n; i++) {
    const el = inputs.nth(i);
    if ((await el.inputValue()) === "") await el.fill("Sample answer for demo");
  }
  const choices = page.locator("button.choice");
  if ((await choices.count()) > 0) {
    const hasActive = await page.locator("button.choice-active").count();
    if (!hasActive) await choices.first().click();
  }
}

// 1. Landing page
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await shot("01-home");

// 2. Questionnaire intro
await page.goto(`${BASE}/questionnaire`, { waitUntil: "networkidle" });
await shot("02-questionnaire-intro");

await page.locator("input").first().fill("Jordan Owner");
await nextBtn().click();
await page.waitForTimeout(400);
await shot("03-questionnaire-section1");

// advance through sections until we reach Brand Personality (sliders)
for (let i = 0; i < 3; i++) {
  await satisfyStep();
  await nextBtn().click();
  await page.waitForTimeout(300);
}
await shot("04-questionnaire-sliders");

// 3. Workshop intro
await page.goto(`${BASE}/workshop`, { waitUntil: "networkidle" });
await shot("05-workshop-intro");
await page.locator("input").first().fill("Jordan Owner");
await nextBtn().click();
await page.waitForTimeout(400);
await shot("06-workshop-section1");

// 4. Brief page
await page.goto(`${BASE}/brief`, { waitUntil: "networkidle" });
await shot("07-brief");

await browser.close();
console.log("done");
