const fs = require("fs");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const { Anthropic } = require("@anthropic-ai/sdk");
const { AxeBuilder } = require("@axe-core/playwright"); // <-- ADDED IMPORT
import puppeteer from "puppeteer";

/**
 * Converts a file to a generative part for multimodal AI models
 * @param {string} path - Path to the file to convert
 * @param {string} mimeType - MIME type of the file (e.g., 'image/png')
 * @returns {Object} An object with inlineData containing base64 data and mimeType
 */
function fileToGenerativePart(path, mimeType) {
  return {
    inlineData: { data: fs.readFileSync(path).toString("base64"), mimeType },
  };
}

/**
 * Initializes and configures a Google Generative AI model
 * @returns {Object} Configured Google AI model instance ready for use
 */
function initializeGoogleAIModel() {
  // Initialize the Google AI client
  const genAI = new GoogleGenerativeAI(process.env.API_KEY);

  // Get a reference to the generative model
  const model = genAI.getGenerativeModel({ model: process.env.MODEL_NAME });

  return model;
}

/**
 * Initializes and configures a Claude AI model from Anthropic
 * @returns {Object} Object with methods that provide a wrapper around the Claude API
 * with interfaces compatible with the Google AI model format
 */
function initializeClaudeAIModel() {
  // Initialize the Anthropic client
  const anthropic = new Anthropic({
    apiKey: process.env.API_KEY,
  });

  // Return a wrapper function that uses the specified Claude model
  return {
    /**
     * Generates content using Claude model with compatibility for Gemini-style inputs
     * @param {Array|Object|string} input - Input in various formats (array, object with messages, or string)
     * @returns {Promise<Object>} Response wrapper with text method for compatibility
     */
    generateContent: async (input) => {
      let messages;

      // Handle different input formats for compatibility with Gemini-style calls
      if (Array.isArray(input)) {
        // Convert Gemini-style array input to Claude messages format
        const textContent = [];
        const imageContent = [];

        for (const item of input) {
          if (typeof item === "string") {
            textContent.push({ type: "text", text: item });
          } else if (item && item.inlineData) {
            // Handle Gemini-style image format
            imageContent.push({
              type: "image",
              source: {
                type: "base64",
                media_type: item.inlineData.mimeType,
                data: item.inlineData.data,
              },
            });
          }
        }

        messages = [
          {
            role: "user",
            content: [...textContent, ...imageContent],
          },
        ];
      } else if (
        Array.isArray(input) === false &&
        typeof input === "object" &&
        input.messages
      ) {
        // Already in Claude format
        messages = input.messages;
      } else {
        // Single string input
        messages = [
          {
            role: "user",
            content: [{ type: "text", text: input }],
          },
        ];
      }

      const response = await anthropic.messages.create({
        model: process.env.MODEL_NAME,
        max_tokens: 4000,
        messages: messages,
      });

      // Wrap response to match Gemini-style interface
      return {
        response: {
          text: () => response.content[0].text,
        },
      };
    },

    /**
     * Generates content with images using Claude's multimodal capabilities
     * @param {string} prompt - Text prompt to send to the model
     * @param {Array} images - Array of image objects with mimeType and data properties
     * @returns {Promise<Object>} Raw Claude API response
     */
    generateContentWithImages: async (prompt, images = []) => {
      const messages = [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            ...images.map((img) => ({
              type: "image",
              source: {
                type: "base64",
                media_type: img.mimeType,
                data: img.data,
              },
            })),
          ],
        },
      ];

      const response = await anthropic.messages.create({
        model: process.env.MODEL_NAME,
        max_tokens: 40000,
        messages: messages,
      });
      return response;
    },
  };
}

/**
 * Dynamically selects and initializes the appropriate AI model based on environment variables
 * @returns {Object} Initialized AI model instance (either Google or Claude)
 * @throws {Error} If the model name environment variable is not supported
 */
function initializeAIModel() {
  // Dynamically choose AI model based on MODEL_NAME environment variable
  const modelName = process.env.MODEL_NAME;

  if (modelName && modelName.toLowerCase().startsWith("gemini")) {
    return initializeGoogleAIModel();
  } else if (modelName && modelName.toLowerCase().startsWith("claude")) {
    return initializeClaudeAIModel();
  } else {
    throw new Error(
      `Unsupported model: ${modelName}. Model name must start with 'gemini' or 'claude'.`
    );
  }
}

// --- UTILITY FUNCTIONS FOR ACCESSIBILITY TESTING ---

/**
 * Ensures required directories exist for accessibility reports and screenshots
 * @param {string[]} directories - Array of directory paths to create
 */
function ensureDirectoriesExist(
  directories = ["accessibility-reports", "screenshots"]
) {
  directories.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
}

/**
 * Captures accessibility data and screenshot for a page
 * @param {Page} page - Playwright page object
 * @param {string} projectName - Name of the project for file naming
 * @returns {Promise<{accessibilitySnapshot: Object, screenshotPath: string}>} Object containing accessibility data and screenshot path
 */
async function captureAccessibilityData(page, projectName) {
  console.log("\n--- STAGE 1: Capturing Page Context ---");

  // 1. Get the computed Accessibility Tree (rich, structured data)
  const accessibilitySnapshot = await page.accessibility.snapshot();
  console.log("  Captured Accessibility Tree Snapshot.");

  // 2. Get the full page screenshot (visual context)
  const screenshotPath = `screenshots/${projectName}-page-context.png`;
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`  Captured Full Page Screenshot at ${screenshotPath}`);

  return { accessibilitySnapshot, screenshotPath };
}

/**
 * Performs AI analysis on accessibility data, screenshot, and Axe results
 * @param {Object} axeResults - The results from the Axe-Core scan
 * @param {Object} accessibilitySnapshot - Accessibility tree snapshot
 * @param {string} screenshotPath - Path to screenshot file
 * @param {string} pageUrl - URL of the page being analyzed
 * @param {Object} ruleSet - AXE ruleset to use for analysis
 * @returns {Promise<Object>} - AI analysis report
 */
async function performAIAnalysis(
  axeResults, // <-- ADDED axeResults PARAMETER
  accessibilitySnapshot,
  screenshotPath,
  pageUrl,
  ruleSet
) {
  console.log(
    "\n--- STAGE 2: Sending Full Context to Multimodal AI for Analysis ---"
  );

  try {
    const model = initializeAIModel();
    const { buildAccessibilityPrompt } = require("./prompt.constants.js");

    // Pass the new axeResults to the prompt builder
    const prompt = buildAccessibilityPrompt(
      axeResults, // <-- PASS IT HERE
      accessibilitySnapshot,
      ruleSet,
      pageUrl
    );

    const imagePart = fileToGenerativePart(screenshotPath, "image/png");
    const result = await model.generateContent([prompt, imagePart]);
    
    const responseText = result.response
      .text()
      .replace(/^\s*```json\s*\n?/, "")
      .replace(/\n?\s*```\s*$/, "")
      .trim();

    return JSON.parse(responseText);
  } catch (error) {
    console.error("\nError during Multimodal AI Analysis:", error);
    throw new Error(`The AI analysis call failed: ${error.message}`);
  }
}

/**
 * Saves the accessibility report to a JSON file
 * @param {Object} report - The accessibility report object
 * @param {string} projectName - Name of the project for file naming
 * @param {string} suffix - Optional suffix for the filename (default: 'report')
 * @returns {string} - Path to the saved report file
 */
function saveAccessibilityReport(report, projectName, suffix = "report") {
  console.log("\n--- STAGE 3: FINAL REPORTING ---");

  const finalReportString = JSON.stringify(report, null, 2);
  const reportPath = `accessibility-reports/${projectName}-${suffix}-${Date.now()}.json`;

  console.log("\n--- ACCESSIBILITY REPORT ---");
  console.log(finalReportString);
  console.log("--- END OF REPORT ---\n");

  fs.writeFileSync(reportPath, finalReportString);
  console.log(`Final report saved to ${reportPath}`);

  return reportPath;
}

/**
 * Complete and UNIFIED accessibility analysis workflow
 * @param {Page} page - Playwright page object
 * @param {string} url - URL to analyze
 * @param {string} projectName - Name of the project
 * @param {Object} ruleSet - AXE ruleset to use
 * @param {string} suffix - Optional suffix for report filename
 * @returns {Promise<{report: Object, reportPath: string}>}
 */
async function runAccessibilityAnalysis(
  page,
  url,
  projectName,
  ruleSet,
  suffix = "report"
) {
  // Navigate to the URL
  await page.goto(url);

  // Ensure required directories exist
  ensureDirectoriesExist();

  // --- NEW UNIFIED WORKFLOW ---
  console.log("\n--- STAGE 1: Capturing Page Context (Axe + Playwright) ---");

  // 1. Run Axe-Core scan first
  const axeResults = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  console.log("  Captured Axe-Core Scan Results.");

  // 2. Capture Playwright data
  const { accessibilitySnapshot, screenshotPath } =
    await captureAccessibilityData(page, projectName);

  // 3. Perform AI analysis using BOTH Axe and Playwright data
  const report = await performAIAnalysis(
    axeResults, // <-- PASS AXE RESULTS
    accessibilitySnapshot,
    screenshotPath,
    page.url(),
    ruleSet
  );

  // 4. Save the final, unified report
  const reportPath = saveAccessibilityReport(report, projectName, suffix);

  return { report, reportPath };
}

module.exports = {
  fileToGenerativePart,
  initializeGoogleAIModel,
  initializeClaudeAIModel,
  initializeAIModel,
  ensureDirectoriesExist,
  captureAccessibilityData,
  performAIAnalysis,
  saveAccessibilityReport,
  runAccessibilityAnalysis,
};
