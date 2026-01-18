// Clinical Diagnostic Interface - Main JavaScript

// State management
const clinicalData = {
    demographics: {},
    hpi: '',
    pmh: '',
    physicalExam: {
        positive: [],
        negative: []
    },
    initialDiagnosis: [],
    diagnosticStudies: null,
    studyResults: '',
    updatedDiagnosis: []
};

// API Configuration - Now using local proxy server
const API_BASE_URL = 'http://localhost:3000';
const CLAUDE_ENDPOINT = `${API_BASE_URL}/api/claude`;

// Initialize event listeners
document.addEventListener('DOMContentLoaded', function() {
    initializePhysicalExam();
    initializeFormListeners();
    initializeButtons();
});

// Physical Exam Interaction
function initializePhysicalExam() {
    const examItems = document.querySelectorAll('.exam-item');

    examItems.forEach(item => {
        // Left click for positive finding
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const finding = this.dataset.finding;

            if (this.classList.contains('positive')) {
                // Remove positive
                this.classList.remove('positive');
                removeFromArray(clinicalData.physicalExam.positive, finding);
            } else {
                // Add positive, remove negative if present
                this.classList.add('positive');
                this.classList.remove('negative');
                addToArray(clinicalData.physicalExam.positive, finding);
                removeFromArray(clinicalData.physicalExam.negative, finding);
            }
        });

        // Right click for negative finding
        item.addEventListener('contextmenu', function(e) {
            e.preventDefault();
            const finding = this.dataset.finding;

            if (this.classList.contains('negative')) {
                // Remove negative
                this.classList.remove('negative');
                removeFromArray(clinicalData.physicalExam.negative, finding);
            } else {
                // Add negative, remove positive if present
                this.classList.add('negative');
                this.classList.remove('positive');
                addToArray(clinicalData.physicalExam.negative, finding);
                removeFromArray(clinicalData.physicalExam.positive, finding);
            }
        });
    });
}

function initializeFormListeners() {
    document.getElementById('age').addEventListener('input', function() {
        clinicalData.demographics.age = this.value;
    });

    document.getElementById('sex').addEventListener('change', function() {
        clinicalData.demographics.sex = this.value;
    });

    document.getElementById('ethnicity').addEventListener('change', function() {
        clinicalData.demographics.ethnicity = this.value;
    });

    document.getElementById('hpi').addEventListener('input', function() {
        clinicalData.hpi = this.value;
    });

    document.getElementById('pmh').addEventListener('input', function() {
        clinicalData.pmh = this.value;
    });

    document.getElementById('studyResults').addEventListener('input', function() {
        clinicalData.studyResults = this.value;
    });
}

function initializeButtons() {
    document.getElementById('generateDiagnosis').addEventListener('click', generateInitialDiagnosis);
    document.getElementById('nextStepsBtn').addEventListener('click', generateDiagnosticStudies);
    document.getElementById('updateDiagnosisBtn').addEventListener('click', generateUpdatedDiagnosis);
}

// Utility functions
function addToArray(arr, item) {
    if (!arr.includes(item)) {
        arr.push(item);
    }
}

function removeFromArray(arr, item) {
    const index = arr.indexOf(item);
    if (index > -1) {
        arr.splice(index, 1);
    }
}

// Generate Initial Diagnosis using Claude API
async function generateInitialDiagnosis() {
    // Validate inputs
    if (!clinicalData.demographics.age || !clinicalData.demographics.sex) {
        alert('Please enter patient age and sex');
        return;
    }

    if (!clinicalData.hpi.trim()) {
        alert('Please enter history of present illness');
        return;
    }

    // Show loading
    document.getElementById('diagnosisLoading').classList.remove('hidden');
    document.getElementById('diagnosisList').innerHTML = '';
    document.getElementById('nextStepsContainer').classList.add('hidden');

    // Prepare clinical summary
    const clinicalSummary = prepareClinicalSummary();

    // Call Claude API
    try {
        const response = await callClaudeAPI(
            `You are an expert emergency medicine physician. Based on the following clinical presentation, provide the top 10 most likely diagnoses ranked from most to least likely. Be SPECIFIC with diagnoses - use precise medical terms like "acute appendicitis", "choledocholithiasis", "acute coronary syndrome - NSTEMI" rather than general terms like "abdominal pain" or "chest pain".

For each diagnosis, provide:
1. The specific diagnosis name
2. A brief clinical rationale (2-3 sentences) explaining why this diagnosis fits the presentation

Format your response as a JSON array with this structure:
[
  {
    "rank": 1,
    "diagnosis": "Specific diagnosis name",
    "rationale": "Clinical reasoning for this diagnosis"
  },
  ...
]

Clinical Presentation:
${clinicalSummary}

Provide exactly 10 diagnoses unless fewer are clinically reasonable.`
        );

        // Parse and display results
        const diagnoses = parseClaudeResponse(response);
        clinicalData.initialDiagnosis = diagnoses;
        displayDiagnoses(diagnoses, 'diagnosisList');

        // Show Next Steps button
        document.getElementById('nextStepsContainer').classList.remove('hidden');

    } catch (error) {
        console.error('Error generating diagnosis:', error);
        document.getElementById('diagnosisList').innerHTML =
            `<p class="placeholder" style="color: #dc3545;">Error generating diagnosis: ${error.message}</p>`;
    } finally {
        document.getElementById('diagnosisLoading').classList.add('hidden');
    }
}

// Generate Diagnostic Studies Recommendations
async function generateDiagnosticStudies() {
    document.getElementById('studiesLoading').classList.remove('hidden');
    document.getElementById('diagnosticStudies').innerHTML = '';
    document.getElementById('diagnosticStudiesSection').classList.remove('hidden');

    const clinicalSummary = prepareClinicalSummary();
    const diagnosisList = clinicalData.initialDiagnosis.map(d => d.diagnosis).join(', ');

    try {
        const response = await callClaudeAPI(
            `You are an expert emergency medicine physician. Based on the clinical presentation and differential diagnosis below, recommend appropriate diagnostic workup available in an emergency department to help differentiate between these diagnoses.

Include:
1. Laboratory tests (with specific panels/values to check)
2. Imaging studies (with specific modalities and what to look for)
3. Procedures or other diagnostics if applicable

Be specific and practical - only recommend tests that would meaningfully help differentiate the diagnoses.

Format your response as a JSON object with this structure:
{
  "laboratory": ["Test 1 - what it checks", "Test 2 - what it checks", ...],
  "imaging": ["Study 1 - what to look for", "Study 2 - what to look for", ...],
  "procedures": ["Procedure 1 - purpose", ...]
}

Clinical Presentation:
${clinicalSummary}

Differential Diagnosis:
${diagnosisList}

Provide targeted, evidence-based recommendations.`
        );

        const studies = parseClaudeResponse(response);
        clinicalData.diagnosticStudies = studies;
        displayDiagnosticStudies(studies);

    } catch (error) {
        console.error('Error generating diagnostic studies:', error);
        document.getElementById('diagnosticStudies').innerHTML =
            `<p style="color: #dc3545;">Error generating recommendations: ${error.message}</p>`;
    } finally {
        document.getElementById('studiesLoading').classList.add('hidden');
    }
}

// Generate Updated Diagnosis based on study results
async function generateUpdatedDiagnosis() {
    if (!clinicalData.studyResults.trim()) {
        alert('Please enter study results');
        return;
    }

    document.getElementById('updatedDiagnosisLoading').classList.remove('hidden');
    document.getElementById('updatedDiagnosisList').innerHTML = '';
    document.getElementById('updatedDiagnosisSection').classList.remove('hidden');

    const clinicalSummary = prepareClinicalSummary();
    const initialDiagnoses = clinicalData.initialDiagnosis.map(d => d.diagnosis).join(', ');

    try {
        const response = await callClaudeAPI(
            `You are an expert emergency medicine physician. Based on the clinical presentation, initial differential diagnosis, and now the diagnostic study results, provide an UPDATED ranked list of diagnoses from most to least likely.

Important:
- Be SPECIFIC with diagnoses (e.g., "acute cholecystitis" not "abdominal pain")
- Consider how the study results support or refute each diagnosis
- You may include fewer than 10 diagnoses if some are clearly ruled out
- Rank diagnoses by likelihood given ALL available information
- Provide updated clinical reasoning incorporating the new data

Format your response as a JSON array:
[
  {
    "rank": 1,
    "diagnosis": "Specific diagnosis name",
    "rationale": "Updated reasoning incorporating study results"
  },
  ...
]

Clinical Presentation:
${clinicalSummary}

Initial Differential:
${initialDiagnoses}

Diagnostic Study Results:
${clinicalData.studyResults}

Provide ranked diagnoses (up to 10, or fewer if appropriate based on results).`
        );

        const updatedDiagnoses = parseClaudeResponse(response);
        clinicalData.updatedDiagnosis = updatedDiagnoses;
        displayDiagnoses(updatedDiagnoses, 'updatedDiagnosisList');

    } catch (error) {
        console.error('Error generating updated diagnosis:', error);
        document.getElementById('updatedDiagnosisList').innerHTML =
            `<p style="color: #dc3545;">Error updating diagnosis: ${error.message}</p>`;
    } finally {
        document.getElementById('updatedDiagnosisLoading').classList.add('hidden');
    }
}

// Prepare clinical summary text
function prepareClinicalSummary() {
    let summary = `Patient: ${clinicalData.demographics.age} year old ${clinicalData.demographics.sex}`;

    if (clinicalData.demographics.ethnicity) {
        summary += `, ${clinicalData.demographics.ethnicity}`;
    }

    summary += `\n\nHistory of Present Illness:\n${clinicalData.hpi}`;

    if (clinicalData.pmh.trim()) {
        summary += `\n\nPast Medical History:\n${clinicalData.pmh}`;
    }

    if (clinicalData.physicalExam.positive.length > 0) {
        summary += `\n\nPositive Physical Exam Findings:\n`;
        summary += clinicalData.physicalExam.positive.map(f => `- ${f.replace(/-/g, ' ')}`).join('\n');
    }

    if (clinicalData.physicalExam.negative.length > 0) {
        summary += `\n\nPertinent Negative Findings:\n`;
        summary += clinicalData.physicalExam.negative.map(f => `- ${f.replace(/-/g, ' ')}`).join('\n');
    }

    return summary;
}

// Call Claude API via local proxy server
async function callClaudeAPI(prompt) {
    const response = await fetch(CLAUDE_ENDPOINT, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            prompt: prompt
        })
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(error.error || 'API request failed');
    }

    const data = await response.json();
    return data.response;
}

// Parse Claude's JSON response
function parseClaudeResponse(responseText) {
    try {
        // Extract JSON from response (handles cases where Claude adds explanation text)
        const jsonMatch = responseText.match(/\[[\s\S]*\]|\{[\s\S]*\}/);
        if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
        }
        throw new Error('No JSON found in response');
    } catch (error) {
        console.error('Error parsing response:', error);
        console.log('Response text:', responseText);
        throw new Error('Failed to parse AI response');
    }
}

// Display diagnoses in the UI
function displayDiagnoses(diagnoses, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (!diagnoses || diagnoses.length === 0) {
        container.innerHTML = '<p class="placeholder">No diagnoses generated</p>';
        return;
    }

    diagnoses.forEach(item => {
        const diagnosisElement = document.createElement('div');
        diagnosisElement.className = 'diagnosis-item';
        diagnosisElement.innerHTML = `
            <div class="diagnosis-rank">${item.rank}</div>
            <div class="diagnosis-content">
                <div class="diagnosis-name">${item.diagnosis}</div>
                <div class="diagnosis-rationale">${item.rationale}</div>
            </div>
        `;
        container.appendChild(diagnosisElement);
    });
}

// Display diagnostic studies recommendations
function displayDiagnosticStudies(studies) {
    const container = document.getElementById('diagnosticStudies');
    container.innerHTML = '';

    if (studies.laboratory && studies.laboratory.length > 0) {
        const labSection = document.createElement('div');
        labSection.className = 'study-category';
        labSection.innerHTML = `
            <h3>Laboratory Studies</h3>
            <ul>
                ${studies.laboratory.map(test => `<li>${test}</li>`).join('')}
            </ul>
        `;
        container.appendChild(labSection);
    }

    if (studies.imaging && studies.imaging.length > 0) {
        const imagingSection = document.createElement('div');
        imagingSection.className = 'study-category';
        imagingSection.innerHTML = `
            <h3>Imaging Studies</h3>
            <ul>
                ${studies.imaging.map(study => `<li>${study}</li>`).join('')}
            </ul>
        `;
        container.appendChild(imagingSection);
    }

    if (studies.procedures && studies.procedures.length > 0) {
        const procedureSection = document.createElement('div');
        procedureSection.className = 'study-category';
        procedureSection.innerHTML = `
            <h3>Procedures & Other Diagnostics</h3>
            <ul>
                ${studies.procedures.map(proc => `<li>${proc}</li>`).join('')}
            </ul>
        `;
        container.appendChild(procedureSection);
    }
}
