const sections = [
    {
        id: "modal1",
        title: "Section 1: Demographics",
        fields: [
            { id: "age", label: "Age", type: "number" },
            { id: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"] },
            { id: "jobTitle", label: "Job Title", type: "text" },
            { id: "department", label: "Department", type: "text" },
            { id: "serviceLength", label: "Length of Service", type: "text" }
        ]
    },
    {
        id: "modal2",
        title: "Section 2: Medical History",
        fields: [
            { id: "medicalConditions", label: "Do you have any medical conditions?", type: "select", options: ["Yes", "No"] },
            { id: "surgeries", label: "Any surgeries in last 5 years?", type: "select", options: ["Yes", "No"] },
            { id: "medications", label: "Are you taking medications?", type: "select", options: ["Yes", "No"] },
            { id: "allergies", label: "Do you have allergies?", type: "select", options: ["Yes", "No"] }
        ]
    },
    {
        id: "modal3",
        title: "Section 3: Lifestyle Habits",
        fields: [
            { id: "exercise", label: "Exercise per week?", type: "select", options: ["Less than 30 minutes", "30 minutes to 1 hour", "1-2 hours", "More than 2 hours"] },
            { id: "diet", label: "Diet Type", type: "select", options: ["Vegetarian", "Non-Vegetarian", "Balanced"] },
            { id: "sleep", label: "Hours of sleep per night?", type: "select", options: ["Less than 5", "5-6", "7-8", "More than 8"] },
            {
                id: "smoking",
                label: "Do you smoke?",
                type: "select",
                options: ["Yes", "No"]
            },
            { id: "alcohol", label: "How often do you drink alcohol?", type: "select", options: ["Never", "Occasionally", "Frequently", "Daily"] }
        ]
    },
    {
        id: "modal4",
        title: "Section 4: Mental Health & Stress",
        fields: [
            { id: "stress", label: "Stress frequency at work?", type: "select", options: ["Rarely", "Occasionally", "Frequently", "Almost always"] },
            { id: "mentalHealthIssues", label: "Any mental health issues in past year?", type: "select", options: ["Yes", "No"] },
            { id: "supportSystem", label: "Do you have a support system?", type: "select", options: ["Yes", "No"] }
        ]
    },
    {
        id: "modal5",
        title: "Section 5: Health & Wellness Goals",
        fields: [
            { id: "healthGoals", label: "Health goals for next year", type: "text" },
            { id: "wellnessPrograms", label: "Interested in wellness programs?", type: "select", options: ["Yes", "No"] }
        ],
        final: true
    }
];

let formData = {};
const modalContainer = document.getElementById("modals-container");

sections.forEach((section, index) => {
    let modalHTML = `
        <div id="${section.id}" class="modal fade" tabindex="-1" inert>
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">${section.title}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        ${section.fields.map(field => generateField(field)).join("")}
                    </div>
                    <div class="modal-footer">
                        ${index > 0 ? `<button class="btn btn-secondary" onclick="prevModal('${section.id}', '${sections[index - 1].id}')">Back</button>` : ""}
                        ${section.final ? `<button class="btn btn-success" onclick="validateAndGeneratePDF()">Submit & Generate PDF</button>` : `<button class="btn btn-primary" onclick="validateAndNext('${section.id}', '${sections[index + 1].id}')">Next</button>`}
                    </div>
                </div>
            </div>
        </div>
    `;
    modalContainer.innerHTML += modalHTML;
});

// Generate form fields dynamically
function generateField(field) {
    if (field.type === "select") {
        return `
            <label>${field.label}</label>
            <select id="${field.id}" class="form-select mb-2" onchange="handleFieldChange('${field.id}', this.value)">
                <option value="">Select an option</option>
                ${field.options.map(option => `<option value="${option}">${option}</option>`).join("")}
            </select>
            ${field.id === "smoking" ? '<div id="smokingDetailContainer"></div>' : ''}
        `;
    } else {
        return `
            <label>${field.label}</label>
            <input type="${field.type}" id="${field.id}" class="form-control mb-2">
        `;
    }
}

// Open a modal
function openModal(id) {
    let modal = new bootstrap.Modal(document.getElementById(id));

    // Ensure previous modals are NOT focusable
    document.querySelectorAll(".modal").forEach(m => {
        if (m.id !== id) {
            m.setAttribute("inert", ""); // Make other modals unfocusable
        } else {
            m.removeAttribute("inert"); // Activate only this modal
        }
    });

    modal.show();
}

// Move to the next modal
function nextModal(currentId, nextId) {
    saveData(currentId);

    // Remove focus before hiding the modal
    document.activeElement.blur();

    let currentModal = bootstrap.Modal.getInstance(document.getElementById(currentId));
    currentModal.hide();
    openModal(nextId);
}

// Go back to the previous modal
function prevModal(currentId, prevId) {
    // Remove focus before hiding the modal
    document.activeElement.blur();

    let currentModal = bootstrap.Modal.getInstance(document.getElementById(currentId));
    currentModal.hide();
    openModal(prevId);
}

// Validate inputs before moving to the next modal
function validateAndNext(currentId, nextId) {
    if (validateInputs(currentId)) {
        nextModal(currentId, nextId);
    }
}

function validateAndGeneratePDF() {
    if (!validateInputs("modal5")) {
        alert("Please fill out all required fields before generating the report.");
        return;
    }
    saveData("modal5");
    generatePDF();
}

// Validate inputs
function validateInputs(modalId) {
    let inputs = document.querySelectorAll(`#${modalId} input, #${modalId} select`);
    let allFilled = true;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add("is-invalid");
            allFilled = false;
        } else {
            input.classList.remove("is-invalid");
        }
    });
    return allFilled;
}

function handleFieldChange(id, value) {
    if (id === "smoking") {
        const container = document.getElementById("smokingDetailContainer");
        container.innerHTML = ""; // Clear any existing dropdown

        if (value === "Yes") {
            container.innerHTML = `
                <label>How many cigarettes per day?</label>
                <select id="smokingDetail" class="form-select mb-2">
                    <option value="">Select an option</option>
                    <option value="1-3 cigarettes">1-3 cigarettes</option>
                    <option value="5-10 cigarettes">5-10 cigarettes</option>
                    <option value="More than 10">More than 10</option>
                </select>
            `;
        } else {
            formData["smokingDetail"] = "No"; // Store "No" in formData
        }
    }
}

// Save form data
function saveData(modalId) {
    let inputs = document.querySelectorAll(`#${modalId} input, #${modalId} select`);
    inputs.forEach(input => {
        formData[input.id] = input.value.trim();
    });

    // Ensure smoking detail is captured correctly
    if (formData.smoking !== "Yes") {
        formData.smokingDetail = "No"; // Store "No" if they don't smoke
    }
}

function calculateHealthScore() {
    let score = 100; // Start with full score

    // 🔻 REDUCE SCORE for high-risk behaviors
    if (formData.medicalConditions === "Yes") score -= 15;
    if (formData.surgeries === "Yes") score -= 10;
    if (formData.medications === "Yes") score -= 8;
    if (formData.allergies === "Yes") score -= 5;

    if (formData.exercise === "Less than 30 minutes") score -= 20;
    else if (formData.exercise === "30 minutes to 1 hour") score -= 10;
    else if (formData.exercise === "1-2 hours") score -= 5;

    if (formData.diet === "Non-Vegetarian") score -= 12;
    else if (formData.diet === "Balanced") score -= 5;

    if (formData.sleep === "Less than 5") score -= 18;
    else if (formData.sleep === "5-6") score -= 10;

    if (formData.smoking === "Yes") {
        if (formData.smokingDetail === "1-3 cigarettes") score -= 10;
        else if (formData.smokingDetail === "5-10 cigarettes") score -= 20;
        else if (formData.smokingDetail === "More than 10") score -= 30;
    }
    if (formData.alcohol === "Daily") score -= 20;
    else if (formData.alcohol === "Frequently") score -= 10;

    if (formData.stress === "Almost always") score -= 15;
    else if (formData.stress === "Frequently") score -= 10;

    if (formData.mentalHealthIssues === "Yes") score -= 12;

    // 🔹 ADD SCORE for positive health behaviors
    if (formData.exercise === "1-2 hours") score += 5;
    if (formData.exercise === "More than 2 hours") score += 8;
    if (formData.diet === "Vegetarian" || formData.diet === "Balanced") score += 5;
    if (formData.sleep === "7-8" || formData.sleep === "More than 8") score += 5;
    if (formData.smoking === "No") score += 15;
    if (formData.alcohol === "Never") score += 10;
    if (formData.stress === "Rarely") score += 5;
    if (formData.mentalHealthIssues === "No") score += 5;

    // 🛑 Ensure score stays within 0-100 range
    score = Math.max(0, Math.min(score, 100));

    // 🔥 Determine Risk Status
    let riskStatus = "Low Risk";
    if (score >= 80) riskStatus = "Low Risk";
    else if (score >= 60) riskStatus = "Moderate Risk";
    else if (score >= 40) riskStatus = "Normal Risk";
    else riskStatus = "High Risk";

    return { score, riskStatus };
}

function getRiskColor(riskLevel) {
    if (riskLevel === "High Risk") return [255, 0, 0]; // 🔴 Red
    if (riskLevel === "Moderate Risk") return [255, 165, 0]; // 🟠 Orange
    return [0, 128, 0]; // 🟢 Green
}

function getRiskColor1(riskLevel) {
    if (riskLevel === "Low Risk") return [0, 0, 0]; //   
    if (riskLevel === "Moderate Risk") return [0, 0, 0]; // Orange 🟠
    return [0, 0, 0];
}

function getRiskSubtitle(parameter, riskLevel) {
    const subtitles = {
        "Medical Conditions": {
            "Low Risk": [
                "Affirmation:",
                "• You're taking great care of your health—keep it up!",
                "• Your proactive approach is your biggest strength.",
                "• Stay consistent, and your health will reward you!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Your health needs attention—small steps can create big changes.",
                "• Ignoring symptoms today may lead to complications tomorrow.",
                "• Act now to prevent manageable issues from becoming major concerns"
            ],
            "High Risk": [
                "Red Alert:",
                "• Your health is in a critical state—urgent action is needed.",
                "• Delays in treatment can have severe consequences.",
                "• Seek professional care immediately to avoid life-threatening risks."
            ]
        },
        "Surgeries or Hospitalizations": {
            "Low Risk": [
                "Affirmation:",
                "• Your medical history is strong—keep prioritizing preventive care.",
                "• Staying informed and proactive will continue to benefit your well-being.",
                "• You’re on the right path! Keep maintaining a healthy lifestyle."
            ],
            "Moderate Risk": [
                "Caution:",
                "• Prior hospitalizations indicate the need for continued health monitoring.",
                "• Taking steps now can reduce the chances of future medical interventions.",
                "• Be proactive in discussing your health history with your doctor."
            ],
            "High Risk": [
                "Red Alert:",
                "• Frequent hospitalizations indicate a need for urgent health intervention!",
                "• Ignoring warning signs can lead to severe complications or emergencies.",
                "• Your health requires immediate, consistent attention—act now!"
            ]
        },
        "Medications": {
            "Low Risk": [
                "Affirmation:",
                "• You’re managing your medications well—keep up the great work!",
                "• Staying informed about your prescriptions helps you maintain optimal health.",
                "• Responsible medication use is a key part of long-term wellness."
            ],
            "Moderate Risk": [
                "Caution:",
                "• Missing doses or improper use can reduce the effectiveness of your medications.",
                "• Unchecked side effects can lead to complications—pay close attention to any changes.",
                "• Regular follow-ups with your doctor are essential for safe medication management."
            ],
            "High Risk": [
                "Red Alert:",
                "• Incorrect medication use can lead to serious health risks, including hospitalization.",
                "• Mixing medications without supervision can result in dangerous drug interactions.",
                "• Seek immediate medical guidance if you experience dizziness, confusion, or unusual symptoms."
            ]
        },
        "Allergies": {
            "Low Risk": [
                "Affirmation:",
                "• You're doing a great job managing your allergies—stay consistent with your precautions!",
                "• Small daily habits help prevent big health issues—you're ahead of the game.",
                "• A little awareness goes a long way in staying allergy-free—keep it up!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Allergies can become more severe over time—don't ignore frequent symptoms.",
                "• Dust, strong chemicals, and artificial fragrances can worsen allergic reactions.",
                "• Be mindful of food allergies—many traditional snacks and sweets may contain hidden allergens."
            ],
            "High Risk": [
                "Red Alert:",
                "• Severe allergic reactions can escalate quickly—always have an emergency plan in place.",
                "• Anaphylaxis (a life-threatening allergic reaction) requires immediate medical attention.",
                "• Many food items, cosmetics, and medicines contain hidden allergens—be extra cautious."
            ]
        },
        "Physical Activity": {
            "Low Risk": [
                "Affirmation:",
                "• You’re maintaining an active lifestyle—keep moving to stay strong and energetic!",
                "• Regular movement is your best investment in long-term health—stay consistent!",
                "• A healthy body keeps the mind sharp—your efforts are paying off!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• A sedentary lifestyle can increase your risk of lifestyle diseases like diabetes and high blood pressure.",
                "• Sitting for long hours weakens muscles and reduces flexibility—prioritize movement.",
                "• Even light activities like walking can make a big difference to your health—start small but stay consistent."
            ],
            "High Risk": [
                "Red Alert:",
                "• Lack of physical activity is a major risk factor for obesity, heart disease, and weakened immunity.",
                "• Long-term inactivity can lead to muscle loss, joint stiffness, and chronic pain.",
                "• It’s never too late to start—small changes today can prevent serious health issues later."
            ]
        },
        "Diet": {
            "Low Risk": [
                "Affirmation:",
                "• Your balanced diet is fueling your health—keep up the great choices!",
                "• Eating right today builds a healthier future—your consistency is your strength.",
                "• A well-nourished body is a strong and resilient one—stay on track!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Irregular eating habits or excessive processed food can impact digestion and metabolism.",
                "• A diet high in refined sugar and unhealthy fats increases the risk of diabetes and heart disease.",
                "• Skipping meals or overeating can lead to energy crashes and weight gain—balance is key."
            ],
            "High Risk": [
                "Red Alert:",
                "• Poor dietary habits can lead to chronic illnesses, nutrient deficiencies, and weakened immunity.",
                "• Highly processed foods and excessive junk food intake can increase inflammation in the body.",
                "• What you eat today determines your future health—take action now!"
            ]
        },
        "Sleep": {
            "Low Risk": [
                "Affirmation:",
                "• Quality sleep is your superpower—your body and mind thank you for it!",
                "• A well-rested mind boosts productivity, focus, and overall well-being.",
                "• Your healthy sleep routine is a foundation for long-term health—keep it up!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Inconsistent sleep patterns can affect energy levels, mood, and overall health.",
                "• Sleep deprivation weakens the immune system and increases the risk of lifestyle diseases.",
                "• Frequent late nights or disrupted sleep can impact focus, memory, and emotional balance."
            ],
            "High Risk": [
                "Red Alert:",
                "• Chronic sleep issues increase the risk of serious health conditions like high blood pressure, obesity, and diabetes.",
                "• Sleep deprivation can lead to mood swings, anxiety, and even depression over time.",
                "•Your body cannot function optimally without enough rest—prioritize sleep now!"
            ]
        },
        "Smoking": {
            "Low Risk": [
                "Affirmation:",
                "• Staying smoke-free is one of the best choices for your long-term health!",
                "• Your lungs, heart, and body thrive without tobacco—keep up the great work!",
                "• A smoke-free life means better stamina, cleaner lungs, and a stronger immune system."
            ],
            "Moderate Risk": [
                "Caution:",
                "• Occasional or social smoking still damages the lungs and increases heart disease risk.",
                "• Even light smoking can lead to long-term addiction and serious health consequences.",
                "• Your body is already feeling the effects—now is the best time to quit before it worsens."
            ],
            "High Risk": [
                "Red Alert:",
                "• Every cigarette you smoke shortens your lifespan and increases your disease risk.",
                "• Smoking is a leading cause of lung cancer, heart disease, and respiratory disorders—quitting is urgent!",
                "• Your health is at serious risk—take action now before irreversible damage occurs."
            ]
        },
        "Alcohol Consumption": {
            "Low Risk": [
                "Affirmation:",
                "• You’re making a smart choice by keeping your alcohol intake within healthy limits!",
                "• Moderation is key—your body thanks you for maintaining a balanced approach.",
                "• A responsible drinking habit keeps your liver, brain, and heart functioning at their best!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Regular drinking increases the risk of liver damage, high blood pressure, and dependence.",
                "• Alcohol affects judgment and coordination, raising the risk of accidents and injuries.",
                "• Cutting down now can prevent long-term health complications and dependency issues."
            ],
            "High Risk": [
                "Red Alert:",
                "• Frequent or heavy drinking is damaging your liver, brain, and overall health—immediate action is critical!",
                "• Alcohol addiction can silently develop, leading to severe health and social consequences.",
                "• Seek support now—prolonged alcohol use increases the risk of liver disease, memory loss, and mental health disorders."
            ]
        },
        "Stress Levels": {
            "Low Risk": [
                "Affirmation:",
                "• You’re managing stress well—keep up the great work!",
                "• A balanced mind leads to a healthier body and improved overall well-being.",
                "• Your ability to handle stress helps you stay focused, productive, and positive!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Stress is creeping into your daily life—it’s time to take control before it affects your health.",
                "• Frequent stress can contribute to headaches, digestive issues, and sleep problems.",
                "• Managing stress now prevents long-term health complications like high blood pressure and anxiety."
            ],
            "High Risk": [
                "Red Alert:",
                "• Chronic stress is affecting your physical and mental health—take action immediately!",
                "• Left unchecked, extreme stress can lead to serious issues like heart disease and depression.",
                "• Seek help now—your well-being is too important to ignore."
            ]
        },
        "Mental Health Issues": {
            "Low Risk": [
                "Affirmation:",
                "• Your mental well-being is in great shape—keep prioritizing it!",
                "• A healthy mind strengthens every aspect of your life, from relationships to productivity.",
                "• Emotional balance is key to long-term well-being—you're on the right track!"
            ],
            "Moderate Risk": [
                "Caution:",
                "• Your mental well-being needs attention—small changes now can prevent bigger challenges later.",
                "• Feeling overwhelmed, moody, or anxious frequently? It’s time to take action.",
                "• Ignoring mental health concerns can lead to burnout, poor focus, and strained relationships."
            ],
            "High Risk": [
                "Red Alert:",
                "• Your mental health needs immediate attention—don’t ignore the signs.",
                "• Persistent sadness, anxiety, or emotional distress is NOT normal—seek help now.",
                "• Left unaddressed, mental health struggles can impact your physical health and daily life."
            ]
        }
    };

    return subtitles[parameter][riskLevel] || ["No subtitle available."];
}

function calculateParameterScore(parameter) {
    let score = 10; // Start with max score for each health area

    switch (parameter) {
        // 🏥 Medical Conditions
        case "Medical Conditions":
            if (formData.medicalConditions === "Yes") score -= 5;
            break;

        // 🏥 Surgeries or Hospitalizations
        case "Surgeries or Hospitalizations":
            if (formData.surgeries === "Yes") score -= 4;
            break;

        // 💊 Medications
        case "Medications":
            if (formData.medications === "Yes") score -= 3;
            break;

        // 🤧 Allergies
        case "Allergies":
            if (formData.allergies === "Yes") score -= 2;
            break;

        // 🏋‍♂ Physical Activity
        case "Physical Activity":
            if (formData.exercise === "Less than 30 minutes") score -= 6;
            else if (formData.exercise === "30 minutes to 1 hour") score -= 4;
            else if (formData.exercise === "1-2 hours") score -= 2;
            break;

        // 🍏 Diet
        case "Diet":
            if (formData.diet === "Non-Vegetarian") score -= 4;
            else if (formData.diet === "Balanced") score -= 2;
            break;

        // 😴 Sleep
        case "Sleep":
            if (formData.sleep === "Less than 5") score -= 6;
            else if (formData.sleep === "5-6") score -= 4;
            else if (formData.sleep === "7-8") score -= 2;
            break;

        // 🚬 Smoking
        case "Smoking":
            if (formData.smoking === "Yes") {
                if (formData.smokingDetail === "1-3 cigarettes") score -= 3;
                else if (formData.smokingDetail === "5-10 cigarettes") score -= 6;
                else if (formData.smokingDetail === "More than 10") score -= 9;
            }
            break;

        // 🍷 Alcohol Consumption
        case "Alcohol Consumption":
            if (formData.alcohol === "Daily") score -= 8;
            else if (formData.alcohol === "Frequently") score -= 6;
            else if (formData.alcohol === "Occasionally") score -= 3;
            break;

        // 😰 Stress Levels
        case "Stress Levels":
            if (formData.stress === "Almost always") score -= 6;
            else if (formData.stress === "Frequently") score -= 4;
            else if (formData.stress === "Occasionally") score -= 2;
            break;

        // 🧠 Mental Health Issues
        case "Mental Health Issues":
            if (formData.mentalHealthIssues === "Yes") score -= 5;
            break;
    }

    // 🛑 Ensure score doesn't go below 0
    return Math.max(score, 0);
}

function getHealthAreas() {
    const riskLevels = {
        high: "High Risk",
        moderate: "Moderate Risk",
        low: "Low Risk"
    };

    function determineRisk(parameter) {
        const paramScore = calculateParameterScore(parameter);

        if (paramScore <= 3) return riskLevels.high;
        if (paramScore <= 6) return riskLevels.moderate;
        return riskLevels.low;
    }

    return {
        "Medical Conditions": determineRisk("Medical Conditions"),
        "Surgeries or Hospitalizations": determineRisk("Surgeries or Hospitalizations"),
        "Medications": determineRisk("Medications"),
        "Allergies": determineRisk("Allergies"),
        "Physical Activity": determineRisk("Physical Activity"),
        "Diet": determineRisk("Diet"),
        "Sleep": determineRisk("Sleep"),
        "Smoking": determineRisk("Smoking"),
        "Alcohol Consumption": determineRisk("Alcohol Consumption"),
        "Stress Levels": determineRisk("Stress Levels"),
        "Mental Health Issues": determineRisk("Mental Health Issues")
    };
}

function getOverallHealthSuggestion(score, riskStatus) {
    if (riskStatus === "Low Risk") {
        return [
            "Great job! You're maintaining a healthy lifestyle. Keep up the good work!",
            "Continue with your current habits and make sure to have regular check-ups.",
            "Stay informed about preventive healthcare options."
        ];
    } else if (riskStatus === "Moderate Risk") {
        return [
            "You're doing well, but there's room for improvement.",
            "Focus on making small, sustainable changes to improve your health.",
            "Consider consulting with a healthcare provider for personalized advice."
        ];
    } else if (riskStatus === "Normal Risk") {
        return [
            "Your health is at a normal risk level.",
            "Consider making lifestyle changes to improve your overall health.",
            "Regular monitoring and preventive measures can help maintain your health."
        ];
    } else {
        return [
            "Your health is at high risk.",
            "It's important to seek medical advice and make significant lifestyle changes.",
            "Follow a strict health management plan as advised by your healthcare provider."
        ];
    }
}

function generateSummaryTable(doc, score, riskStatus, overallHealthSuggestion) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("Overall Health Summary", 105, 50, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");

    // Summary Table
    let summaryData = [
        ["Overall Health Score", `${score}/100`],
        ["Risk Status", riskStatus],
    ];

    doc.autoTable({
        startY: 60,
        head: [["Metric", "Value"]],
        body: summaryData,
        theme: "grid",
        styles: { fontSize: 10, halign: "center" },
    });

    let y = doc.autoTable.previous.finalY + 10;

    doc.setFont("helvetica", "bold");
    doc.text("Overall Health Suggestions:", 14, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    overallHealthSuggestion.forEach((suggestion) => {
        doc.text(`• ${suggestion}`, 14, y);
        y += 6;
    });

    return y + 10;  // Return updated Y position
}

function generateHealthRiskTable(doc, y, healthAreas) {
    doc.setFont("helvetica", "bold");
    doc.text("Health Area Risk Levels", 105, y, { align: "center" });

    y += 8;

    let healthData = Object.entries(healthAreas).map(([key, value]) => [
        key,
        {
            content: value,
            styles: { textColor: getRiskColor(value) } // Color the text based on risk level
        }
    ]);

    doc.autoTable({
        startY: y,
        head: [["Health Area", "Risk Level"]],
        body: healthData,
        theme: "grid",
        styles: { fontSize: 10, halign: "center" },
        tableWidth: 90, // Increase the table width by 10
        margin: { left: (doc.internal.pageSize.width - 90) / 2 } // Center align the table
    });

    return doc.autoTable.previous.finalY + 10;
}

function generateRiskDetails(doc, y, healthAreas) {
    Object.keys(healthAreas).forEach((key) => {
        // 🛑 Check if there's enough space, otherwise start a new page
        if (y > doc.internal.pageSize.height - 60) {
            doc.addPage();
            y = 20; // Reset y position at top of the new page
        }

        let riskLevel = healthAreas[key];
        let riskScore = calculateParameterScore(key);
        let subtitleText = getRiskSubtitle(key, riskLevel);
        let riskColor = getRiskColor(riskLevel); // 🎨 Get Risk Level color

        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text(key, 14, y);
        y += 6;

        // 🏷️ Risk Score & Risk Level Table (Ensure it fits before adding)
        if (y > doc.internal.pageSize.height - 50) {
            doc.addPage();
            y = 20;
        }
        doc.autoTable({
            startY: y,
            head: [["Metric", "Value"]],
            body: [
                ["Risk Score", `${riskScore}/10`], // ✅ Risk Score Visible
                ["Risk Level", { content: riskLevel, styles: { textColor: riskColor } }] // ✅ Risk Level Colored
            ],
            theme: "grid",
            styles: { fontSize: 10, halign: "center" },
        });

        y = doc.autoTable.previous.finalY + 10;

        // 🔹 Subtitle Section (Always Shown)
        if (y > doc.internal.pageSize.height - 50) {
            doc.addPage();
            y = 20;
        }
        doc.setFont("helvetica", "bold");
        doc.text(subtitleText[0], 14, y);
        y += 6;
        doc.setFont("helvetica", "normal");

        let lines = doc.splitTextToSize(subtitleText.slice(1).join("\n"), 180);
        doc.text(lines, 14, y);
        y += lines.length * 6 + 10; // Adjust spacing

        // 🔴 "How to Improve" Section (Only for Moderate & High Risk)
        if (riskLevel !== "Low Risk") {
            if (y > doc.internal.pageSize.height - 50) {
                doc.addPage();
                y = 20;
            }
            let suggestions = getDetailedSuggestions(key, riskLevel);
            doc.setFont("helvetica", "bold");
            doc.text("How to Improve:", 14, y);
            y += 6;
            doc.setFont("helvetica", "normal");

            let suggestionLines = doc.splitTextToSize(suggestions.join("\n"), 180);
            doc.text(suggestionLines, 14, y);
            y += suggestionLines.length * 6 + 10; // Adjust spacing
        }

        // 📏 Add Divider Line to Separate Sections (If there's space)
        if (y < doc.internal.pageSize.height - 20) {
            doc.setDrawColor(150, 150, 150);
            doc.setLineWidth(0.5);
            doc.line(10, y, 200, y);
            y += 10;
        }

        // 🛑 Final Check for Page Break
        if (y > doc.internal.pageSize.height - 50) {
            doc.addPage();
            y = 20;
        }
    });

    return y;
}

function generatePDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    // ✅ Check if autoTable is available
    if (typeof doc.autoTable !== "function") {
        alert("Error: jsPDF AutoTable plugin is not loaded.");
        return;
    }

    const currentDate = new Date().toLocaleDateString();
    const currentTime = new Date().toLocaleTimeString();
    const { score, riskStatus } = calculateHealthScore();
    const overallHealthSuggestion = getOverallHealthSuggestion(score, riskStatus);
    const healthAreas = getHealthAreas();

    // 🏢 Add Logo (Ensure logo.png is in the same directory)
    const logo = new Image();
    logo.src = "logo.png";  // Make sure the logo is accessible

    logo.onload = function () {
        doc.addImage(logo, "PNG", 10, 10, 65, 15); // Left-side logo (40mm width, 15mm height)

        // 📅 Date & Time (Right-aligned)
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.text(`Date: ${currentDate}`, 200, 15, { align: "right" });
        doc.text(`Time: ${currentTime}`, 200, 22, { align: "right" });

        doc.setFontSize(16);
        doc.text("HEALTH RISK ASSESSMENT", 105, 35, { align: "center" });

        let y = 45;
        y = generateSummaryTable(doc, score, riskStatus, overallHealthSuggestion, y);
        y = generateHealthRiskTable(doc, y, healthAreas);

        doc.addPage();
        y = 20;
        y = generateRiskDetails(doc, y, healthAreas);

        doc.save("Health_Risk_Assessment.pdf");
    };

    if (logo.complete) {
        logo.onload();
    }
}

function getDetailedSuggestions(parameter, riskLevel) {
    const suggestions = {
        "Medical Conditions": {
            "Low Risk": [
                "• Maintain regular health check-ups to catch any potential risks early.",
                "• Stay active and eat a balanced diet to keep your immunity strong.",
                "• Monitor any mild symptoms and address them before they escalate."
            ],
            "Moderate Risk": [
                "• Address existing health conditions with proper treatment plans.",
                "• Focus on early intervention to prevent escalation.",
                "• Adjust your lifestyle to reduce contributing risk factors.",
            ],
            "High Risk": [
                "• Seek immediate medical advice and stick to prescribed treatments.",
                "• Prioritize lifestyle changes to mitigate risks quickly.",
                "• Regularly monitor symptoms and respond proactively."
            ]
        },
        "Surgeries or Hospitalizations": {
            "Low Risk": [
                "• Maintain a strong immune system through balanced nutrition and exercise.",
                "• Keep track of family medical history to anticipate potential future concerns.",
                "• Ensure timely vaccinations and screenings."
            ],
            "Moderate Risk": [
                "• Adhere strictly to doctor’s recommendations for past conditions.",
                "• Strengthen recovery by following a structured diet and exercise plan.",
                "• Reduce health risks by managing stress and maintaining a healthy weight."
            ],
            "High Risk": [
                "• Follow a structured care plan designed by medical experts.",
                "• Eliminate lifestyle factors contributing to hospitalizations.",
                "• Ensure you have emergency medical contacts and access to rapid care."
            ]
        },
        "Medications": {
            "Low Risk": [
                "• Regularly review your medications with your doctor to ensure they’re still necessary.",
                "• Keep a list of all your medications and dosages for easy reference.",
                "• Store your medications properly to maintain their effectiveness."
            ],
            "Moderate Risk": [
                "• Keep track of side effects and discuss any concerns with your healthcare provider.",
                "• Avoid self-medicating or adjusting doses without professional guidance.",
                "• Ensure you’re taking medications at the correct time and under the right conditions."

            ],
            "High Risk": [
                "• Do not stop or change medications without consulting your doctor immediately.",
                "• Have a trusted caregiver or family member help you manage your medication schedule.",
                "• If you’re on multiple medications, consider a comprehensive review with a specialist."
            ]
        },
        "Allergies": {
            "Low Risk": [
                "• Limit exposure to dust, strong perfumes, and incense sticks that may trigger allergies.",
                "• Use natural remedies like honey, turmeric, and tulsi to build immunity against allergens",
                "• Keep your living space clean—regular dusting and ventilation can prevent allergic reactions."
            ],
            "Moderate Risk": [
                "• Identify your specific triggers and take steps to avoid them.",
                "• Consider an allergy test to pinpoint food, dust, or pollen allergies.",
                "• Use mild, fragrance-free personal care products to reduce skin irritation."
            ],
            "High Risk": [
                "• Always carry prescribed emergency medication and educate those around you on how to help in case of a reaction.",
                "• Avoid eating outside unless you are certain about the ingredients used.",
                "• Maintain an allergy diary to track triggers and symptoms for better management."
            ]
        },
        "Physical Activity": {
            "Low Risk": [
                "• Add variety to your routine with yoga, walking, or bodyweight exercises.",
                "• Make movement a habit—take the stairs, stretch between work, or go for short walks.",
                "• Focus on strengthening exercises to improve posture and prevent joint issues."
            ],
            "Moderate Risk": [
                "• Begin with low-impact exercises like brisk walking or simple stretching.",
                "• Avoid prolonged sitting—set a reminder to stand up and move every 30–60 minutes.",
                "• Find a workout buddy to stay motivated and accountable."
            ],
            "High Risk": [
                "• Begin with simple, low-impact activities like chair exercises or slow walking.",
                "• Consult a fitness expert or physiotherapist if you experience pain while moving.",
                "• Focus on mobility and flexibility to ease stiffness and improve movement."
            ]
        },
        "Diet": {
            "Low Risk": [
                "• Include a variety of seasonal fruits and vegetables for better nutrition.",
                "• Stay hydrated—water aids digestion and keeps energy levels steady.",
                "• Focus on mindful eating—chew slowly and avoid distractions during meals."
            ],
            "Moderate Risk": [
                "• Reduce fried and processed foods—opt for grilled, steamed, or home-cooked meals.",
                "• Add more fiber to your diet through fruits, vegetables, and whole grains.",
                "• Cut down on sugary drinks and opt for fresh juices, buttermilk, or herbal teas instead."
            ],
            "High Risk": [
                "• Consult a nutritionist for a personalized diet plan suited to your health conditions.",
                "• Reduce intake of deep-fried, high-fat, and sugary foods—opt for lighter, nutrient-dense meals.",
                "• Eat at regular intervals to maintain stable blood sugar and avoid binge eating."
            ]
        },
        "Sleep": {
            "Low Risk": [
                "• Stick to a consistent sleep schedule, even on weekends.",
                "• Avoid screen time at least 30–60 minutes before bedtime for better sleep quality.",
                "• Ensure a dark, cool, and quiet sleeping environment for uninterrupted rest."
            ],
            "Moderate Risk": [
                "• Reduce blue light exposure by using night mode on screens or wearing blue light-blocking glasses.",
                "• Create a bedtime ritual—dim the lights, take deep breaths, or stretch to signal sleep time.",
                "• Avoid long daytime naps, especially late in the afternoon, to prevent nighttime disturbances."
            ],
            "High Risk": [
                "• Seek professional help if you experience severe insomnia or frequent sleep disruptions.",
                "• Reduce stress levels through meditation, breathing exercises, or guided relaxation techniques.",
                "• Limit alcohol and nicotine, as they can interfere with deep sleep cycles."
            ]
        },
        "Smoking": {
            "Low Risk": [
                "• Continue avoiding situations where smoking is encouraged or normalized.",
                "• Educate yourself on the long-term benefits of staying smoke-free.",
                "• Encourage friends and family who smoke to consider quitting for their health."

            ],
            "Moderate Risk": [
                "• Reduce the number of cigarettes you smoke per day and set a quit timeline.",
                "• Identify your smoking triggers (stress, social situations, habits) and find healthier alternatives.",
                "• Replace smoking breaks with short walks, deep breathing, or chewing gum."

            ],
            "High Risk": [
                "• Seek medical support or counseling for a structured quitting plan.",
                "• Join a smoking cessation program or use quit-smoking apps for motivation.",
                "• Consider therapy, meditation, or exercise to manage withdrawal symptoms and cravings."
            ]
        },
        "Alcohol Consumption": {
            "Low Risk": [
                "• Continue limiting alcohol to occasional social settings and within safe limits.",
                "• Stay hydrated and pair alcoholic beverages with food to minimize impact.",
                "• Set personal boundaries to ensure drinking never affects your health or lifestyle."
            ],
            "Moderate Risk": [
                "• Reduce the frequency of alcohol consumption and set drink limits per occasion.",
                "• Replace alcohol with non-alcoholic alternatives in social settings.",
                "• Recognize triggers that lead to drinking and find healthier coping mechanisms."
            ],
            "High Risk": [
                "• Consider professional help, counseling, or a rehabilitation program for support.",
                "• Begin by reducing alcohol consumption gradually to avoid withdrawal symptoms.",
                "• Develop a strong support system to help you stay accountable and motivated."
            ]
        },
        "Stress Levels": {
            "Low Risk": [
                "• Maintain your healthy stress management techniques like meditation, exercise, or deep breathing.",
                "• Continue prioritizing self-care and setting boundaries to avoid burnout.",
                "• Engage in activities that bring you joy, whether it's hobbies, socializing, or relaxation."
            ],
            "Moderate Risk": [
                "• Identify major stress triggers and create a plan to address or reduce them.",
                "• Incorporate deep breathing exercises or meditation to calm your nervous system.",
                "• Avoid excessive caffeine and screen time, especially before bedtime."
            ],
            "High Risk": [
                "• Consult a professional for therapy or stress management coaching.",
                "• Prioritize sleep, nutrition, and hydration to stabilize your body's response to stress.",
                "• Make time for relaxation techniques like yoga, massage, or even a simple walk in nature."
            ]
        },
        "Mental Health Issues": {
            "Low Risk": [
                "• Continue practicing self-care routines like mindfulness, journaling, or hobbies.",
                "• Stay socially connected with friends, family, or community groups.",
                "• Keep a balanced lifestyle with proper sleep, nutrition, and regular exercise."
            ],
            "Moderate Risk": [
                "• Identify stressors and develop coping strategies like deep breathing or guided meditation.",
                "• Talk to a trusted friend, family member, or professional about your feelings.",
                "• Reduce screen time and engage in activities that relax and recharge you."
            ],
            "High Risk": [
                "• Seek professional support from a psychologist, counselor, or psychiatrist.",
                "• Establish a structured routine with healthy habits to improve stability.",
                "• Avoid isolation—connect with supportive people and share your concerns."
            ]
        }
    };

    return suggestions[parameter][riskLevel] || ["No specific suggestions available."];
}

// Function to Get Risk Level
function getRiskLevel(value, min, max) {
    return value < min || value > max ? "Moderate" : "Low";
}