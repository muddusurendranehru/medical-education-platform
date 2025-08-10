-- content/lectures/cardiology.sql
-- Fixed to match your actual clinical_lectures table structure

-- Heart Failure Management Lecture
INSERT INTO clinical_lectures (
    topic_id,
    title,
    description,
    content,
    clinical_pearls,
    differential_diagnosis,
    treatment_approach,
    case_study,
    duration_minutes,
    order_index,
    is_published,
    specialty,
    difficulty_level,
    created_at
) VALUES (
    2, -- Heart Failure (your actual topic_id)
    'Heart Failure Management in Indian Healthcare',
    'Comprehensive guide to heart failure diagnosis and management tailored for Indian healthcare settings, covering pathophysiology, clinical assessment, and evidence-based treatment protocols.',
    'Heart failure affects 8-10 million Indians, with common causes including coronary artery disease (45%), hypertension (25%), and diabetes (20%). The condition results from impaired cardiac contractility or relaxation, leading to inadequate cardiac output and compensatory RAAS activation.

**Clinical Presentation:**
- Progressive dyspnea (exertional progressing to rest)
- Orthopnea and paroxysmal nocturnal dyspnea
- Fatigue and reduced exercise tolerance
- Pedal edema progressing upwards
- Weight gain and abdominal distension

**Physical Examination:**
- Elevated jugular venous pressure (>3cm above sternal angle)
- S3 gallop rhythm (pathognomonic when present)
- Bilateral fine crackles on chest auscultation
- Pitting pedal edema
- Hepatomegaly and ascites in advanced cases

**Diagnostic Investigations:**
- ECG: Look for LVH, arrhythmias, ischemic changes
- Echocardiography: Essential for LVEF assessment and wall motion
- Chest X-ray: Cardiomegaly, pulmonary edema, pleural effusions
- NT-proBNP: >400 pg/ml suggests cardiac cause of dyspnea
- Complete metabolic panel and renal function assessment',
    '["Start ACE inhibitors and beta-blockers early, even during acute phase stabilization", "Daily weight monitoring is crucial - 2kg gain in 3 days warrants immediate evaluation", "BNP/NT-proBNP >400 pg/ml helps differentiate cardiac vs pulmonary causes of dyspnea", "In resource-limited rural settings, clinical assessment remains the cornerstone of diagnosis", "Aggressive diabetes and hypertension control provides dual cardiovascular benefit"]',
    '["Acute coronary syndrome - check troponins, ECG changes", "Pulmonary embolism - D-dimer, CT-PA if high suspicion", "Pneumonia - fever, productive cough, chest X-ray consolidation", "COPD exacerbation - smoking history, airflow limitation", "Kidney disease - elevated creatinine, proteinuria", "Thyroid disorders - TSH levels, clinical signs"]',
    '**Acute Management:**
- IV furosemide 40-80mg (adjust based on previous diuretic use)
- Oxygen supplementation if SpO2 <90%
- ACE inhibitor starting at low dose if not hypotensive
- Fluid restriction <1.5L/day
- Daily weight and fluid balance monitoring

**Chronic Management:**
- ACE inhibitors: Enalapril 2.5mg BD, titrate to 10mg BD
- Beta-blockers: Metoprolol 25mg BD, titrate to 100mg BD  
- Diuretics: Furosemide 40mg OD, adjust based on symptoms
- Aldosterone antagonist: Spironolactone 25mg OD if LVEF <35%
- SGLT2 inhibitors: Consider if diabetic for dual benefit

**Lifestyle Modifications:**
- Dietary sodium restriction <2g/day
- Fluid restriction 1.5-2L/day if symptomatic
- Regular graduated exercise program
- Vaccination (influenza, pneumococcal)',
    'A 58-year-old male shopkeeper from Mumbai presents with 2-week history of progressive breathlessness, orthopnea, and bilateral leg swelling. He has 10-year history of diabetes and hypertension. On examination: BP 110/70, HR 110/min, elevated JVP, S3 gallop, bilateral crackles, and pitting pedal edema. Echo shows LVEF 25%. 

**Management:** Started on furosemide 40mg, enalapril 5mg BD, metoprolol 25mg BD, and lifestyle counseling. After 4 weeks, patient improved from NYHA Class III to Class II with significant improvement in exercise tolerance and quality of life.',
    20,
    1,
    true,
    'Cardiology',
    'Postgraduate',
    NOW()
);

-- Myocardial Infarction Lecture
INSERT INTO clinical_lectures (
    topic_id,
    title,
    description,
    content,
    clinical_pearls,
    differential_diagnosis,
    treatment_approach,
    case_study,
    duration_minutes,
    order_index,
    is_published,
    specialty,
    difficulty_level,
    created_at
) VALUES (
    1, -- Myocardial Infarction (your actual topic_id)
    'Myocardial Infarction: Emergency Diagnosis and Management',
    'Time-critical approach to MI diagnosis and management, covering STEMI vs NSTEMI differentiation, reperfusion strategies, and Indian healthcare considerations.',
    'Myocardial infarction results from coronary artery occlusion due to atherosclerotic plaque rupture and subsequent thrombosis. In India, MI affects 1.6 million people annually with younger age of presentation (45-55 years) compared to Western populations.

**Pathophysiology:**
- STEMI: Complete coronary occlusion with transmural necrosis
- NSTEMI: Partial occlusion with subendocardial damage
- Time to reperfusion directly correlates with myocardial salvage

**Clinical Presentation:**
- Severe central chest pain lasting >20 minutes
- Radiation to left arm, jaw, neck, or epigastrium
- Associated diaphoresis, nausea, and dyspnea
- May be atypical in elderly, diabetics, and women
- Cardiogenic shock in severe cases

**ECG Changes:**
- STEMI: ST elevation ≥1mm in limb leads, ≥2mm in chest leads
- NSTEMI: ST depression, T-wave inversion, or normal ECG
- New left bundle branch block equivalent to anterior STEMI
- Posterior MI: Tall R waves in V1-V2, consider posterior leads',
    '["Door-to-needle time <30 minutes for thrombolysis, door-to-balloon <90 minutes for primary PCI", "Posterior MI: Look for tall R waves in V1-V2, obtain posterior leads V7-V9", "Right ventricular MI: Give IV fluids, avoid nitrates, check lead V4R", "Diabetic patients may present without typical chest pain - maintain high index of suspicion", "Pre-hospital ECG significantly reduces treatment delays and improves outcomes"]',
    '["Aortic dissection - chest/back pain, blood pressure differential, widened mediastinum", "Pulmonary embolism - dyspnea, pleuritic pain, risk factors for VTE", "Pericarditis - positional chest pain, pericardial friction rub, diffuse ST elevation", "Pneumothorax - sudden dyspnea, reduced breath sounds, hyperresonance", "Esophageal rupture - severe chest pain after vomiting, subcutaneous emphysema"]',
    '**Immediate Management (First 10 minutes):**
- Aspirin 300mg chewed (unless contraindicated)
- Clopidogrel 600mg loading dose
- Atorvastatin 80mg
- Metoprolol 25mg BD if hemodynamically stable
- Unfractionated heparin as per protocol

**Reperfusion Strategy:**
- Primary PCI: Gold standard if available within 120 minutes
- Thrombolysis: Streptokinase 1.5 million units IV over 60 minutes if PCI unavailable
- Contraindications to thrombolysis: Active bleeding, recent surgery, hemorrhagic stroke, severe hypertension >180/110

**Complication Management:**
- Cardiogenic shock: Intra-aortic balloon pump, inotropic support
- Arrhythmias: Amiodarone for VT/VF, temporary pacing for heart block
- Mechanical complications: Urgent cardiothoracic surgery consultation',
    'A 52-year-old businessman presents to emergency department with severe central chest pain radiating to left arm for 2 hours, associated with profuse sweating and nausea. He is a smoker with family history of coronary artery disease. ECG shows anterior STEMI. Primary PCI facility not available, so thrombolysis with streptokinase initiated within 45 minutes of presentation. Patient showed clinical and ECG evidence of successful reperfusion. Discharged on day 5 with dual antiplatelet therapy, statin, beta-blocker, and ACE inhibitor. Enrolled in cardiac rehabilitation program.',
    25,
    2,
    true,
    'Cardiology',
    'Postgraduate',
    NOW()
);

-- Shock Management Lecture
INSERT INTO clinical_lectures (
    topic_id,
    title,
    description,
    content,
    clinical_pearls,
    differential_diagnosis,
    treatment_approach,
    case_study,
    duration_minutes,
    order_index,
    is_published,
    specialty,
    difficulty_level,
    created_at
) VALUES (
    12, -- Shock (your actual topic_id)
    'Shock: Recognition and Emergency Management',
    'Systematic approach to shock recognition, classification, and management with focus on rapid assessment and evidence-based interventions.',
    'Shock represents a state of inadequate tissue perfusion leading to cellular hypoxia and potential organ dysfunction. Early recognition and appropriate intervention are crucial for patient survival.

**Classification of Shock:**
1. **Hypovolemic Shock:** Decreased intravascular volume (hemorrhage, dehydration, burns)
2. **Cardiogenic Shock:** Primary cardiac pump failure (MI, heart failure, arrhythmias)
3. **Distributive Shock:** Inappropriate vasodilation (sepsis, anaphylaxis, neurogenic)
4. **Obstructive Shock:** Impaired venous return (pulmonary embolism, tension pneumothorax, cardiac tamponade)

**Clinical Presentation:**
- Hypotension: SBP <90 mmHg or MAP <65 mmHg
- Tachycardia as compensatory mechanism
- Altered mental status (confusion, agitation, obtundation)
- Skin changes: Cold and clammy (except distributive shock)
- Decreased urine output (<0.5 ml/kg/hr)

**Hemodynamic Profiles:**
- Hypovolemic: Low CVP, high SVR, low cardiac output
- Cardiogenic: High CVP, high SVR, low cardiac output
- Distributive: Variable CVP, low SVR, high/normal cardiac output
- Obstructive: High CVP, high SVR, low cardiac output',
    '["Shock index (HR/SBP) >1.0 indicates significant intravascular volume depletion", "Serum lactate >4 mmol/L suggests significant tissue hypoperfusion", "Mean arterial pressure >65 mmHg is target for adequate organ perfusion", "Early goal-directed therapy within first 6 hours is critical for survival", "Avoid excessive fluid resuscitation - monitor for signs of fluid overload"]',
    '["Hypovolemic shock - hemorrhage, dehydration, third-spacing", "Cardiogenic shock - acute MI, heart failure, arrhythmias", "Septic shock - infection with systemic inflammatory response", "Anaphylactic shock - allergen exposure, rapid onset", "Neurogenic shock - spinal cord injury, high sympathetic blockade", "Obstructive shock - PE, pneumothorax, tamponade"]',
    '**Initial Resuscitation (ABC approach):**
- Establish large-bore IV access (2 sites, 16-18 gauge)
- Fluid challenge: 500ml crystalloid over 15-30 minutes
- Oxygen supplementation to maintain SpO2 >94%
- Continuous cardiac and blood pressure monitoring
- Foley catheter for accurate urine output measurement

**Specific Management by Type:**
- **Hypovolemic:** Aggressive crystalloid resuscitation, blood products if hemorrhagic
- **Cardiogenic:** Inotropic support (dobutamine), diuretics, mechanical circulatory support
- **Septic:** Early antibiotics (<1 hour), norepinephrine if fluid-refractory
- **Anaphylactic:** Epinephrine, corticosteroids, H1/H2 antihistamines

**Vasopressor Selection:**
- Norepinephrine: First-line agent for most shock states
- Epinephrine: Anaphylactic shock, cardiac arrest situations
- Vasopressin: Adjunctive therapy in catecholamine-refractory shock
- Dobutamine: Cardiogenic shock with adequate preload',
    'A 45-year-old female undergoes elective surgery and develops post-operative bleeding. She presents with BP 80/50 mmHg, HR 120/min, cold extremities, and decreased urine output. Hemoglobin drops from 12 to 7 g/dl. Diagnosed with hypovolemic shock secondary to hemorrhage. Management included rapid crystalloid resuscitation, blood transfusion, and urgent surgical control of bleeding source. Hemodynamic stability was restored within 2 hours with no evidence of organ dysfunction.',
    30,
    3,
    true,
    'Emergency Medicine',
    'Postgraduate',
    NOW()
);
