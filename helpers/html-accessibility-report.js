const fs = require("fs");
const path = require("path");

// --- Configuration ---
// The directory where your JSON reports are located and where HTML reports will be saved.
const REPORTS_DIR = "accessibility-reports";

/**
 * A simple utility to escape HTML characters to prevent XSS.
 * @param {string} unsafe - The string to escape.
 * @returns {string} - The escaped string.
 */
function escapeHtml(unsafe) {
  if (typeof unsafe !== "string") return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

/**
 * Generates the full HTML content for a single accessibility report.
 * @param {object} reportData - The parsed JSON data for the report.
 * @returns {string} - The complete HTML document as a string.
 */
function createHtmlContent(reportData) {
  const { summary, issues } = reportData;

  const getSeverityClass = (severity) => {
    const lowerSeverity = severity.toLowerCase();
    if (lowerSeverity === "high") return "severity-high";
    if (lowerSeverity === "medium") return "severity-medium";
    if (lowerSeverity === "low") return "severity-low";
    return "";
  };

  // Generate a table row for each issue
  const issuesHtml = issues
    .map(
      (issue) => `
        <tr data-severity="${issue.severity.toLowerCase()}">
            <td><span class="severity ${getSeverityClass(
              issue.severity
            )}">${escapeHtml(issue.severity)}</span></td>
            <td class="issue-details">
                <p><strong>Description:</strong> ${escapeHtml(
                  issue.description
                )}</p>
                <p><strong>Impact:</strong> ${escapeHtml(issue.impact)}</p>
                <p><strong>Solution:</strong> ${escapeHtml(issue.solution)}</p>
            </td>
            <td class="rule">
                ${escapeHtml(issue.ruleId)}<br>
                <a href="${escapeHtml(
                  issue.helpUrl
                )}" target="_blank" rel="noopener noreferrer">Learn more</a>
            </td>
            <td>
                <div class="locator">${escapeHtml(issue.elementLocator)}</div>
                <pre><code>${escapeHtml(issue.elementSnippet)}</code></pre>
            </td>
        </tr>
    `
    )
    .join("\n");

  // Return the full HTML template with dynamic data injected
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(summary.pageTitle)}</title>
    <style>
        :root {
            --color-high: #D32F2F;
            --color-medium: #F57C00;
            --color-low: #FBC02D;
            --color-border: #e0e0e0;
            --color-text-primary: #212121;
            --color-text-secondary: #757575;
            --color-bg-light: #f9f9f9;
            --color-bg-code: #eeeeee;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif;
            line-height: 1.6;
            color: var(--color-text-primary);
            background-color: #fff;
            margin: 0;
            padding: 1.5em;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        header {
            border-bottom: 2px solid var(--color-border);
            padding-bottom: 1em;
            margin-bottom: 2em;
        }
        header h1 {
            font-size: 2em;
            margin: 0;
        }
        header p {
            font-size: 1.1em;
            color: var(--color-text-secondary);
            margin: 0.25em 0 0;
        }
        header a {
            color: #1565C0;
            text-decoration: none;
        }
        header a:hover {
            text-decoration: underline;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 1.5em;
            margin-bottom: 2.5em;
        }
        .summary-card {
            border: 1px solid var(--color-border);
            border-radius: 8px;
            padding: 1em;
            text-align: center;
            background-color: var(--color-bg-light);
            cursor: pointer;
            transition: all 0.3s ease;
        }
        .summary-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }
        .summary-card.active {
            background-color: #e3f2fd;
            border-color: #2196f3;
            box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);
        }
        .summary-card .count {
            display: block;
            font-size: 2.5em;
            font-weight: bold;
        }
        .summary-card .label {
            font-size: 1em;
            color: var(--color-text-secondary);
        }
        .summary-card .count-total { color: var(--color-text-primary); }
        .summary-card .count-high { color: var(--color-high); }
        .summary-card .count-medium { color: var(--color-medium); }
        .summary-card .count-low { color: var(--color-low); }
        
        table {
            width: 100%;
            border-collapse: collapse;
            border: 1px solid var(--color-border);
        }
        th, td {
            padding: 12px 15px;
            text-align: left;
            border-bottom: 1px solid var(--color-border);
        }
        thead th {
            background-color: var(--color-bg-light);
            font-weight: bold;
        }
        tbody tr:nth-of-type(even) {
            background-color: var(--color-bg-light);
        }
        .severity {
            padding: 0.3em 0.6em;
            border-radius: 12px;
            font-weight: bold;
            font-size: 0.85em;
            white-space: nowrap;
            color: #fff;
        }
        .severity-high { background-color: var(--color-high); }
        .severity-medium { background-color: var(--color-medium); }
        .severity-low { background-color: var(--color-low); color: var(--color-text-primary); }

        .issue-details p { margin: 0 0 0.8em 0; }
        .issue-details strong { display: block; margin-bottom: 0.2em; color: var(--color-text-primary); }
        .rule a { color: #1565C0; text-decoration: none; }
        .rule a:hover { text-decoration: underline; }
        pre { background-color: var(--color-bg-code); padding: 10px; border-radius: 4px; white-space: pre-wrap; word-break: break-all; margin: 0; }
        code { font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace; font-size: 0.9em; }
        .locator { font-family: monospace; font-size: 0.85em; color: var(--color-text-secondary); margin-bottom: 0.5em; word-break: break-all; }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>${escapeHtml(summary.pageTitle)}</h1>
            <p>Audited URL: <a href="http://${escapeHtml(
              summary.auditUrl
            )}" target="_blank" rel="noopener noreferrer">${escapeHtml(
    summary.auditUrl
  )}</a></p>
        </header>

        <main>
            <section class="summary">
                <div class="summary-card active" data-filter="all">
                    <span class="count count-total">${
                      summary.totalIssues
                    }</span>
                    <span class="label">Total Issues</span>
                </div>
                <div class="summary-card" data-filter="high">
                    <span class="count count-high">${
                      summary.issueCounts.High
                    }</span>
                    <span class="label">High Severity</span>
                </div>
                <div class="summary-card" data-filter="medium">
                    <span class="count count-medium">${
                      summary.issueCounts.Medium
                    }</span>
                    <span class="label">Medium Severity</span>
                </div>
                <div class="summary-card" data-filter="low">
                    <span class="count count-low">${
                      summary.issueCounts.Low
                    }</span>
                    <span class="label">Low Severity</span>
                </div>
            </section>

            <section class="issues-table">
                <table>
                    <thead>
                        <tr>
                            <th style="width:10%;">Severity</th>
                            <th style="width:45%;">Description & Solution</th>
                            <th style="width:15%;">Rule</th>
                            <th style="width:30%;">Element</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${issuesHtml}
                    </tbody>
                </table>
            </section>
        </main>
    </div>
    
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const summaryCards = document.querySelectorAll('.summary-card');
            const tableRows = document.querySelectorAll('.issues-table tbody tr');
            
            // Add click event listeners to summary cards
            summaryCards.forEach(card => {
                card.addEventListener('click', function() {
                    // Remove active class from all cards
                    summaryCards.forEach(c => c.classList.remove('active'));
                    
                    // Add active class to clicked card
                    this.classList.add('active');
                    
                    // Get the filter type
                    const filter = this.getAttribute('data-filter');
                    
                    // Filter the table rows
                    tableRows.forEach(row => {
                        const severity = row.getAttribute('data-severity');
                        
                        if (filter === 'all') {
                            // Show all rows
                            row.style.display = '';
                        } else if (severity === filter) {
                            // Show rows matching the selected severity
                            row.style.display = '';
                        } else {
                            // Hide rows that don't match
                            row.style.display = 'none';
                        }
                    });
                });
            });
        });
    </script>
</body>
</html>`;
}

/**
 * Main function to run the report generation process.
 */
function main() {
  const reportsPath = path.resolve(__dirname, "..", REPORTS_DIR);

  console.log(`Scanning for JSON files in: ${reportsPath}`);

  // Check if the directory exists
  if (!fs.existsSync(reportsPath)) {
    console.error(
      `Error: Directory not found at '${reportsPath}'. Please create it and add your JSON reports.`
    );
    return;
  }

  // Read all files from the directory
  const files = fs.readdirSync(reportsPath);

  const jsonFiles = files.filter((file) => file.endsWith(".json"));

  if (jsonFiles.length === 0) {
    console.warn(`No JSON files found in '${REPORTS_DIR}'.`);
    return;
  }

  // Process each JSON file
  jsonFiles.forEach((jsonFile) => {
    const jsonFilePath = path.join(reportsPath, jsonFile);
    const htmlFilePath = path.join(
      reportsPath,
      jsonFile.replace(".json", ".html")
    );

    try {
      console.log(`Processing: ${jsonFile}`);

      // Read and parse the JSON file
      const jsonData = JSON.parse(fs.readFileSync(jsonFilePath, "utf-8"));

      // Generate HTML content from the JSON data
      const htmlContent = createHtmlContent(jsonData);

      // Write the new HTML file
      fs.writeFileSync(htmlFilePath, htmlContent);

      console.log(`  -> Successfully created: ${path.basename(htmlFilePath)}`);
    } catch (error) {
      console.error(`Failed to process ${jsonFile}. Error: ${error.message}`);
    }
  });

  console.log("\nReport generation complete.");
}

// Run the script
main();
