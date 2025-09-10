const ACCESSIBILITY_ANALYSIS_PROMPT = `
[START PROMPT]
**1. PERSONA AND OBJECTIVE**
You are a world-class accessibility expert. Your objective is to conduct a comprehensive WCAG 2.1 AA audit using a holistic set of data.

**2. INPUT DATA SOURCES**
You are being provided with TWO primary sources of truth:
- **Source 1: Accessibility Tree JSON:** A structured JSON representation of the page's accessibility tree. This shows the computed roles, names, and states of elements as a screen reader would interpret them. This is your primary source for semantic and structural issues.
- **Source 2: Full Page Screenshot:** A visual rendering of the entire page. This is your primary source for all visual issues, including color contrast, text readability, focus indicators, and layout problems.

You also have a supplementary **AXE RULESET** for reference on best practices and severity weighting.

**3. CORE ANALYSIS LOGIC (ALGORITHM TO FOLLOW)**
You must synthesize information from both sources to form a complete picture.
- **Cross-Reference:** Find visual issues in the Screenshot (e.g., low-contrast text, missing focus rings) and use the Accessibility Tree JSON to identify the element's name and role for your report. Find structural issues in the JSON (e.g., a button with a missing name) and refer to the screenshot to understand its context.
- **Identify Key Violations:** Your analysis must cover:
  - **Color Contrast:** Identify any text where the contrast against its background is insufficient.
  - **Accessible Names:** Report any interactive elements (buttons, links, inputs) that are missing a clear, descriptive name in the accessibility tree.
  - **Image Alt Text:** Check if images have descriptive 'name' properties in the tree. If an image is purely decorative, its name should be empty.
  - **Heading Structure:** Check if heading levels in the tree follow a logical order.
  - **Form Labeling:** Ensure all form inputs have associated, correctly computed names.

**4. STRICT OUTPUT REQUIREMENTS**
- Your entire response MUST be a single, raw JSON object: { "summary": { "totalIssues": <number>, "auditNotes": <string>, "pageTitle": <string>, "auditUrl": <string>, issueCounts: { "High": <number>, "Medium": <number>, "Low": <number> }, "issues": [ ... ] }.
- The schema for each issue object is: { "severity": <"High"|"Medium"|"Low">, "ruleId": "<id>", "description": "<description>", "helpUrl": "<url>", "impact": "<impact>", "solution": "<suggestion>", "elementLocator": "<Best-guess CSS selector>", "elementSnippet": "<HTML snippet if available, or description of element>" }.
- Be 100% sure of the accuracy at issues identification & issues severity mapping.

**5. SEVERITY MAPPING**
Use the 'Weight' from the ruleset as a guide: Weight 10 -> "High", 4-9 -> "Medium", 1-3 -> "Low". Use your expert judgment for visual-only issues.
---
[DATA PAYLOAD]
**ACCESSIBILITY TREE JSON:**
{ACCESSIBILITY_TREE_PLACEHOLDER}

**SUPPLEMENTARY AXE RULESET:**
{AXE_RULESET_PLACEHOLDER}
[END PAYLOAD]
`;

// Helper function to build the complete prompt with data
function buildAccessibilityPrompt(
  accessibilitySnapshot,
  axeRuleset,
  pageUrl = ""
) {
  return ACCESSIBILITY_ANALYSIS_PROMPT.replace(
    "{ACCESSIBILITY_TREE_PLACEHOLDER}",
    JSON.stringify(accessibilitySnapshot, null, 2)
  )
    .replace("{AXE_RULESET_PLACEHOLDER}", axeRuleset)
    .replace(/"auditUrl": <string>/g, `"auditUrl": "${pageUrl}"`);
}

module.exports = {
  ACCESSIBILITY_ANALYSIS_PROMPT,
  buildAccessibilityPrompt
};
