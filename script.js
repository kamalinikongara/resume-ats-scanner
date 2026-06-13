// ==========================================
// 🔒 SECURE DYNAMIC KEY CONSTRUCT
// ==========================================
function getApiKey() {
    const keyInput = document.getElementById('api-key-input').value.trim();
    if (!keyInput) {
        alert("🔒 Please enter your Gemini API Key in the top header configuration box to unlock AI features!");
        return null;
    }
    return keyInput;
}

// Global scope tracker states
let resumeRawText = "";
let jdRawText = "";
let globalCalculatedData = null;

// ==========================================
// 📄 BINARY EXTRACTOR Engine (PDF.js)
// ==========================================
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const uploadStatus = document.getElementById('upload-status');

dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = 'var(--primary)';
    dropZone.style.backgroundColor = '#f5f3ff';
});

dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = '#cbd5e1';
    dropZone.style.backgroundColor = '#fafafa';
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = '#cbd5e1';
    dropZone.style.backgroundColor = '#fafafa';
    const files = e.dataTransfer.files;
    if (files.length > 0 && files[0].type === "application/pdf") {
        processPdfFile(files[0]);
    } else {
        alert("Please drop a valid PDF document file layout.");
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        processPdfFile(e.target.files[0]);
    }
});

async function processPdfFile(file) {
    uploadStatus.textContent = `Processing file: ${file.name}...`;
    try {
        const arrayBuffer = await file.arrayBuffer();
        const pdfjsLib = window['pdfjs-dist/build/pdf'];
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        let completeText = "";
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(" ");
            completeText += pageText + "\n";
        }
        
        resumeRawText = completeText;
        uploadStatus.innerHTML = `✅ <strong>${file.name}</strong> loaded successfully!`;
        uploadStatus.style.color = "var(--success)";
    } catch (error) {
        console.error(error);
        uploadStatus.textContent = "Error reading PDF file data stream.";
        uploadStatus.style.color = "var(--error)";
    }
}

// ==========================================
// 📊 MATRIX METRICS ANALYTICS Engine
// ==========================================
let radarChartInstance = null;
let barChartInstance = null;
let doughnutChartInstance = null;

document.getElementById('calc-btn').addEventListener('click', () => {
    jdRawText = document.getElementById('jd-box').value.trim();
    
    if (!resumeRawText) {
        alert("Please upload a valid resume PDF first.");
        return;
    }
    if (!jdRawText) {
        alert("Please paste a target job description framework into the box.");
        return;
    }

    // Run localized scanning matrix calculations
    globalCalculatedData = analyzeKeywords(resumeRawText, jdRawText);
    renderDashboardUI(globalCalculatedData);
});

function analyzeKeywords(resume, jd) {
    const cleanStr = (text) => text.toLowerCase().replace(/[^a-z0-9\s#\+]/g, " ");
    
    const resumeWords = cleanStr(resume).split(/\s+/);
    const jdWords = cleanStr(jd).split(/\s+/);
    
    // Core Technical Lexicon target keys
    const skillCategories = {
        languages: ["javascript", "python", "java", "typescript", "cpp", "c#", "ruby", "go", "rust", "php", "sql", "html", "css", "r", "swift"],
        frameworks: ["react", "angular", "vue", "next.js", "nodejs", "express", "django", "flask", "spring", "laravel", "tailwind", "bootstrap"],
        cloudDevOps: ["aws", "azure", "gcp", "docker", "kubernetes", "jenkins", "git", "ci/cd", "terraform", "linux"],
        dataAI: ["ai", "ml", "tensorflow", "pytorch", "pandas", "numpy", "scikit-learn", "spark", "hadoop", "tableau", "bi", "llm", "prompt"]
    };

    let matchedSkills = [];
    let missingSkills = [];
    let categoryScores = { languages: 0, frameworks: 0, cloudDevOps: 0, dataAI: 0 };
    let categoryTotals = { languages: 0, frameworks: 0, cloudDevOps: 0, dataAI: 0 };

    // Parse structures
    Object.keys(skillCategories).forEach(cat => {
        skillCategories[cat].forEach(skill => {
            const inJD = jdWords.includes(skill) || jd.toLowerCase().includes(" " + skill + " ");
            if (inJD) {
                categoryTotals[cat]++;
                const inResume = resumeWords.includes(skill) || resume.toLowerCase().includes(" " + skill + " ");
                if (inResume) {
                    matchedSkills.push(skill);
                    categoryScores[cat]++;
                } else {
                    missingSkills.push(skill);
                }
            }
        });
    });

    // Fallback normalization parameters
    Object.keys(categoryTotals).forEach(cat => {
        if (categoryTotals[cat] === 0) categoryTotals[cat] = 1; 
    });

    const overallScore = Math.round(((matchedSkills.length) / (matchedSkills.length + missingSkills.length || 1)) * 100);

    return {
        score: Math.min(overallScore, 100),
        matches: matchedSkills,
        gaps: missingSkills,
        radarScores: [
            Math.round((categoryScores.languages / categoryTotals.languages) * 100),
            Math.round((categoryScores.frameworks / categoryTotals.frameworks) * 100),
            Math.round((categoryScores.cloudDevOps / categoryTotals.cloudDevOps) * 100),
            Math.round((categoryScores.dataAI / categoryTotals.dataAI) * 100)
        ],
        volumeData: [matchedSkills.length, missingSkills.length],
        focusDistribution: [categoryScores.languages, categoryScores.frameworks, categoryScores.cloudDevOps, categoryScores.dataAI]
    };
}

function renderDashboardUI(data) {
    document.getElementById('input-block').classList.add('dimmed');
    document.getElementById('out-block').style.display = 'block';

    // Circle Score UI update animations
    document.getElementById('score-text').textContent = `${data.score}%`;
    const circle = document.getElementById('circle-indicator');
    const radius = circle.r.baseVal.value;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (data.score / 100) * circumference;
    circle.style.strokeDasharray = `${circumference} ${circumference}`;
    circle.style.strokeDashoffset = offset;

    // Verdict copy mutations
    const vHeader = document.getElementById('verdict-header');
    const vDetails = document.getElementById('verdict-details');
    if (data.score >= 75) {
        vHeader.textContent = "🚀 High Pass Matrix Match!";
        vHeader.style.color = "var(--success)";
        vDetails.textContent = "Your resume cleanly targets key operational hooks inside this specific applicant scope architecture.";
    } else if (data.score >= 45) {
        vHeader.textContent = "⚠️ Conditional Optimization Target";
        vHeader.style.color = "#d97706";
        vDetails.textContent = "Missing critical technical clusters detected. Inject missing keywords to pass baseline ATS distribution filters.";
    } else {
        vHeader.textContent = "❌ Critical Deficit Struct Blocked";
        vHeader.style.color = "var(--error)";
        vDetails.textContent = "Low category alignment. Utilize downstream AI options below to run a clean context framework overwrite.";
    }

    document.getElementById('m-count').textContent = data.matches.length;
    document.getElementById('x-count').textContent = data.gaps.length;

    // Pill badge injections
    const matchBox = document.getElementById('match-pills');
    const missBox = document.getElementById('missing-pills');
    matchBox.innerHTML = data.matches.map(s => `<span class="badge-pill match">${s}</span>`).join('') || '<em style="color:var(--text-muted); font-size:0.85rem;">None</em>';
    missBox.innerHTML = data.gaps.map(s => `<span class="badge-pill miss">${s}</span>`).join('') || '<em style="color:var(--text-muted); font-size:0.85rem;">None</em>';

    // Chart initializations
    initCharts(data);
}

function initCharts(data) {
    if (radarChartInstance) radarChartInstance.destroy();
    if (barChartInstance) barChartInstance.destroy();
    if (doughnutChartInstance) doughnutChartInstance.destroy();

    const opt = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

    radarChartInstance = new Chart(document.getElementById('radarChart'), {
        type: 'radar',
        data: {
            labels: ['Languages', 'Frameworks', 'Cloud/DevOps', 'Data/AI'],
            datasets: [{ data: data.radarScores, backgroundColor: 'rgba(79, 70, 229, 0.2)', borderColor: '#4f46e5', borderWidth: 2 }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    barChartInstance = new Chart(document.getElementById('barChart'), {
        type: 'bar',
        data: {
            labels: ['Matches', 'Gaps'],
            datasets: [{ data: data.volumeData, backgroundColor: ['#10b981', '#f43f5e'] }]
        },
        options: opt
    });

    doughnutChartInstance = new Chart(document.getElementById('doughnutChart'), {
        type: 'doughnut',
        data: {
            labels: ['Languages', 'Frameworks', 'Cloud/DevOps', 'Data/AI'],
            datasets: [{ data: data.focusDistribution, backgroundColor: ['#60a5fa', '#f472b6', '#34d399', '#fbbf24'] }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

document.getElementById('reset-btn').addEventListener('click', () => {
    document.getElementById('input-block').classList.remove('dimmed');
    document.getElementById('out-block').style.display = 'none';
    document.getElementById('ai-out-block').style.display = 'none';
});

// ==========================================
// ✨ DOWNSTREAM GEN RESUME AI INTERFACE (Gemini API)
// ==========================================
document.getElementById('floating-ai-btn').addEventListener('click', async () => {
    // 🔒 CALL DYNAMIC SECURE API KEY VALIDATOR LINK
    const apiKey = getApiKey();
    if (!apiKey) return; // Halt script run immediately if user haven't keyed input field

    if (!resumeRawText || !jdRawText) {
        alert("Please parse your document data matrices utilizing the Standard Match Scan system before invoking AI advice modules.");
        return;
    }

    const aiButton = document.getElementById('floating-ai-btn');
    aiButton.classList.add('loading');
    aiButton.textContent = "⏳";

    try {
        // Correct Google Gen AI Web implementation format mapping
        const { GoogleGenAI } = window['@google/genai'];
        const ai = new GoogleGenAI({ apiKey: apiKey });

        const systemPrompt = `
        You are an elite corporate technical screen engineering optimization tool. Analyze the following user raw parsed text resume against target job description constraints.
        
        Generate exactly two segments of intelligence:
        1. A bulleted list of 4 high-value, tactical actions the user can follow to learn missing tools or refine active bullet details.
        2. A completely restructured text resume template tailored to pass tracking engines. Ensure relevant vocabulary, missing keyword parameters from the job description, and metric benchmarks are cleanly woven in.
        
        Separate your entire response into two distinct functional JSON keys matching exactly this structure:
        {
          "actions": ["Bullet 1 string", "Bullet 2 string", "Bullet 3 string", "Bullet 4 string"],
          "template": "A raw string text profile format containing layout headers and structured paragraphs"
        }
        Do not add code blocks or markdown wrappers around your JSON response object.
        `;

        const userPayload = `
        RESUME STRINGS:
        ${resumeRawText}

        JOB DESCRIPTION MATRIX TARGETS:
        ${jdRawText}
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: systemPrompt + "\n\n" + userPayload
        });

        const rawText = response.text.trim();
        // Extract plain JSON structural layer safely
        const jsonStartIndex = rawText.indexOf('{');
        const jsonEndIndex = rawText.lastIndexOf('}') + 1;
        const cleanJsonString = rawText.substring(jsonStartIndex, jsonEndIndex);
        
        const parsedResult = JSON.parse(cleanJsonString);

        // Update target AI DOM frameworks blocks
        const listContainer = document.getElementById('ai-improvement-list');
        listContainer.innerHTML = parsedResult.actions.map(action => `<li>${action}</li>`).join('');

        const textOutput = document.getElementById('ai-resume-output');
        textOutput.value = parsedResult.template;

        // Display module interface block node layout
        document.getElementById('ai-out-block').style.display = 'block';
        window.scrollTo({ top: document.getElementById('ai-out-block').offsetTop, behavior: 'smooth' });

    } catch (err) {
        console.error(err);
        alert("AI Model Core Generation Error. Please review your console log strings or check that your entered API key framework validation holds correct balance status parameters.");
    } finally {
        aiButton.classList.remove('loading');
        aiButton.textContent = "✨";
    }
});