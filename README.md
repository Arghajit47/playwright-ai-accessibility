# Playwright Accessibility Testing Suite

A comprehensive accessibility testing framework built with Playwright, Axe-Core, and AI-powered analysis using Google Gemini and Claude models. This suite provides automated accessibility audits with detailed reporting, interactive HTML reports, and AI-driven insights.

## ✨ Features

- **Core Functionality**:
  - Automated accessibility testing with Playwright
  - Axe-Core integration for standards-based accessibility validation
  - AI-powered analysis of accessibility issues
  - Full-page screenshots for visual context
  - Comprehensive accessibility tree capture
  - Multi-Browser Support
  - Configurable Rules

### AI Model Support

- **Google Gemini**: Vision and text analysis capabilities
- **Claude AI**: Advanced accessibility analysis and recommendations
- **Multimodal Analysis**: Combines visual screenshots with accessibility tree data

### Report Features

- **JSON Reports**: Structured data for programmatic analysis
- **Interactive HTML Reports**:
  - Filterable by severity (High, Medium, Low)
  - Visual summary cards with issue counts
  - Detailed issue descriptions with solutions
  - Element locators and code snippets
  - WCAG guidelines references

## 📂 Project Structure

```bash
playwright-accessibility/
├── .env                           # Environment configuration
├── .github/workflows/             # CI/CD workflows
├── accessibility-reports/         # Generated accessibility reports (JSON/HTML)
├── axe-reports/                  # Generated axe-core reports (HTML)
├── helpers/                      # Utility functions and constants
│   ├── html-accessibility-report.js  # HTML report generator
│   ├── prompt.constants.js           # AI prompt templates
│   ├── rule.constants.js             # WCAG rules and weights
│   └── utils.js                      # Core utility functions
├── screenshots/                  # Test screenshots
├── tests/                       # Test specifications
│   ├── accessibility.spec.js       # Basic accessibility tests
│   ├── ai-accessibility.spec.js          # AI-powered accessibility tests
├── package.json                 # Dependencies and scripts
├── playwright.config.js         # Playwright configuration
└── README.md                   # Readme file
```

## 🛠 Installation

1. **Clone the repository**:

   ```bash
   git clone <repository-url>
   cd playwright-accessibility
   ```

2. **Install dependencies**:

   ```bash
   npm install
   npx playwright install
   ```

3. **Environment Setup**:
   Create a `.env` file with your API keys:

   ```bash
   API_KEY=your_claude_api_key_here or, your_gemini_api_key_here
   MODEL_NAME=gemini-2.5-pro  # or claude-3-sonnet-20240229
   ```

## 🖥️ Usage

### Running Tests

**Basic Accessibility Test**:

```bash
npx playwright test tests/accessibility.spec.js
```

**AI-Powered Analysis**:

```bash
npx playwright test tests/ai-accessibility.spec.js
```

**All Tests**:

```bash
npx playwright test
```

### Viewing Reports

**Interactive HTML Report**: Generate AI generated Custom HTML Reports for all the json files present inside `accessibility-reports/` directory

```bash
npm run report
```

**AI generated Custom HTML Reports**: AI accessibility report HTML files in `accessibility-reports/`

**Generic HTML Reports**: Axe-Core accessibility report HTML files in `axe-reports/`

## 🔧 Configuration

### AI Model Selection

Set the `MODEL_NAME` environment variable:

- `gemini-2.5-pro` - Google Gemini
- `claude-3-sonnet-20240229` - Claude AI

### Test Configuration

Modify `playwright.config.js` for:

- Browser selection
- Viewport settings
- Test timeouts
- Report configuration

## 📊 Report Types

### 1. JSON Reports

Structured data format containing:

- Test metadata (URL, timestamp, browser)
- Accessibility violations with severity levels
- AI analysis and recommendations
- Element locators and snippets

### 2. Interactive HTML Reports

User-friendly reports featuring:

- **Summary Dashboard**: Overview of issues by severity
- **Interactive Filtering**: Click severity cards to filter issues
- **Detailed Issue Cards**: Complete issue information
- **WCAG References**: Direct links to accessibility guidelines
- **Visual Context**: Screenshots and element highlighting

## ⚙️ Test Architecture

### AI Accessibility Testing Workflow

#### Phase 1: Setup & Data Capture

- Initialize browser and navigate to target URL
- Capture the page's accessibility tree with Playwright
- Run Axe-Core scan to identify standards-based accessibility issues
- Take full-page screenshot for visual context

#### Phase 2: Core AI Analysis

- Process accessibility data from both Playwright and Axe-Core
- Format data for optimal AI processing
- Submit to AI model (Google Gemini or Claude)
- Receive detailed analysis and recommendations

1. The test is initiated by the Playwright test runner
2. The system loads necessary configurations, including:
   - Target URL
   - API keys
3. Playwright navigates to the page and performs a holistic data capture:
   - Generates an Accessibility Tree Snapshot (`page.accessibility.snapshot()`)
     - Provides structured, semantic representation of the page
     - Represents page as seen by assistive technologies
   - Takes a Full-Page Screenshot (`page.screenshot()`)
     - Captures complete visual rendering
     - Enables contextual and stylistic analysis

#### AI Analysis Processing

1. System selects the configured AI model (e.g., Google Gemini 2.5 Pro)
2. Prompt Builder module:
   - Dynamically constructs detailed prompts
   - Injects structured Accessibility Tree
   - Incorporates reference ruleset
   - Includes screenshot as multi-part request
3. Multimodal AI performs cross-referenced analysis:
   - Correlates visual information from screenshots
   - Maps to structural data in accessibility tree
   - Example: Low-contrast button analysis includes both visual appearance and role/name

#### Phase 3: Reporting & Output

1. AI model returns findings in structured JSON format
2. Report Generator module produces two artifacts:
   - Raw `.json` file
     - For programmatic use
     - API integrations
   - Interactive `.html` file
     - Human-friendly review interface
     - Issue summaries
     - Filtering capabilities
     - Detailed violation cards

### Detailed Component Breakdown

The system utilizes a modular architecture that cleanly separates:

- Data inputs
- Core logic
- External services
- Reporting

This design promotes maintainability and scalability.

#### A. Data Inputs

1. **Accessibility Tree**

   - Primary data source for semantic/structural analysis
   - Provides computed roles, names, and properties
   - Maps all page elements

2. **Full-Page Screenshot**

   - Primary visual analysis source
   - Enables assessment of:
     - Color contrast
     - Layout
     - Focus indicators
     - Image content

3. **WCAG Ruleset** (`rule.constants.js`)
   - Supplementary knowledge base
   - Contains rule descriptions
   - Defines severity weights
   - Guides AI analysis

#### B. Orchestration Engine

1. **AccessibilityAuditor.js**

   - Central system controller
   - Manages workflow sequence:
     - Data capture
     - Prompt construction
     - AI service calls
     - Report generation

2. **PromptBuilder.js**
   - Specialized prompt construction utility
   - Combines:
     - Static ruleset
     - Dynamic page data
     - Tree and screenshot information

#### C. AI Abstraction Layer

### AIService.js

- Critical architectural component
- Abstracts AI model interactions
- Provides unified interface:
  - `getAnalysis(prompt, image)`
- Enables easy model switching:
  - Google Gemini
  - Anthropic Claude
  - Future AI models
- No workflow refactoring needed

#### D. Reporting Module

### ReportGenerator.js

- Processes AI Service JSON output
- Creates dual artifacts:
  1. Machine-readable `.json`
  2. Interactive `.html` report
- Primary interface for:
  - Developers
  - QA teams
- Provides actionable insights

### Core Functions (utils.js)

- **runAccessibilityAnalysis**: The main orchestration function that:
  1. Navigates to the specified URL
  2. Runs Axe-Core scan for standards-based accessibility testing
  3. Captures accessibility data from Playwright
  4. Performs AI analysis using both data sources
  5. Saves the final report

- **captureAccessibilityData**: Captures the accessibility tree and a full-page screenshot

- **performAIAnalysis**: Processes the combined Axe-Core results and accessibility tree data through the selected AI model

#### `saveAccessibilityReport(data, filename)`

Generates:

- JSON reports for data analysis
- HTML reports for human review

### AI Integration

#### Google Gemini Integration

- Vision API for screenshot analysis
- Generative AI for accessibility recommendations
- Configurable model parameters

#### Claude AI Integration

- Advanced text analysis
- Structured accessibility insights
- WCAG compliance checking

## 🎯 Accessibility Rules

The suite checks 50+ WCAG 2.1 AA rules including:

### High Priority (Weight: 10)

- ARIA attributes validation
- Required ARIA roles and properties
- Color contrast ratios
- Form labels and accessibility names
- Image alt attributes
- Meta viewport restrictions

### Medium Priority (Weight: 7)

- Heading structure and hierarchy
- Landmark regions
- Focus management
- Link accessibility
- Language attributes

### Low Priority (Weight: 1-3)

- Redundant alt text
- Table headers and captions
- Skip link functionality

## 🛠️ Recent Improvements & Fixes

### Interactive HTML Reports (Latest)

- ✅ **Added Interactive Filtering**: Click summary cards to filter issues by severity
- ✅ **Visual Feedback**: Hover effects and active states for better UX
- ✅ **Data Attributes**: Enhanced HTML structure for filtering functionality
- ✅ **CSS Enhancements**: Modern styling with transitions and responsive design

### Code Architecture Improvements

- ✅ **Utility Function Extraction**: Refactored test code into reusable functions
- ✅ **Modular Design**: Separated concerns into dedicated utility functions
- ✅ **Better Error Handling**: Comprehensive error management and reporting
- ✅ **DRY Principle**: Eliminated code duplication across test files

### Module System Migration

- ✅ **CommonJS Conversion**: Fixed "SyntaxError: Unexpected token 'export'" errors
- ✅ **Import/Export Standardization**: Converted all ES modules to CommonJS
- ✅ **Cross-File Compatibility**: Ensured consistent module loading across the project
- ✅ **Node.js Compatibility**: Full compatibility with Node.js module system

### AI Integration Enhancements

- ✅ **Multi-Model Support**: Both Google Gemini and Claude AI integration
- ✅ **Prompt Engineering**: Optimized prompts for accurate accessibility analysis
- ✅ **Multimodal Analysis**: Combined visual and structural accessibility data
- ✅ **Error Handling**: Robust error management for AI API failures

## ❗ Troubleshooting

### Common Issues

**Module Import Errors**:

- Ensure all files use CommonJS (`require`/`module.exports`)
- Check `.env` file configuration

**AI API Errors**:

- Verify API keys in `.env` file
- Check API rate limits and quotas
- Ensure correct model names

**Test Timeouts**:

- Increase timeout values in `playwright.config.js`
- Check network connectivity
- Verify target URL accessibility

**HTML Report Issues**:

- Ensure proper file permissions
- Check browser compatibility
- Verify JavaScript is enabled

## 🔮 Future Enhancements

### Planned Features

- [ ] **CI/CD Integration**: GitHub Actions workflow for automated testing
- [ ] **Multi-Page Audits**: Batch processing of multiple URLs
- [ ] **Performance Integration**: Combine accessibility with performance testing
- [ ] **Custom Rule Configuration**: User-defined accessibility rules
- [ ] **API Endpoints**: RESTful API for programmatic access
- [ ] **Dashboard Interface**: Web-based management interface

### Technical Improvements

- [ ] **TypeScript Migration**: Type safety and better IDE support
- [ ] **Test Parallelization**: Improved performance for large test suites
- [ ] **Database Integration**: Persistent storage for historical data
- [ ] **Advanced Analytics**: Trend analysis and accessibility metrics

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📧 Support

For questions, issues, or contributions:

- Create an issue in the GitHub repository
- Review existing documentation
- Check the troubleshooting section

---

**Built with ❤️ using Playwright, AI, and modern web technologies.**

## 📊 Examples and Demos

### Reference Accessible Website

The repository includes a fully accessible website example (`full-accessible-website.html`) that demonstrates accessibility best practices:

- Semantic HTML structure with proper heading hierarchy
- ARIA attributes for enhanced screen reader compatibility
- Skip links for keyboard navigation
- Proper form labeling and required field indicators
- Color contrast compliance
- Responsive design with accessibility considerations
- Reduced motion preferences support

You can use this example to:

1. Learn accessibility implementation techniques
2. Test the accessibility analysis tools against a known-good implementation
3. Compare results between accessible and inaccessible versions of similar UIs

To test with the demo website, run a local server and update the URL in your test file:

```bash
npx http-server
```

Then update your test URL to point to the local server:

```javascript
const url = "http://localhost:8080/full-accessible-website.html";
```

## 🔄 Recent Improvements

- **Axe-Core Integration**: Added Axe-Core for standards-based accessibility testing alongside Playwright's accessibility tree analysis
- **Demo Accessible Website**: Added a reference implementation of accessibility best practices
- **Interactive HTML Reports**: Enhanced with filtering capabilities and visual indicators
- **Code Architecture**: Improved code organization and documentation
- **Module System Migration**: Continued improvements to module structure
- **AI Integration**: Enhanced prompt engineering for better AI analysis
