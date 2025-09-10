// your-test-file.spec.js

const { test, expect } = require("@playwright/test");

const dotenv = require("dotenv");
const { AXE_RULESET } = require("../helpers/rule.constants");
const { runAccessibilityAnalysis } = require("../helpers/utils");

dotenv.config();

test.describe.only("Playwright - AI Accessibility Agent", () => {
  test("CommetChat audit", async ({ page }) => {
    test.setTimeout(180000); // Allow ample time for the comprehensive multimodal call

    const url = "https://pre-comet-chat.netlify.app/";
    const projectName = test.info().title;

    try {
      await runAccessibilityAnalysis(page, url, projectName, AXE_RULESET);
    } catch (error) {
      console.error("\nAccessibility analysis failed:", error);
      test.fail(true, `The AI analysis call failed: ${error.message}`);
    }
  });

  test("CodePen audit", async ({ page }) => {
    test.setTimeout(180000); // Allow ample time for the comprehensive multimodal call

    const url = "https://codepen.io/";
    const projectName = test.info().title;

    try {
      await runAccessibilityAnalysis(page, url, projectName, AXE_RULESET);
    } catch (error) {
      console.error("\nAccessibility analysis failed:", error);
      test.fail(true, `The AI analysis call failed: ${error.message}`);
    }
  });
});
