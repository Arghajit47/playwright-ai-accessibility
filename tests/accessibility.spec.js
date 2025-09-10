// @ts-check
import { test } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { createHtmlReport } from "axe-html-reporter";
import fs from "fs";

// Ensure the output directory exists
const reportDir = "accessibility-reports";
if (!fs.existsSync(reportDir)) {
  fs.mkdirSync(reportDir, { recursive: true });
}

test("has title", async ({ page }) => {
  // Go to URL to test
  await page.goto("https://pre-comet-chat.netlify.app/");

  // Run axe DevTools accessibility scan
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    // .withRules(["color-contrast", "image-alt"])
    .analyze();

  // Create HTML report
  createHtmlReport({
    results,
    options: {
      outputDir: "axe-reports",
      reportFileName: `accessibility-report-${new Date().toISOString()}.html`,
    },
  });
});
