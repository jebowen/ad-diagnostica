# Ad Diagnostica - Clinical Diagnostic Interface

An AI-powered web interface for emergency medicine clinicians to generate differential diagnoses and diagnostic workup recommendations using Claude AI.

## Features

- **Comprehensive Patient Input**
  - Demographics (age, sex, ethnicity)
  - History of Present Illness (free text)
  - Past Medical History (free text)
  - Interactive Physical Examination selector
    - Left-click for positive findings
    - Right-click for negative findings

- **AI-Powered Differential Diagnosis**
  - Generates top 10 specific diagnoses (e.g., "acute appendicitis" not "abdominal pain")
  - Provides clinical rationale for each diagnosis
  - Ranked by likelihood

- **Diagnostic Workup Recommendations**
  - Laboratory studies with specific panels
  - Imaging recommendations
  - Procedures and other diagnostics
  - Tailored to emergency department capabilities

- **Updated Diagnosis with Results**
  - Enter diagnostic study results
  - Receive refined differential diagnosis
  - Updated clinical reasoning incorporating new data
  - Automatically truncates list if diagnoses are ruled out

## Setup Instructions

### Prerequisites

- **Node.js** (version 14 or higher) - [Download here](https://nodejs.org/)
- A modern web browser (Chrome, Firefox, Safari, or Edge)
- An Anthropic API key ([Get one here](https://console.anthropic.com/))

### Installation

1. **Get your Anthropic API Key**
   - Sign up at [https://console.anthropic.com/](https://console.anthropic.com/)
   - Navigate to API Keys section
   - Create a new API key
   - Copy the key (you'll need it in step 4)

2. **Install Node.js dependencies**
   - Open Terminal (Mac/Linux) or Command Prompt (Windows)
   - Navigate to the project folder:
     ```bash
     cd /Users/johnbowen/clinical-diagnostic-interface
     ```
   - Install dependencies:
     ```bash
     npm install
     ```

3. **Configure your API key**
   - Copy the example environment file:
     ```bash
     cp .env.example .env
     ```
   - Open `.env` in a text editor
   - Replace `your_api_key_here` with your actual Anthropic API key
   - Save the file

   **IMPORTANT**: Never commit the `.env` file to git - it's already in `.gitignore`

4. **Start the server**
   ```bash
   npm start
   ```

   You should see:
   ```
   ✅ Ad Diagnostica Server Running!
   📡 Server: http://localhost:3000
   🏥 Open http://localhost:3000/index.html in your browser
   ```

5. **Open the application**
   - Open your browser and go to: `http://localhost:3000/index.html`
   - The interface is now ready to use!

## Usage Guide

### Step 1: Enter Patient Information

1. Fill in patient demographics:
   - Age (required)
   - Sex (required)
   - Ethnicity (optional)

2. Enter History of Present Illness:
   - Chief complaint
   - Symptom onset and character
   - Associated symptoms
   - Relevant history

3. Enter Past Medical History:
   - Chronic conditions
   - Previous surgeries
   - Current medications
   - Allergies

### Step 2: Document Physical Exam

- **Left-click** any finding to mark it as **positive** (green)
- **Right-click** any finding to mark it as **negative** (red with strikethrough)
- Click/right-click again to deselect

Physical exam categories include:
- Vital Signs
- General Appearance
- HEENT
- Cardiovascular
- Respiratory
- Abdominal
- Neurological
- Musculoskeletal
- Skin

### Step 3: Generate Initial Diagnosis

1. Click the **"Generate Diagnosis"** button
2. Wait for Claude to analyze the clinical data
3. Review the **Ad Diagnostica** - top 10 differential diagnoses with rationale

### Step 4: Get Next Steps Recommendations

1. Click the **"Next Steps"** button
2. Review recommended diagnostic workup:
   - Laboratory tests
   - Imaging studies
   - Procedures

### Step 5: Update Diagnosis with Results

1. Enter your diagnostic study results in the text area
2. Click **"Update Diagnosis"**
3. Review the refined differential diagnosis incorporating new data

## Important Notes

### Clinical Use

⚠️ **IMPORTANT DISCLAIMER**: This tool is designed to assist clinical decision-making, NOT to replace clinical judgment. Always:
- Use your clinical expertise and judgment
- Consider individual patient factors
- Follow institutional protocols and guidelines
- This is a decision support tool, not a diagnostic device
- Not FDA approved for clinical use

### Data Privacy

- All clinical data is sent to Anthropic's API for processing
- Do NOT enter any personally identifiable information (names, MRNs, etc.)
- Use this tool only with de-identified patient scenarios
- Review Anthropic's privacy policy and terms of service
- Ensure compliance with HIPAA and institutional policies

### API Costs

- Each diagnosis generation uses Claude API tokens
- Typical cost per case: $0.10-0.30 depending on complexity
- Monitor your API usage at [https://console.anthropic.com/](https://console.anthropic.com/)

### Browser Compatibility

- Works best in modern browsers (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)
- Requires JavaScript enabled
- Internet connection required for API calls

## Technical Details

### Architecture

- **Frontend**: Pure HTML, CSS, and JavaScript (no frameworks required)
- **AI Model**: Claude Opus 4.5 via Anthropic API
- **API Communication**: Direct browser-to-API calls using Fetch API

### File Structure

```
clinical-diagnostic-interface/
├── index.html          # Main HTML structure
├── styles.css          # Complete styling
├── script.js           # Application logic and API integration
└── README.md          # This file
```

### Customization

You can customize the physical exam findings by editing the HTML in `index.html`:
- Add new exam categories under the "Physical Examination" section
- Each finding needs a `data-finding` attribute with a unique identifier
- Follow the existing HTML structure for consistency

### Model Selection

The application uses `claude-opus-4-5-20251101` for optimal clinical reasoning. You can change this in `script.js` line 412 if you want to use a different model (e.g., `claude-sonnet-4-5` for faster/cheaper responses).

## Troubleshooting

### "Please configure your Anthropic API key" error
- You haven't set your API key in `script.js`
- Follow Step 3 in Installation above

### "API request failed" error
- Check your API key is correct
- Verify you have API credits remaining
- Check your internet connection
- Look in browser console (F12) for detailed error messages

### Diagnosis not generating
- Ensure all required fields are filled (age, sex, HPI)
- Check browser console (F12) for JavaScript errors
- Verify API key is properly configured

### Physical exam selections not working
- Ensure JavaScript is enabled in your browser
- Try refreshing the page
- Check browser console for errors

## Future Enhancements

Potential features for future versions:
- Save/load patient cases
- Export reports to PDF
- Integration with EHR systems
- Specialty-specific physical exam templates
- Probability scores for diagnoses
- Treatment recommendations
- Follow-up care suggestions

## Support

For issues or questions:
- Check the Troubleshooting section above
- Review browser console for error messages
- Verify all setup steps were completed correctly

## License

This is a demonstration application for educational purposes. Use at your own risk and ensure compliance with all applicable regulations and institutional policies when handling patient data.

## Acknowledgments

Built with:
- [Claude AI](https://www.anthropic.com/claude) by Anthropic
- Modern web standards (HTML5, CSS3, ES6+)

---

**Version**: 1.0.0
**Last Updated**: January 2026
