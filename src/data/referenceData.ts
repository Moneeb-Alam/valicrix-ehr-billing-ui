export interface ICD10Ref {
  code: string;
  description: string;
  categoryType: 'Primary Diagnosis' | 'Secondary / Secondary Symptom' | 'Screening / Baseline' | 'Risk Factor / Underlying';
}

export interface TestReferenceItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  overview: {
    whatItIs: string;
    whyDone: string;
    clinicalCauses: string[];
  };
  cptBreakdown: {
    commercial: { code: string; modifier?: string; rules: string };
    medicare: { code: string; modifier?: string; rules: string };
    notes: string;
  };
  icd10Chart: ICD10Ref[];
  hierarchyRules: string[];
  visualWalkthrough: {
    patientPrep: string;
    equipmentWorking: string;
    medicalIndications: string;
    videoTitle: string;
    diagramSteps: Array<{
      stepNumber: number;
      title: string;
      description: string;
    }>;
  };
}

export const DIAGNOSTIC_TESTS_REFERENCE: TestReferenceItem[] = [
  {
    id: 'ekg',
    title: 'Electrocardiogram (EKG / ECG)',
    subtitle: '12-Lead Resting Cardiac Rhythm & Conduction Tracing',
    category: 'Cardiovascular Diagnostics',
    overview: {
      whatItIs: 'A 12-lead electrocardiogram (EKG) records the electrical activity of the heart muscle through skin electrodes placed on limbs and chest walls.',
      whyDone: 'Performs rapid assessment of acute cardiac symptoms (chest pain, dyspnea, palpitations, syncope), detects ischemia/arrhythmias, and establishes baseline prior to cardiotoxic therapies.',
      clinicalCauses: ['Acute Coronary Syndrome (ACS) / Myocardial Ischemia', 'Arrhythmias (AFib, Atrial Flutter, PVCs, SVT)', 'Conduction Blocks (AV block, Bundle Branch Block)', 'Hypertensive Heart Disease & Left Ventricular Hypertrophy', 'Electrolyte Imbalances (Hyperkalemia/Hypokalemia)']
    },
    cptBreakdown: {
      commercial: {
        code: '93000',
        modifier: '-59',
        rules: 'Full global service (tracing + interpretation + report). Use Modifier -59 when performed alongside E/M visit to prevent NCCI bundling rejection.'
      },
      medicare: {
        code: '93000',
        modifier: '-59 (or -25 on E/M)',
        rules: 'Medicare enforces strict NCCI edit rules. If an E/M code (e.g. 99214) is billed on the same DOS, append -59 to 93000 or -25 to E/M code. Splitting technical (93005) and professional (93010) components requires component modifier billing.'
      },
      notes: 'Fee schedule average: $18 - $45 global. Must document physician signature and formal written interpretation in chart.'
    },
    icd10Chart: [
      { code: 'R07.89', description: 'Other chest pain', categoryType: 'Primary Diagnosis' },
      { code: 'R00.0', description: 'Tachycardia, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'R00.1', description: 'Bradycardia, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'R00.2', description: 'Palpitations', categoryType: 'Primary Diagnosis' },
      { code: 'K21.9', description: 'Gastro-esophageal reflux disease without esophagitis (GERD/Reflux chest pain)', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R94.31', description: 'Abnormal electrocardiogram (ECG / EKG)', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'I10', description: 'Essential (primary) hypertension', categoryType: 'Risk Factor / Underlying' },
      { code: 'E78.2', description: 'Mixed hyperlipidemia', categoryType: 'Risk Factor / Underlying' },
      { code: 'Z13.6', description: 'Encounter for screening for cardiovascular disorders (Fallback)', categoryType: 'Screening / Baseline' }
    ],
    hierarchyRules: [
      '1. Primary Priority: Acute Cardiac Symptoms — Bill R07.89 (Chest pain) or R00.2 (Palpitations) if patient presents with active complaints.',
      '2. Secondary Priority: GERD/GI chest pain — Link K21.9 if reflux was determined to mimic chest discomfort, paired with R07.89.',
      '3. Underlying Risk Factors: Link I10 (Hypertension) or E78.2 (Hyperlipidemia) as secondary diagnosis pointers.',
      '4. Screening Fallback: If performed as routine baseline without active symptoms, use Z13.6 (Cardiovascular screening).'
    ],
    visualWalkthrough: {
      patientPrep: 'Place patient in supine position with chest exposed. Clean skin with alcohol pads. Apply 10 electrode pads (4 limb leads on wrists/ankles, V1-V6 across precordium: V1 at 4th intercostal space right sternal border through V6 at 5th intercostal space midaxillary line). Ensure patient remains still without talking or shivering.',
      equipmentWorking: 'Galvanometer sensors detect microvolt electrical currents produced by cardiac depolarization/repolarization. Machine amplifies signals and traces 12 simultaneous leads across a standardized grid (10 mm/mV voltage, 25 mm/s sweep speed).',
      medicalIndications: 'Chest pain or pressure radiates to jaw/arm; suspected MI or GERD differential. EKG differentiates STEMI/NSTEMI from pericarditis or musculoskeletal chest wall strain.',
      videoTitle: 'Clinical Tutorial: 12-Lead EKG Lead Placement & Rhythm Interpretation',
      diagramSteps: [
        { stepNumber: 1, title: 'Patient Positioning & Skin Prep', description: 'Supine position; shave excess hair if necessary and wipe skin dry with alcohol.' },
        { stepNumber: 2, title: 'Anatomical Lead Placement', description: 'Position limb leads (RA, LA, RL, LL) and precordial leads V1-V6 accurately.' },
        { stepNumber: 3, title: 'Calibration & Signal Acquisition', description: 'Check 10mm/mV calibration mark, prompt patient to relax, run 12-lead strip.' },
        { stepNumber: 4, title: 'Physician Review & Sign-off', description: 'Measure PR, QRS, QT intervals; inspect ST segments and sign tracing.' }
      ]
    }
  },
  {
    id: 'bloodwork',
    title: 'Routine Blood Work & Venipuncture Panels',
    subtitle: 'Diagnostic Blood Draw, CBC, Metabolic & Lipid Screening',
    category: 'Laboratory & Phlebotomy',
    overview: {
      whatItIs: 'Routine venipuncture blood draw and multi-system blood panels including Complete Blood Count (CBC), Lipid Panel, Comprehensive Metabolic Panel (CMP/BMP), Hormonal (Testosterone), and Viral Titers (Hep B, MMRV).',
      whyDone: 'Monitors baseline organ function, detects anemia/infection, evaluates cardiovascular risk factors, screens for metabolic dysfunction, and checks viral immunity.',
      clinicalCauses: ['General Health Assessment & Metabolic Screening', 'Dyslipidemia & Atherosclerosis Risk Monitoring', 'Fatigue, Anemia & Chronic Disease Monitoring', 'Endocrine Dysfunction (Hypogonadism/Diabetes)', 'Immunity Verification for Healthcare/Occupational Health']
    },
    cptBreakdown: {
      commercial: {
        code: '36415',
        modifier: 'None (or -59 if required by specific payer policy)',
        rules: 'Routine venipuncture blood collection (routine tube draw). Billable alongside panel codes (e.g., 80053, 80061, 85025).'
      },
      medicare: {
        code: '36415',
        modifier: 'None',
        rules: 'Medicare reimburses venipuncture (36415) at standard national lab fee schedule rate (~$3.00). Must document venous access site and volume drawn.'
      },
      notes: 'Panels: Lipid Panel (80061), CBC with differential (85025), CMP (80053), BMP (80048), Testosterone (84403).'
    },
    icd10Chart: [
      { code: '36415', description: 'Routine venipuncture / Blood draw', categoryType: 'Primary Diagnosis' },
      { code: 'Z13.0', description: 'Encounter for screening for hematological disorders (CBC Screening)', categoryType: 'Screening / Baseline' },
      { code: 'Z13.220', description: 'Encounter for screening for lipid disorders', categoryType: 'Screening / Baseline' },
      { code: 'E78.2', description: 'Mixed hyperlipidemia', categoryType: 'Primary Diagnosis' },
      { code: 'E78.5', description: 'Hyperlipidemia, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'I10', description: 'Essential (primary) hypertension', categoryType: 'Risk Factor / Underlying' },
      { code: 'Z13.228', description: 'Encounter for screening for metabolic disorders (CMP/BMP Screening)', categoryType: 'Screening / Baseline' },
      { code: 'R73.03', description: 'Prediabetes', categoryType: 'Primary Diagnosis' },
      { code: 'Z11.59', description: 'Encounter for screening for other viral diseases (MMRV / Hep B Titers)', categoryType: 'Screening / Baseline' },
      { code: 'E29.1', description: 'Testicular hypofunction (Low Testosterone)', categoryType: 'Primary Diagnosis' }
    ],
    hierarchyRules: [
      '1. Established Chronic Conditions: Link primary diagnosis (e.g. E78.2 for Lipid panel, R73.03 for CMP) when monitoring known conditions.',
      '2. Screening Guidelines: Use Z13.220 (Lipid screening), Z13.0 (CBC screening), or Z13.228 (Metabolic screening) for annual preventive visits.',
      '3. Titers Priority: Link Z11.59 for occupational viral immunity verification (Hep B / MMRV).',
      '4. Hormone Evaluation: Link E29.1 for testosterone level checks when symptoms of hypogonadism are reported.'
    ],
    visualWalkthrough: {
      patientPrep: 'Confirm patient fasting status (8-12 hours for lipid/glucose panels). Identify patient with 2 unique identifiers. Apply tourniquet 3-4 inches above antecubital fossa. Palpate median cubital or cephalic vein. Clean site with 70% isopropyl alcohol for 30 seconds and let dry.',
      equipmentWorking: 'Vacutainer tubes with specific additive color tops (Lavender EDTA for CBC, Gold/SST gel separator for CMP/Lipids, Red non-additive for titers) draw precise blood volumes via vacuum suction.',
      medicalIndications: 'Screening for dyslipidemia, diabetes, electrolyte abnormalities, or organ dysfunction. d-Dimer or CBC for infection/anemia.',
      videoTitle: 'Phlebotomy Standard Operating Procedure & Vacutainer Order of Draw',
      diagramSteps: [
        { stepNumber: 1, title: 'Patient Verification & Tube Setup', description: 'Verify identifiers, fasting status, and assemble tubes according to Order of Draw.' },
        { stepNumber: 2, title: 'Tourniquet & Aseptic Preparation', description: 'Apply tourniquet <1 min, sanitize skin in concentric circles, insert 21G-23G needle bevel up at 15-30°.' },
        { stepNumber: 3, title: 'Tube Filling & Immediate Inversion', description: 'Fill vacuum tubes completely; gently invert lavender and gold tubes 5-8 times immediately.' },
        { stepNumber: 4, title: 'Post-Draw Care & Labeling', description: 'Release tourniquet, apply gauze & direct pressure, label tubes at bedside in front of patient.' }
      ]
    }
  },
  {
    id: 'strep',
    title: 'Rapid Strep A Immunoassay Test',
    subtitle: 'Group A Streptococcus Direct Antigen Test',
    category: 'Point-of-Care Diagnostics',
    overview: {
      whatItIs: 'Rapid Lateral Flow Immunoassay for qualitative detection of Group A Streptococcal antigen directly from throat swabs.',
      whyDone: 'Differentiates bacterial Streptococcal pharyngitis from viral sore throat in patients presenting with fever, tonsillar exudates, and anterior cervical lymphadenopathy.',
      clinicalCauses: ['Group A Beta-Hemolytic Streptococcal Pharyngitis', 'Acute Tonsillitis / Exudative Pharyngitis', 'Rheumatic Fever & Post-Streptococcal Glomerulonephritis Prevention']
    },
    cptBreakdown: {
      commercial: {
        code: '87880',
        modifier: '-QW',
        rules: 'Direct optical immunoassay for Group A Strep. Requires modifier -QW for CLIA-waived laboratories.'
      },
      medicare: {
        code: '87880',
        modifier: '-QW',
        rules: 'Medicare CLIA-waived requirement: Must append -QW to 87880. PCR nucleic acid direct probe (87651) is billed without -QW if performed in moderate/high complexity lab.'
      },
      notes: 'CLIA Certificate of Waiver required. Typical reimbursement: $14 - $22.'
    },
    icd10Chart: [
      { code: 'J02.0', description: 'Streptococcal pharyngitis (Confirmed Strep throat)', categoryType: 'Primary Diagnosis' },
      { code: 'J06.9', description: 'Acute upper respiratory infection, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'J02.9', description: 'Acute pharyngitis, unspecified', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R07.0', description: 'Pain in throat', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Confirmed Strep Test Positive: Bill J02.0 (Streptococcal pharyngitis) as primary diagnosis.',
      '2. Negative Rapid Strep / Suspected Acute URI: Bill J06.9 (Acute upper respiratory infection) or J02.9 (Acute pharyngitis).',
      '3. Symptom Linkage: Link R07.0 (Sore throat) as secondary diagnosis pointer.'
    ],
    visualWalkthrough: {
      patientPrep: 'Depress tongue with tongue blade. Swab posterior pharynx and both tonsillar pillars vigorously with rayon/dacron swab. Avoid touching teeth, gums, tongue, or uvula to prevent salivary contamination.',
      equipmentWorking: 'Reagents A (acetic acid) and B (sodium nitrite) extract Group A Strep carbohydrate antigen. Extracted fluid flows down membrane strip via capillary action; Strep antigen binds gold-conjugated antibodies forming pink/red test line.',
      medicalIndications: 'Sore throat, fever >100.4°F, tonsillar exudates, absence of cough (Centor criteria 3-4 points).Differentiates viral URI from bacterial infection requiring penicillin/amoxicillin.',
      videoTitle: 'Clinical Demonstration: Throat Swab Collection & Rapid Strep Lateral Flow Cassette',
      diagramSteps: [
        { stepNumber: 1, title: 'Throat Swab Technique', description: 'Depress tongue; firmly swab tonsillar fossae and posterior pharynx avoiding tongue/cheek contact.' },
        { stepNumber: 2, title: 'Reagent Extraction', description: 'Dispense 4 drops Reagent 1 and 4 drops Reagent 2 into extraction tube; insert swab and rotate 10 times.' },
        { stepNumber: 3, title: 'Cassette Development', description: 'Express liquid from swab tip into tube, insert test strip, wait 5 minutes.' },
        { stepNumber: 4, title: 'Result Interpretation', description: 'Read control line (C) and test line (T). Two lines = Positive; One line (C only) = Negative.' }
      ]
    }
  },
  {
    id: 'flu',
    title: 'Rapid Influenza A + B Immunoassay / PCR',
    subtitle: 'Point-of-Care Influenza Viral Antigen Detection',
    category: 'Point-of-Care Diagnostics',
    overview: {
      whatItIs: 'Rapid viral antigen immunoassay or multiplex PCR test for qualitative detection and differentiation of Influenza Type A and Type B nucleoprotein antigens from nasal or nasopharyngeal swabs.',
      whyDone: 'Guides early antiviral treatment decisions (e.g. Oseltamivir / Tamiflu within 48h of onset), prevents inappropriate antibiotic usage, and informs infection control protocols.',
      clinicalCauses: ['Seasonal Influenza A / B Virus Infection', 'Acute Respiratory Febrile Illness', 'High-risk Patient Exposure & Outbreak Management']
    },
    cptBreakdown: {
      commercial: {
        code: '87804',
        modifier: '-QW',
        rules: 'Influenza immunoassay direct with optic readout. Requires modifier -QW. Note: If testing both Flu A & B on separate channels, bill 2 units with -59 modifier on unit 2 if permitted by payer.'
      },
      medicare: {
        code: '87804',
        modifier: '-QW',
        rules: 'Must append -QW for CLIA waived status. Combined Flu/COVID PCR assay is billed under 87637.'
      },
      notes: 'Fee schedule: $16 - $28 per unit. CLIA waived.'
    },
    icd10Chart: [
      { code: 'J11.1', description: 'Influenza due to unidentified influenza virus with other respiratory manifestations', categoryType: 'Primary Diagnosis' },
      { code: 'J06.9', description: 'Acute upper respiratory infection, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'J10.1', description: 'Influenza due to other identified influenza virus with other respiratory manifestations', categoryType: 'Primary Diagnosis' },
      { code: 'R50.9', description: 'Fever, unspecified', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R05.1', description: 'Acute cough', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Confirmed Influenza Positive: Link J11.1 (Influenza with respiratory symptoms) as primary diagnosis.',
      '2. Negative Test / Suspected Viral URI: Link J06.9 (Acute URI unspecified).',
      '3. Symptom Pointers: Attach R50.9 (Fever) and R05.1 (Acute cough) as secondary pointers.'
    ],
    visualWalkthrough: {
      patientPrep: 'Tilt patient head back 70°. Insert flexible swab gently into nostril parallel to palate until resistance is met or distance is equal to that from ear to nostril of patient (nasopharynx). Rotate swab 3-5 times and leave in place for 5 seconds to absorb secretions.',
      equipmentWorking: 'Mucosal sample is eluted in extraction buffer. Viral nucleoproteins bind monoclonal antibody-colloidal gold conjugates and migrate across nitrocellulose strip, producing visual test bands.',
      medicalIndications: 'Sudden onset fever, myalgias, severe fatigue, headache, dry cough during peak influenza season (November-April). Differentiates flu from bacterial pneumonia or common cold.',
      videoTitle: 'Nasopharyngeal Swab Technique & Rapid Influenza Assay Protocol',
      diagramSteps: [
        { stepNumber: 1, title: 'Head Position & Swab Insertion', description: 'Tilt head back 70°; insert swab horizontally along nasal floor to posterior nasopharynx.' },
        { stepNumber: 2, title: 'Secretion Absorption', description: 'Rotate swab 3-5 times over nasopharyngeal mucosa; hold 5s to absorb fluid.' },
        { stepNumber: 3, title: 'Elution & Cassette Loading', description: 'Swirl swab in extraction tube 10-15s, squeeze swab tip against wall, drop 3 drops onto test cassette.' },
        { stepNumber: 4, title: 'Flu A / Flu B Line Verification', description: 'Read at 10-15 minutes. Verify Control band, Flu A band, and Flu B band.' }
      ]
    }
  },
  {
    id: 'spirometry',
    title: 'Spirometry Pulmonary Function Test',
    subtitle: 'Forced Expiratory Volume (FEV1/FVC) Flow-Volume Loop Assessment',
    category: 'Pulmonary Diagnostics',
    overview: {
      whatItIs: 'Spirometry measures the volume and speed of air an individual can forcibly exhale and inhale. Evaluates Forced Vital Capacity (FVC), Forced Expiratory Volume in 1 second (FEV1), and the FEV1/FVC ratio.',
      whyDone: 'Diagnoses obstructive vs. restrictive airway diseases (Asthma vs. COPD), monitors disease progression, assesses therapeutic response to bronchodilators, and performs pre-operative clearance.',
      clinicalCauses: ['Chronic Obstructive Pulmonary Disease (COPD / Emphysema)', 'Bronchial Asthma & Exercise-Induced Bronchospasm', 'Chronic Cough & Dyspnea of Unknown Etiology', 'Occupational / Tobacco Smoke Airway Damage Assessment']
    },
    cptBreakdown: {
      commercial: {
        code: '94010',
        modifier: '-59',
        rules: 'Spirometry, including graphic record, total capacity, and expiratory flow rate measurements. Append Modifier -59 if performed on same day as E/M visit.'
      },
      medicare: {
        code: '94010',
        modifier: '-59',
        rules: 'Medicare requires 3 acceptable, reproducible forced expiratory maneuvers meeting ATS/ERS standards. Bill 94060 if pre- and post-bronchodilator administration is performed.'
      },
      notes: 'Average fee: $35 - $65. Must retain flow-volume curve tracings in patient chart.'
    },
    icd10Chart: [
      { code: 'J44.9', description: 'Chronic obstructive pulmonary disease, unspecified (COPD)', categoryType: 'Primary Diagnosis' },
      { code: 'J45.909', description: 'Unspecified asthma, uncomplicated', categoryType: 'Primary Diagnosis' },
      { code: 'R05.1', description: 'Acute cough', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R94.6', description: 'Abnormal results of pulmonary function studies', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'F17.200', description: 'Nicotine dependence, cigarettes, uncomplicated', categoryType: 'Risk Factor / Underlying' },
      { code: 'Z87.891', description: 'Personal history of nicotine dependence', categoryType: 'Risk Factor / Underlying' }
    ],
    hierarchyRules: [
      '1. Confirmed Airway Disease: Bill J44.9 (COPD) or J45.909 (Asthma) as primary diagnosis if patient has known airway disease.',
      '2. Symptom Evaluation: Bill R05.1 (Cough) or R06.02 (Shortness of breath) if diagnostic evaluation for new symptoms.',
      '3. Tobacco Risk Pointer: Link F17.200 (Nicotine dependence) or Z87.891 (Tobacco history) as secondary risk factor.'
    ],
    visualWalkthrough: {
      patientPrep: 'Instruct patient to refrain from short-acting bronchodilators for 6 hours prior to test. Seat patient upright, apply nose clip, and ensure tight seal around disposable mouth filter with lips.',
      equipmentWorking: 'Pneumotachometer sensor calculates air velocity and volume using pressure differential transducres. Software plots Flow-Volume loops and compares actual FEV1/FVC values against age/height/gender predicted normals.',
      medicalIndications: 'Shortness of breath, wheezing, chronic productive cough in smokers. Differentiates obstructive deficit (FEV1/FVC < 0.70) from restrictive pattern.',
      videoTitle: 'Clinical Instruction: ATS Spirometry Patient Coaching & Curve Quality Control',
      diagramSteps: [
        { stepNumber: 1, title: 'Nose Clip & Mouthpiece Seal', description: 'Place nose clip, ensure upright posture, demonstrate deep maximal inspiration.' },
        { stepNumber: 2, title: 'Maximal Explosive Expiration', description: 'Instruct patient: "Blast air out as hard and fast as you can for at least 6 full seconds!"' },
        { stepNumber: 3, title: 'Acceptability & Reproducibility', description: 'Perform minimum 3 maneuvers. Check that top 2 FEV1 values are within 150mL of each other.' },
        { stepNumber: 4, title: 'Flow-Volume Loop Interpretation', description: 'Examine curve for concavity (obstruction). Document FEV1%, FVC%, and FEV1/FVC ratio.' }
      ]
    }
  },
  {
    id: 'depression',
    title: 'Annual Depression Screening (PHQ-9 / GAD-7)',
    subtitle: 'Standardized Mental & Behavioral Health Assessment',
    category: 'Behavioral Health & Screening',
    overview: {
      whatItIs: 'Administration and scoring of a standardized depression screening tool (e.g. Patient Health Questionnaire PHQ-9 or PHQ-2) during annual preventative or routine outpatient visits.',
      whyDone: 'Early detection of major depressive disorder, anxiety, suicidal risk, and mood disturbance in adolescent and adult populations.',
      clinicalCauses: ['Routine Annual Preventive Health Evaluation', 'Unexplained Somatic Symptoms (Fatigue, Insomnia, Chronic Pain)', 'Adjustment Reactions & Depressive Disorder Monitoring']
    },
    cptBreakdown: {
      commercial: {
        code: '96127',
        modifier: '-59',
        rules: 'Brief emotional/behavioral assessment (e.g., PHQ-9, GAD-7) with scoring and documentation. Append -59 when billed alongside routine E/M.'
      },
      medicare: {
        code: 'G0444',
        modifier: '-59',
        rules: 'Annual depression screening for Medicare beneficiaries, 5 to 15 minutes. Must use HCPCS code G0444 (not 96127) with Modifier -59 when billed with AWV (G0438/G0439).'
      },
      notes: 'Commercial CPT 96127 pays ~$5-$12 per unit. Medicare G0444 pays ~$18-$22.'
    },
    icd10Chart: [
      { code: 'Z13.31', description: 'Encounter for screening for depression (Primary screening code)', categoryType: 'Screening / Baseline' },
      { code: 'F32.9', description: 'Major depressive disorder, single episode, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'R45.851', description: 'Suicidal ideation', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'F41.1', description: 'Generalized anxiety disorder', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Primary Screening Priority: Always link Z13.31 (Screening for depression) as primary diagnosis for annual screening.',
      '2. Positive Screen / Diagnosed Condition: Link F32.9 (Major depressive disorder) if screen reveals clinical depression requiring treatment plan.',
      '3. High Risk Flag: Link R45.851 if patient screen indicates suicidal ideation.'
    ],
    visualWalkthrough: {
      patientPrep: 'Provide paper or digital PHQ-9 questionnaire in patient preferred language prior to physician encounter. Ensure private room environment for scoring review.',
      equipmentWorking: 'Standardized 9-question Likert scale (0=Not at all to 3=Nearly every day). Score range 0-27: 0-4 minimal, 5-9 mild, 10-14 moderate, 15-19 moderately severe, 20-27 severe depression.',
      medicalIndications: 'Mandatory annual quality screening for adults and seniors. Identifies silent mood disorders and suicidal risk.',
      videoTitle: 'Behavioral Health Screening: PHQ-9 Scoring & Clinical Action Thresholds',
      diagramSteps: [
        { stepNumber: 1, title: 'Patient Self-Administered Tool', description: 'Patient completes PHQ-9 questionnaire in waiting room or exam room.' },
        { stepNumber: 2, title: 'Score Summation & Sub-item 9 Check', description: 'Calculate total score (0-27); immediately check Question 9 for self-harm/suicidal thoughts.' },
        { stepNumber: 3, title: 'Payer-Specific Code Selection', description: 'Select Commercial CPT 96127 or Medicare HCPCS G0444 based on primary insurance.' },
        { stepNumber: 4, title: 'EHR Documentation & Safety Plan', description: 'Document score in chart, link Z13.31, and initiate referral/treatment if score >= 10.' }
      ]
    }
  },
  {
    id: 'ifobt',
    title: 'Immunochemical Fecal Occult Blood Test (iFOBT / FIT)',
    subtitle: 'Colorectal Cancer Fecal Immunochemical Screening Test',
    category: 'Colorectal Cancer Screening',
    overview: {
      whatItIs: 'An immunochemical fecal occult blood test (iFOBT / FIT) that specifically detects human globin/hemoglobin in stool samples.',
      whyDone: 'Non-invasive annual screening for colorectal cancer and adenomatous polyps in asymptomatic average-risk adults aged 45-75.',
      clinicalCauses: ['Routine Colorectal Cancer Preventive Screening', 'Evaluation of Unexplained Iron Deficiency Anemia', 'Detection of Lower Gastrointestinal Microbleeding']
    },
    cptBreakdown: {
      commercial: {
        code: '82274',
        modifier: '-QW',
        rules: 'Blood, fecal, occult; immunoassay, qualitative, 1-3 determinations. Append -QW for CLIA-waived test kits.'
      },
      medicare: {
        code: 'G0328',
        modifier: '-QW',
        rules: 'Medicare HCPCS G0328 (Colorectal cancer screening; fecal occult blood test, immunoassay, 1-3 determinations per year). Append -QW. Do NOT use 82274 for Medicare.'
      },
      notes: 'Medicare covers G0328 once every 12 months with 100% preventive coverage (zero copay).'
    },
    icd10Chart: [
      { code: 'Z12.11', description: 'Encounter for screening for malignant neoplasm of colon (Primary screening)', categoryType: 'Screening / Baseline' },
      { code: 'Z00.01', description: 'Encounter for general adult medical examination with abnormal findings', categoryType: 'Primary Diagnosis' },
      { code: 'K92.1', description: 'Melena (Dark/bloody stool)', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'D50.9', description: 'Iron deficiency anemia, unspecified', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Preventive Primary Code: Bill Z12.11 (Screening for colon cancer) as primary diagnosis.',
      '2. Payer Split: Commercial = CPT 82274-QW + Z12.11; Medicare = HCPCS G0328-QW + Z12.11.',
      '3. Diagnostic Bleeding: If performed for active symptoms (melena/anemia), bill diagnostic occult blood 82270 linked to K92.1 or D50.9.'
    ],
    visualWalkthrough: {
      patientPrep: 'Provide FIT collection kit with sample tube, probe, and collection paper. Instruct patient that no dietary or medication restrictions (red meat, vitamin C) are required for immunochemical FIT tests.',
      equipmentWorking: 'Monoclonal antibodies specifically target human hemoglobin protein. Unlike guaiac tests, FIT does not react with plant peroxidases or animal blood.',
      medicalIndications: 'Annual colon cancer screening for patients 45-75 years who decline colonoscopy or prefer non-invasive annual home testing.',
      videoTitle: 'Patient Guide: FIT Kit Collection & Laboratory Cassette Immunoassay',
      diagramSteps: [
        { stepNumber: 1, title: 'Sample Collection Instruction', description: 'Collect stool specimen on collection paper; insert grooved probe into stool in multiple spots.' },
        { stepNumber: 2, title: 'Buffer Elution Tube Return', description: 'Insert probe into buffer solution tube, twist tightly, and return to clinic within 48 hours.' },
        { stepNumber: 3, title: 'Developer Drop Application', description: 'Shake tube, remove cap, add 2-3 drops onto sample window of FIT test cassette.' },
        { stepNumber: 4, title: 'Result & Colonoscopy Referral', description: 'Read at 5 minutes. Positive test (2 lines) requires mandatory diagnostic colonoscopy referral.' }
      ]
    }
  },
  {
    id: 'alcohol',
    title: 'Alcohol Abuse Screening & Brief Intervention',
    subtitle: 'AUDIT-C Standardized Alcohol Risk Assessment',
    category: 'Behavioral Health & Counseling',
    overview: {
      whatItIs: 'Structured annual alcohol screening using validated tools (e.g. AUDIT-C or CRAFFT) followed by brief counseling intervention if high-risk drinking behavior is identified.',
      whyDone: 'Identifies unhealthy alcohol use, binge drinking, and alcohol dependence to prevent hepatic, cardiovascular, and metabolic complications.',
      clinicalCauses: ['Annual Preventive Health Visit Assessment', 'Elevated Liver Enzymes (AST/ALT / GGT)', 'Hypertension Refractory to Medication / Alcohol Dependency Evaluation']
    },
    cptBreakdown: {
      commercial: {
        code: 'G0442',
        modifier: '-59',
        rules: 'Annual alcohol misuse screening, 15 minutes. Commercial payers may also accept CPT 99408 (Alcohol/substance abuse structured screening 15-30 min).'
      },
      medicare: {
        code: 'G0442',
        modifier: '-59',
        rules: 'Medicare covers HCPCS G0442 (Annual alcohol screening, 15 min) once per year. If screen is positive, bill G0443 (Brief face-to-face behavioral counseling for alcohol, 15 min).'
      },
      notes: 'Fully covered preventive benefit under ACA when linked to Z13.89.'
    },
    icd10Chart: [
      { code: 'Z13.89', description: 'Encounter for screening for other specified disorders (Alcohol screening primary)', categoryType: 'Screening / Baseline' },
      { code: 'F10.10', description: 'Alcohol abuse, uncomplicated', categoryType: 'Primary Diagnosis' },
      { code: 'F10.20', description: 'Alcohol dependence, uncomplicated', categoryType: 'Primary Diagnosis' },
      { code: 'K70.9', description: 'Alcoholic liver disease, unspecified', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Preventive Primary: Link Z13.89 (Screening for specified disorders) for annual alcohol screening.',
      '2. Positive Abuse Screen: Link F10.10 (Alcohol abuse) if screen indicates hazardous drinking pattern requiring brief counseling.',
      '3. Dependence: Link F10.20 if physical tolerance or withdrawal symptoms are present.'
    ],
    visualWalkthrough: {
      patientPrep: 'Administer AUDIT-C 3-question tool during intake: 1) How often do you have a drink containing alcohol? 2) How many drinks on a typical day? 3) How often 6 or more drinks on one occasion?',
      equipmentWorking: 'AUDIT-C scores range 0-12. Score >=4 in men or >=3 in women indicates hazardous drinking or active alcohol use disorder.',
      medicalIndications: 'Identifies secret heavy alcohol consumption contributing to hypertension, elevated triglycerides, acid reflux, or liver function test spikes.',
      videoTitle: 'Clinical Communication: AUDIT-C Administration & Motivational Interviewing',
      diagramSteps: [
        { stepNumber: 1, title: 'AUDIT-C Intake Questionnaire', description: 'Patient completes 3 AUDIT-C items during check-in.' },
        { stepNumber: 2, title: 'Score Tally & Risk Stratification', description: 'Tally points (0-12); scores >= 3 (female) or >= 4 (male) trigger brief intervention.' },
        { stepNumber: 3, title: 'Brief Counseling (G0443)', description: 'Conduct 15-minute motivational interviewing session on safe alcohol limits.' },
        { stepNumber: 4, title: 'Billing Linkage', description: 'Bill G0442 (Screening) + Z13.89; add G0443 + F10.10 if intervention delivered.' }
      ]
    }
  },
  {
    id: 'urinalysis',
    title: 'Routine Dipstick & Automated Urinalysis (UA)',
    subtitle: 'Point-of-Care Urine Physical, Chemical & Microscopic Assessment',
    category: 'Point-of-Care Diagnostics',
    overview: {
      whatItIs: 'Point-of-care urine reagent dipstick test analyzing Leukocyte Esterase, Nitrites, Protein, Glucose, Ketones, Bilirubin, Blood, pH, and Specific Gravity.',
      whyDone: 'Detects Urinary Tract Infections (UTI), renal disease, diabetic ketoacidosis, microscopic hematuria, and preeclampsia during pregnancy.',
      clinicalCauses: ['Acute Dysuria, Urinary Frequency & Flank Pain', 'Screening for Diabetic Nephropathy & Microalbuminuria', 'Routine Annual Examination & Pre-operative Medical Clearance']
    },
    cptBreakdown: {
      commercial: {
        code: '81003',
        modifier: '-QW',
        rules: 'Automated urinalysis without microscopy (using automated dipstick reader). Append -QW for CLIA waived status. Use 81002 for manual visual color chart comparison.'
      },
      medicare: {
        code: '81003',
        modifier: '-QW',
        rules: 'Medicare requires -QW modifier on 81003. If microscopic examination is performed due to abnormal dipstick (blood/protein/leukocytes), bill 81001 or 81000.'
      },
      notes: 'CLIA waived fee: $4.50 - $9.00.'
    },
    icd10Chart: [
      { code: 'N39.0', description: 'Urinary tract infection, site not specified (UTI)', categoryType: 'Primary Diagnosis' },
      { code: 'R30.0', description: 'Dysuria (Painful urination)', categoryType: 'Primary Diagnosis' },
      { code: 'R31.29', description: 'Other microscopic hematuria', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R81', description: 'Glycosuria (Sugar in urine)', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'Z00.01', description: 'Encounter for general adult medical examination with abnormal findings', categoryType: 'Screening / Baseline' }
    ],
    hierarchyRules: [
      '1. Confirmed Infection: Link N39.0 (UTI) as primary code if patient presents with positive nitrites/leukocytes and dysuria.',
      '2. Symptom Code: Link R30.0 (Dysuria) or R31.29 (Hematuria) if test is ordered to investigate specific complaints.',
      '3. Routine Baseline: Link Z00.01 if performed as part of annual physical with incidental abnormal finding.'
    ],
    visualWalkthrough: {
      patientPrep: 'Instruct patient on clean-catch midstream urine technique: Clean periurethral area with wipe, pass initial stream into toilet, collect midstream sample in sterile cup without touching rim.',
      equipmentWorking: 'Reagent pads undergo enzyme and chemical color changes (e.g. diazonium salt reaction for leukocytes, Greiss test for nitrites). Automated reader reflects light off pads at set wavelengths.',
      medicalIndications: 'Dysuria, urinary urgency, cloudy urine, flank pain, or monitoring proteinuria in hypertensive/diabetic patients.',
      videoTitle: 'Midstream Clean-Catch Technique & Automated Dipstick Urinalysis Reader',
      diagramSteps: [
        { stepNumber: 1, title: 'Clean-Catch Midstream Collection', description: 'Clean urethral meatus with antiseptic wipe; discard first 10mL stream; collect midstream.' },
        { stepNumber: 2, title: 'Dipstick Immersion', description: 'Dip multi-reagent strip briefly into fresh urine, blotting excess on absorbent paper.' },
        { stepNumber: 3, title: 'Automated Reader Insertion', description: 'Place strip on reader tray; machine reads pads at exact timed intervals (60-120 seconds).' },
        { stepNumber: 4, title: 'EHR Export & Reflex Culture', description: 'Automated printout logged; if Nitrites/Leukocytes positive, order urine culture (87086).' }
      ]
    }
  },
  {
    id: 'sdoh',
    title: 'Social Determinants of Health (SDOH) Screening',
    subtitle: 'Standardized Assessment of Socioeconomic & Environmental Health Factors',
    category: 'Preventive Health & Quality Reporting',
    overview: {
      whatItIs: 'Standardized assessment evaluating non-medical factors influencing health outcomes: food insecurity, housing instability, transportation barriers, utility needs, and interpersonal safety.',
      whyDone: 'Identifies social risk factors that directly impair medication adherence, nutritional control, and clinical outcomes; required under CMS health equity programs.',
      clinicalCauses: ['Routine Annual Wellness Visit (AWV / CPE)', 'Frequent ER Visits / Uncontrolled Chronic Disease (Diabetes/HTN)', 'Community Resource Referral & Care Management Activation']
    },
    cptBreakdown: {
      commercial: {
        code: 'G0136',
        modifier: 'None',
        rules: 'Administration of a standardized, evidence-based Social Determinants of Health (SDOH) risk assessment tool, 5-15 minutes.'
      },
      medicare: {
        code: 'G0136',
        modifier: 'None',
        rules: 'Medicare fee schedule code G0136 pays ~$18.60. Must be performed on the same day as an E/M visit or AWV. Must document identified Z-codes (Z55-Z65) in chart.'
      },
      notes: 'Requires documented clinical follow-up or referral plan for positive social risk factors.'
    },
    icd10Chart: [
      { code: 'Z59.00', description: 'Homelessness, unspecified', categoryType: 'Primary Diagnosis' },
      { code: 'Z59.41', description: 'Food insecurity', categoryType: 'Primary Diagnosis' },
      { code: 'Z59.81', description: 'Housing instability, housed', categoryType: 'Primary Diagnosis' },
      { code: 'Z59.82', description: 'Transportation insecurity', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'Z55-Z65', description: 'Persons with potential health hazards related to socioeconomic and psychosocial circumstances', categoryType: 'Risk Factor / Underlying' }
    ],
    hierarchyRules: [
      '1. Specific Social Risk Z-Code: Always link the specific Z-code (e.g. Z59.41 Food insecurity or Z59.00 Homelessness) to G0136.',
      '2. Co-Billing with E/M: Append G0136 to primary E/M visit when social screening is completed.',
      '3. Secondary Impact: Link social risk Z-codes as secondary pointers to primary chronic conditions (e.g., E11.9 Diabetes impacted by food insecurity).'
    ],
    visualWalkthrough: {
      patientPrep: 'Administer Protocol for Responding to and Assessing Patients Assets, Risks, and Experiences (PRAPARE) or Accountable Health Communities tool in patient language during check-in.',
      equipmentWorking: 'Standardized 10-15 item questionnaire flags actionable social vulnerabilities across 5 core domains: Economic stability, Education, Neighborhood environment, Social context, and Healthcare access.',
      medicalIndications: 'Identifies why diabetic patients cannot afford insulin or hypertensive patients lack fresh produce access.',
      videoTitle: 'PRAPARE SDOH Tool Administration & Z-Code EHR Mapping',
      diagramSteps: [
        { stepNumber: 1, title: 'PRAPARE Tool Completion', description: 'Patient completes SDOH questionnaire covering housing, food, transportation, and utilities.' },
        { stepNumber: 2, title: 'Social Risk Identification', description: 'EHR flags positive barriers e.g. "Food Insecurity in last 30 days" -> Z59.41.' },
        { stepNumber: 3, title: 'Care Coordinator Activation', description: 'Generate automated referral to local food bank, social work, or community health worker.' },
        { stepNumber: 4, title: 'G0136 Billing Entry', description: 'Add G0136 code linked to Z59.41 on claim alongside primary E/M visit.' }
      ]
    }
  },
  {
    id: 'fallrisk',
    title: 'Fall Risk & Physical Therapy Assessment',
    subtitle: 'Comprehensive Gait, Balance & Pain Assessment in Older Adults',
    category: 'Geriatric & Rehabilitation Assessment',
    overview: {
      whatItIs: 'Standardized assessment evaluating gait stability, balance, muscle strength, fall history, and pain severity in aging or neurological patients.',
      whyDone: 'Prevents catastrophic osteoporotic fractures, identifies balance disorders, and justifies physical therapy rehabilitation orders.',
      clinicalCauses: ['History of Recurrent Falls or Unsteadiness', 'Post-CVA, Parkinsonism, or Peripheral Neuropathy Gait Disturbance', 'Severe Joint Osteoarthritis & Functional Decline']
    },
    cptBreakdown: {
      commercial: {
        code: '97161',
        modifier: 'None',
        rules: 'Physical therapy evaluation: low complexity, typically 20 minutes. Use 1125F (Pain Present) or 1126F (No Pain) for quality reporting.'
      },
      medicare: {
        code: '1125F / 1126F',
        modifier: 'None',
        rules: 'Medicare MIPS Quality Code requirement for patients >=60 years: Bill 1125F (Pain assessment documented as positive) or 1126F (Pain assessment documented as negative).'
      },
      notes: 'PT Eval (97161) pays ~$85 - $110. Quality CPT-II codes (1125F/1126F) are $0 fee reporting codes.'
    },
    icd10Chart: [
      { code: 'R27.8', description: 'Other lack of coordination (Ataxia / Unsteadiness)', categoryType: 'Primary Diagnosis' },
      { code: 'R26.89', description: 'Other abnormalities of gait and mobility', categoryType: 'Primary Diagnosis' },
      { code: 'Z91.81', description: 'History of falling', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'M25.561', description: 'Pain in right knee', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Primary Gait Disorder: Bill R26.89 (Abnormalities of gait) or R27.8 (Lack of coordination) as primary diagnosis for PT eval.',
      '2. Secondary History: Always attach Z91.81 (History of falling) to document prior fall events.',
      '3. Quality Reporting: For age 60+, attach 1125F or 1126F to fulfill MIPS quality requirements.'
    ],
    visualWalkthrough: {
      patientPrep: 'Clear 3-meter walking corridor. Patient sits in standard arm chair wearing normal footwear. Prepare stopwatch.',
      equipmentWorking: 'Timed Up and Go (TUG) test: Patient stands up, walks 3 meters, turns around, walks back, and sits down. Time > 12 seconds indicates high fall risk.',
      medicalIndications: 'Older adult with reported trip/fall or visible hesitation/sway during office ambulation.',
      videoTitle: 'Clinical Protocol: Timed Up and Go (TUG) Fall Risk & Gait Assessment',
      diagramSteps: [
        { stepNumber: 1, title: 'Chair Setup & Instructions', description: 'Instruct patient: "On go, stand up, walk to the 3-meter line, turn, walk back and sit."' },
        { stepNumber: 2, title: 'Timing Execution', description: 'Start stopwatch when patient moves; observe gait smoothness, arm swing, and turning stability.' },
        { stepNumber: 3, title: 'TUG Score Cutoff', description: 'Time <10s = Normal; 10-12s = Moderate; >12s = High Fall Risk requiring PT evaluation.' },
        { stepNumber: 4, title: 'Quality Code Entry', description: 'Attach 1125F (Pain Present) or 1126F (No Pain) and Z91.81 to patient charge slip.' }
      ]
    }
  },
  {
    id: 'covid',
    title: 'Rapid Antigen & PCR COVID-19 Testing',
    subtitle: 'SARS-CoV-2 Viral Antigen & Molecular RNA Detection',
    category: 'Point-of-Care Diagnostics',
    overview: {
      whatItIs: 'Rapid chromatographic immunoassay or real-time RT-PCR nucleic acid amplification test for direct qualitative detection of SARS-CoV-2 viral nucleocapsid protein or RNA.',
      whyDone: 'Diagnoses acute COVID-19 infection, guides therapeutic eligibility for antiviral treatment (e.g. Paxlovid / Ritonavir), and dictates isolation timelines.',
      clinicalCauses: ['Acute Fever, Cough, Anosmia, Fatigue, Dyspnea', 'Known Close Contact Exposure to Confirmed COVID-19', 'Pre-procedural / Pre-admission Viral Clearance']
    },
    cptBreakdown: {
      commercial: {
        code: '87426',
        modifier: '-QW',
        rules: 'Infectious agent antigen detection by immunoassay technique, SARS-CoV-2. Append -QW for CLIA waived point-of-care kits. Rapid PCR is 87635-QW.'
      },
      medicare: {
        code: '87426',
        modifier: '-QW',
        rules: 'Medicare requires -QW modifier on 87426 and 87635 for CLIA-waived clinics. Link U07.1 for positive cases or Z20.828 for exposure.'
      },
      notes: 'Fee schedule average: $32 - $48.'
    },
    icd10Chart: [
      { code: 'U07.1', description: 'COVID-19, virus identified (Confirmed positive test)', categoryType: 'Primary Diagnosis' },
      { code: 'Z20.828', description: 'Contact with and (suspected) exposure to other viral communicable diseases (Exposure)', categoryType: 'Primary Diagnosis' },
      { code: 'R05.1', description: 'Acute cough', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R50.9', description: 'Fever, unspecified', categoryType: 'Secondary / Secondary Symptom' },
      { code: 'R43.8', description: 'Other disturbances of smell and taste (Anosmia / Ageusia)', categoryType: 'Secondary / Secondary Symptom' }
    ],
    hierarchyRules: [
      '1. Positive Test Result: Link U07.1 (COVID-19 positive) as primary diagnosis.',
      '2. Negative Test / Asymptomatic Exposure: Link Z20.828 (COVID-19 exposure) as primary code.',
      '3. Symptom Pointers: Attach R05.1 (Cough), R50.9 (Fever), and R43.8 (Loss of smell/taste) as secondary pointers.'
    ],
    visualWalkthrough: {
      patientPrep: 'Don full PPE (N95/KN95 respirator, face shield, gloves, gown). Insert swab ~1 inch into first nostril, rotate 5 times against nasal wall for 15 seconds. Repeat in second nostril using same swab.',
      equipmentWorking: 'Extraction buffer ruptures viral envelope, releasing nucleocapsid antigens. Colloidal gold conjugated anti-SARS-CoV-2 antibodies bind antigen and form visible pink test band.',
      medicalIndications: 'Fever, loss of taste/smell, cough, or recent exposure to COVID-19 positive individual.',
      videoTitle: 'Clinical PPE Protocol & Dual-Nostril Anterior Nasal Swab COVID-19 Rapid Test',
      diagramSteps: [
        { stepNumber: 1, title: 'PPE Donning & Nasal Swab', description: 'Don N95 & shield; rotate swab 5 times against anterior nasal mucosa in both nostrils.' },
        { stepNumber: 2, title: 'Buffer Solution Extraction', description: 'Plunge swab into extraction vial, squeeze vial walls against swab head 10-15 times.' },
        { stepNumber: 3, title: 'Cassette Dispensing', description: 'Invert vial with dropper tip, dispense 3 drops into sample well S.' },
        { stepNumber: 4, title: 'Line Verification & Paxlovid Prescribing', description: 'Read at 15 minutes. Control (C) + Test (T) = Positive (U07.1); evaluate for Paxlovid.' }
      ]
    }
  }
];
