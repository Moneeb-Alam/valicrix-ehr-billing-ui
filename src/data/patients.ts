import { Patient } from '../types';

export const INITIAL_PATIENTS: Patient[] = [
  // -------------------------------------------------------------
  // PATIENT 0: Standard Adult Labs - John Doe
  // -------------------------------------------------------------
  {
    id: 'pat-000',
    mrn: 'MRN-10041',
    accountNo: 'ACT-5001',
    firstName: 'John',
    lastName: 'Doe',
    dob: '12/12/1981',
    age: 40,
    gender: 'M',
    phone: '(555) 234-5678',
    pharmacy: 'No pharmacy selected',
    consentStatus: 'Patient Consent',
    lastAppointmentDate: '04/25/22',
    nextAppointmentDate: '_ / _ / _',
    visitCategory: 'Blood Work',
    primaryInsurance: {
      name: 'AETNA BETTER HEALTH MEDICAID',
      policyNumber: 'ABH-9881203',
      groupNumber: 'MED-994',
      type: 'Commercial'
    },
    provider: 'ADAMS, MARCUS, MD',
    refProvider: 'REED, KAREN, MD',
    dosDate: '04/25/2022',
    timelineEvents: [
      {
        id: 'tl-1',
        year: '2022',
        dateStr: 'APR 25',
        category: 'LABS',
        title: 'APR 25 | LABS',
        type: 'chargeSlip',
        description: 'Routine Venipuncture (36415), CMP (80053), Fasting Lipid Panel (80061)',
        hasInfoDoc: true,
        codesSummary: '36415, 80053, 80061'
      },
      {
        id: 'tl-2',
        year: '2022',
        dateStr: 'APR 22',
        category: 'LABS',
        title: 'APR 22 | LABS',
        type: 'chargeSlip',
        description: 'Urinalysis Auto w/o Scope (81003) & Rapid Strep A (87880)',
        hasInfoDoc: true,
        codesSummary: '81003, 87880'
      },
      {
        id: 'tl-3',
        year: '2022',
        dateStr: 'APR 14',
        category: 'LABS',
        title: 'APR 14 | LABS',
        type: 'chargeSlip',
        description: 'Complete Blood Count w/ Auto Diff (85025)',
        hasInfoDoc: true,
        codesSummary: '85025'
      },
      {
        id: 'tl-4',
        year: '2022',
        dateStr: 'MAR 14',
        category: 'ARTERIAL CONSULT',
        title: 'MAR 14 | ARTERIAL CONSULT',
        type: 'clinical',
        description: 'Cardiovascular Consult & Arterial Waveform Analysis',
        badgeCount: 2
      },
      {
        id: 'tl-5',
        year: '2020',
        dateStr: 'OCT 18',
        category: 'ANNUAL EXAM',
        title: 'OCT 18 | ANNUAL EXAM',
        type: 'clinical',
        description: 'Comprehensive Adult Preventive Medicine Exam (99396)',
        hasInfoDoc: true
      }
    ],
    vitals: {
      date: '04/25/2022 10:30 AM',
      weightLbs: 154,
      heightInches: 65,
      bmi: 25.6,
      temperatureF: 98.4,
      heartRateBpm: 72,
      respRateBpm: 16,
      bpSystolic: 124,
      bpDiastolic: 82,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Atorvastatin 20mg Daily', 'Lisinopril 10mg Daily', 'Aspirin 81mg Daily'],
    clinicalTests: [
      { id: 't1-test', testName: 'Routine Blood Work (Venipuncture)', cptCode: '36415', status: 'Completed', performedDate: '04/25/2022' },
      { id: 't2-test', testName: 'Comprehensive Metabolic Panel (CMP)', cptCode: '80053', status: 'Completed', performedDate: '04/25/2022' },
      { id: 't3-test', testName: 'Fasting Lipid Panel', cptCode: '80061', status: 'Completed', performedDate: '04/25/2022' }
    ],
    labs: [
      { testName: 'Total Cholesterol', value: '210', unit: 'mg/dL', referenceRange: '< 200', status: 'Elevated', date: '04/25/2022' },
      { testName: 'HDL Cholesterol', value: '48', unit: 'mg/dL', referenceRange: '> 50', status: 'Low', date: '04/25/2022' },
      { testName: 'LDL Cholesterol', value: '138', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: '04/25/2022' },
      { testName: 'Triglycerides', value: '165', unit: 'mg/dL', referenceRange: '< 150', status: 'Elevated', date: '04/25/2022' },
      { testName: 'Glucose Fasting', value: '96', unit: 'mg/dL', referenceRange: '70-99', status: 'Normal', date: '04/25/2022' }
    ],
    soapNote: {
      subjective: '40-year-old male presents for scheduled cardiovascular and laboratory follow-up. Reports feeling well, adheres to medication regimen. Denies chest pain, palpitations, or shortness of breath.',
      objective: 'BP 124/82, HR 72, BMI 25.6. Lungs clear to auscultation bilaterally. Heart regular rate and rhythm, no murmurs. Venipuncture completed for CMP and Lipid Panel.',
      assessment: 'E78.2 Mixed hyperlipidemia\nI10 Essential (primary) hypertension\nZ01.89 Screening laboratory examination',
      plan: '1. Bill Routine Venipuncture (36415), CMP (80053), Fasting Lipid Panel (80061) linked to E78.2.\n2. Continue Atorvastatin 20mg daily.\n3. Return in 6 months for follow-up.',
      lastUpdated: '04/25/2022 10:45 AM'
    },
    careTeam: {
      name: 'ADAMS, MARCUS, MD',
      role: 'Physician - Internal Medicine',
      refProvider: 'REED, KAREN, MD',
      lastVisit: '04/25/2022'
    },
    chargeSlip: {
      templateName: 'Standard Adult Labs & Venipuncture',
      billedItems: [
        {
          id: 'cpt-36415-initial',
          cptCode: '36415',
          description: 'ROUTINE VENIPUNCTURE (BLOOD DRAW)',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 25.00,
          linkedIcd10s: ['E78.2']
        },
        {
          id: 'cpt-80061-initial',
          cptCode: '80061',
          description: 'LIPID PANEL (CHOLESTEROL, TRIG, HDL, LDL)',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 55.00,
          linkedIcd10s: ['E78.2']
        },
        {
          id: 'cpt-80053-initial',
          cptCode: '80053',
          description: 'COMPREHENSIVE METABOLIC PANEL (CMP)',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 65.00,
          linkedIcd10s: ['E78.2']
        }
      ],
      chargeSlipNote: '04/25/2022 Labs & Venipuncture completed in-office. Linked to primary diagnosis E78.2.'
    }
  },
  // -------------------------------------------------------------
  // PATIENT 1: CPE (Commercial 40-64 yrs) - Sarah Smith
  // -------------------------------------------------------------
  {
    id: 'pat-001',
    mrn: 'MRN-884210',
    accountNo: 'ACT-94821',
    firstName: 'Sarah',
    lastName: 'Smith',
    dob: '05/14/1972',
    age: 54,
    gender: 'M',
    visitCategory: 'CPE',
    primaryInsurance: {
      name: 'HEALTHFIRST',
      policyNumber: 'HF-9482103',
      groupNumber: 'GRP-3392',
      type: 'Commercial'
    },
    provider: 'COLLINS, PATRICIA, MD',
    refProvider: 'EVANS, BRIAN, MD',
    appointmentTime: '10:27 AM',
    dosDate: '07/23/2026',
    vitals: {
      date: '07/23/26 10:27 AM',
      weightLbs: 218,
      heightInches: 69,
      bmi: 32.2,
      temperatureF: 97.9,
      heartRateBpm: 62,
      respRateBpm: 14,
      bpSystolic: 150,
      bpDiastolic: 90,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Metformin 1000mg BID', 'Lisinopril 20mg Daily', 'Atorvastatin 20mg Daily'],
    clinicalTests: [
      { id: 't1', testName: 'Routine Blood Work (Venipuncture)', cptCode: '36415', status: 'Completed', performedDate: '07/23/2026' },
      { id: 't2', testName: 'Rapid POC HbA1c Test', cptCode: '83036', status: 'Completed', performedDate: '07/23/2026' }
    ],
    labs: [
      { testName: 'HbA1c Hemoglobin A1c', value: '8.4%', unit: '%', referenceRange: '< 5.7%', status: 'Elevated', date: '07/23/2026' },
      { testName: 'LDL Cholesterol', value: '142', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: '07/23/2026' }
    ],
    soapNote: {
      subjective: '54-year-old female presents for routine follow-up. Complains of mild fatigue. Adherent to Metformin and Lisinopril.',
      objective: 'BP 150/90. BMI 32.2. Lungs clear. Heart RRR. POC HbA1c 8.4%. Venipuncture performed.',
      assessment: 'I10 Essential hypertension\nE78.2 Mixed hyperlipidemia\nE66.9 Obesity, unspecified\nF41.1 Generalized anxiety disorder',
      plan: '1. Office Visit (CPT 99213).\n2. Venipuncture (36415).\n3. Quality reporting codes documented.',
      lastUpdated: '07/23/2026 10:45 AM'
    },
    careTeam: {
      name: 'COLLINS, PATRICIA, MD',
      role: 'PHYSICIAN ASSISTANT - Internal',
      refProvider: 'EVANS, BRIAN, MD',
      lastVisit: '07/23/2026'
    },
    chargeSlip: {
      templateName: 'INTERNAL',
      chargeSlipNote: 'Routine follow-up completed. Venipuncture performed.',
      billedItems: [
        {
          id: 'cpt-99213-p1',
          cptCode: '99213',
          description: 'OFFICE/OUTPATIENT VISIT EST',
          modifier: '25',
          pos: '11',
          units: 1,
          fee: 145.00,
          linkedIcd10s: ['I10', 'E78.2', 'E66.9', 'F41.1', 'I25.10', 'J30.2', 'F17.200', 'R05.3', 'R22.41', 'Z68.32']
        },
        {
          id: 'cpt-36415-p1',
          cptCode: '36415',
          description: 'ROUTINE VENIPUNCTURE',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 25.00,
          linkedIcd10s: ['E78.2']
        },
        {
          id: 'cpt-2010f-p1',
          cptCode: '2010F',
          description: 'VITAL SIGNS DOCUMENTED AND REVI...',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['I10', 'Z68.32']
        },
        {
          id: 'cpt-3008f-p1',
          cptCode: '3008F',
          description: 'BODY MASS INDEX DOCD',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['Z68.32']
        },
        {
          id: 'cpt-2000f-p1',
          cptCode: '2000F',
          description: 'BLOOD PRESSURE MEASURED',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['I10']
        },
        {
          id: 'cpt-3077f-p1',
          cptCode: '3077F',
          description: 'SYST BP >/= 140 MM HG',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['I10']
        },
        {
          id: 'cpt-3080f-p1',
          cptCode: '3080F',
          description: 'DIAST BP >/= 90 MM HG',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['I10']
        },
        {
          id: 'cpt-3011f-p1',
          cptCode: '3011F',
          description: 'LIPID PANEL RESULTS DOCUMENTED...',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['E78.2']
        },
        {
          id: 'cpt-3050f-p1',
          cptCode: '3050F',
          description: 'LDL-C >/= 130 MG/DL',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0.00,
          linkedIcd10s: ['E78.2']
        }
      ]
    }
  },

  // -------------------------------------------------------------
  // PATIENT 2: CPE (Commercial 18-39 yrs) - David Miller
  // -------------------------------------------------------------
  {
    id: 'pat-002',
    mrn: 'MRN-10043',
    accountNo: 'ACT-5003',
    firstName: 'David',
    lastName: 'Miller',
    dob: '11/04/1998',
    age: 28,
    gender: 'M',
    visitCategory: 'CPE',
    primaryInsurance: {
      name: 'AETNA HEALTH',
      policyNumber: 'AET-1029381',
      groupNumber: 'GRP-AE88',
      type: 'Commercial'
    },
    provider: 'DAVIS, ARTHUR, MD',
    refProvider: 'Self-Referred',
    vitals: {
      date: '08/04/26 09:45 AM',
      weightLbs: 172,
      heightInches: 71,
      bmi: 24.0,
      temperatureF: 98.4,
      heartRateBpm: 68,
      respRateBpm: 12,
      bpSystolic: 118,
      bpDiastolic: 76,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Multivitamin Daily'],
    clinicalTests: [
      { id: 't3', testName: 'Routine Venipuncture', cptCode: '36415', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't4', testName: 'Point of Care Urinalysis', cptCode: '81003', status: 'Sent Out', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'Fasting Lipid Panel', value: '175', unit: 'mg/dL', referenceRange: '< 200', status: 'Normal', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '28-year-old established male presents for Annual Comprehensive Preventive Exam (CPE 18-39 yrs). Denies acute complaints.',
      objective: 'BP 118/76, BMI 24.0. HEENT normal. Heart RRR, Lungs clear. Urinalysis sent out to reference lab.',
      assessment: 'Z00.00 Encounter for general adult examination without abnormal findings',
      plan: '1. Bill CPE Est Visit 18-39 yrs (99395).\n2. Routine venipuncture (36415) performed. Urinalysis sent to lab (Unbilled).\n3. Re-evaluate in 1 year.',
      lastUpdated: '08/04/2026 09:55 AM'
    },
    careTeam: {
      name: 'DAVIS, ARTHUR, MD',
      role: 'MD - Internal Medicine',
      refProvider: 'Self-Referred',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'CPE PREVENTIVE',
      chargeSlipNote: 'Established CPE visit 18-39 yrs.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 3: CPE (Medicare / Commercial 65+ yrs) - James Carter
  // -------------------------------------------------------------
  {
    id: 'pat-003',
    mrn: 'MRN-10044',
    accountNo: 'ACT-5004',
    firstName: 'James',
    lastName: 'Carter',
    dob: '02/12/1957',
    age: 69,
    gender: 'F',
    visitCategory: 'CPE',
    primaryInsurance: {
      name: 'MEDICARE PART B',
      policyNumber: '1M77-KP9-002',
      type: 'Medicare'
    },
    provider: 'HENDERSON, SARAH, MD',
    refProvider: 'PATEL, RAJESH, MD',
    vitals: {
      date: '08/04/26 10:15 AM',
      weightLbs: 154,
      heightInches: 64,
      bmi: 26.4,
      temperatureF: 98.1,
      heartRateBpm: 72,
      respRateBpm: 16,
      bpSystolic: 128,
      bpDiastolic: 82,
      hasPain: true,
      painLevel: 3
    },
    medicationsList: ['Amlodipine 5mg Daily', 'Calcium + Vitamin D 500mg'],
    clinicalTests: [
      { id: 't5', testName: '12-Lead EKG', cptCode: '93000', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'Bone Mineral Density Dexa', value: 'T-score -1.2', unit: 'Score', referenceRange: '> -1.0', status: 'Low', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '69-year-old female presents for Comprehensive Preventive Exam (CPE 65+ yrs 99397). Reports mild right knee osteoarthritis discomfort (pain 3/10).',
      objective: 'BP 128/82, BMI 26.4. Heart RRR. EKG (93000) normal sinus rhythm. Medication review (1160F) and pain assessment (1125F) completed.',
      assessment: 'Z00.00 Encounter for general adult medical examination\nM17.11 Unilateral primary osteoarthritis, right knee\nI10 Essential hypertension',
      plan: '1. CPE Visit 65+ Established (99397).\n2. Perform 12-lead EKG (93000).\n3. Report Quality CPTs 1160F (Med Review) and 1125F (Pain Present).',
      lastUpdated: '08/04/2026 10:25 AM'
    },
    careTeam: {
      name: 'HENDERSON, SARAH, MD',
      role: 'MD - Geriatrics',
      refProvider: 'PATEL, RAJESH, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'CPE PREVENTIVE',
      chargeSlipNote: 'Preventive exam 65+ with EKG and pain assessment.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 4: AWV (Medicare Initial) - Emily Taylor
  // -------------------------------------------------------------
  {
    id: 'pat-004',
    mrn: 'MRN-772109',
    accountNo: 'ACT-44210',
    firstName: 'Emily',
    lastName: 'Anderson',
    dob: '09/18/1954',
    age: 72,
    gender: 'F',
    visitCategory: 'AWV',
    primaryInsurance: {
      name: 'MEDICARE PART B',
      policyNumber: '1EG9-883-991',
      type: 'Medicare'
    },
    provider: 'DAVIS, ARTHUR, MD',
    refProvider: 'EVANS, BRIAN, MD',
    vitals: {
      date: '08/04/26 10:45 AM',
      weightLbs: 182,
      heightInches: 70,
      bmi: 26.1,
      temperatureF: 98.2,
      heartRateBpm: 70,
      respRateBpm: 14,
      bpSystolic: 132,
      bpDiastolic: 84,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Atorvastatin 20mg Daily', 'Aspirin 81mg Daily'],
    clinicalTests: [
      { id: 't6', testName: 'Depression Screening (PHQ-9)', cptCode: 'G0444', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't7', testName: 'Spirometry Breathing Test', cptCode: '94010', status: 'Pending', performedDate: '08/04/2026' }
    ],
    labs: [],
    soapNote: {
      subjective: '72-year-old Medicare patient presents for Initial Annual Wellness Visit (AWV G0438). Health Risk Assessment completed.',
      objective: 'BP 132/84, BMI 26.1. Depression screen (G0444) score 2 (Negative). Spirometry test is pending due to patient coughing.',
      assessment: 'G0438 Encounter for Medicare Annual Wellness Visit First Initial\nE78.2 Mixed hyperlipidemia\nZ13.6 Screening for cardiovascular disorders',
      plan: '1. Bill Initial AWV G0438 + Depression Screen G0444.\n2. Include Medication Review 1160F and Pain Assessment 1126F (No pain).\n3. Spirometry status is Pending - DO NOT bill 94010 per company rule.',
      lastUpdated: '08/04/2026 10:55 AM'
    },
    careTeam: {
      name: 'DAVIS, ARTHUR, MD',
      role: 'MD - Internal Medicine',
      refProvider: 'EVANS, BRIAN, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'AWV MEDICARE',
      chargeSlipNote: 'Initial Medicare AWV G0438 with depression screening.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 5: AWV (Medicare Subsequent) - Michael Johnson
  // -------------------------------------------------------------
  {
    id: 'pat-005',
    mrn: 'MRN-330192',
    accountNo: 'ACT-77182',
    firstName: 'Michael',
    lastName: 'Johnson',
    dob: '01/30/1955',
    age: 71,
    gender: 'F',
    visitCategory: 'AWV',
    primaryInsurance: {
      name: 'MEDICARE ADVANTAGE HUMANA',
      policyNumber: 'MA-1029384',
      groupNumber: 'GRP-MED1',
      type: 'Medicare'
    },
    provider: 'DAVIS, ARTHUR, MD',
    refProvider: 'COLLINS, PATRICIA, MD',
    vitals: {
      date: '08/04/26 11:15 AM',
      weightLbs: 158,
      heightInches: 63,
      bmi: 28.0,
      temperatureF: 98.0,
      heartRateBpm: 66,
      respRateBpm: 14,
      bpSystolic: 142,
      bpDiastolic: 88,
      hasPain: true,
      painLevel: 4
    },
    medicationsList: ['Amlodipine 5mg Daily', 'Metformin 500mg BID', 'Omeprazole 20mg Daily'],
    clinicalTests: [
      { id: 't8', testName: 'Annual Depression Screen', cptCode: 'G0444', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't9', testName: 'SDOH Risk Assessment', cptCode: 'G0136', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'HbA1c', value: '7.2%', unit: '%', referenceRange: '< 5.7%', status: 'Elevated', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '71-year-old male presents for Medicare Subsequent Annual Wellness Visit (AWV G0439). Complains of mild lower back tightness (pain 4/10).',
      objective: 'BP 142/88, BMI 28.0. Depression screen G0444 negative. SDOH G0136 reviewed. Medication review completed.',
      assessment: 'G0439 Subsequent Medicare Annual Wellness Visit\nI10 Essential hypertension\nE11.9 Type 2 diabetes mellitus\nM54.50 Low back pain, unspecified',
      plan: '1. Bill G0439 (Subsequent AWV), G0444 (Depression), G0136 (SDOH).\n2. Report quality codes 1160F (Med Review) and 1125F (Pain Present).\n3. Replace unspecified M54.50 with specific M54.51 (Vertebrogenic LBP).',
      lastUpdated: '08/04/2026 11:25 AM'
    },
    careTeam: {
      name: 'DAVIS, ARTHUR, MD',
      role: 'MD - Geriatrics',
      refProvider: 'COLLINS, PATRICIA, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'AWV MEDICARE',
      chargeSlipNote: 'Subsequent Medicare AWV G0439 with SDOH assessment.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 6: AWV (Medicare IPPE Welcome) - Jessica Brown
  // -------------------------------------------------------------
  {
    id: 'pat-006',
    mrn: 'MRN-991028',
    accountNo: 'ACT-66391',
    firstName: 'Jessica',
    lastName: 'Brown',
    dob: '03/22/1960',
    age: 66,
    gender: 'M',
    visitCategory: 'AWV',
    primaryInsurance: {
      name: 'MEDICARE TRADITIONAL',
      policyNumber: '1M99-HG2-104',
      type: 'Medicare'
    },
    provider: 'HENDERSON, SARAH, MD',
    refProvider: 'Self-Referred',
    vitals: {
      date: '08/04/26 11:45 AM',
      weightLbs: 195,
      heightInches: 68,
      bmi: 29.6,
      temperatureF: 98.3,
      heartRateBpm: 74,
      respRateBpm: 15,
      bpSystolic: 138,
      bpDiastolic: 86,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Lisinopril 10mg Daily', 'Simvastatin 20mg Daily'],
    clinicalTests: [
      { id: 't10', testName: '12-Lead Screening EKG', cptCode: '93000', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't11', testName: 'Alcohol Screening', cptCode: 'G0442', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [],
    soapNote: {
      subjective: '66-year-old female recently enrolled in Medicare Part B presents for IPPE Welcome to Medicare Exam (G0402).',
      objective: 'BP 138/86, BMI 29.6. EKG (93000) shows normal sinus rhythm. Alcohol screen (G0442) completed.',
      assessment: 'G0402 Initial preventive physical examination IPPE Welcome to Medicare\nI10 Essential hypertension\nE78.00 Pure hypercholesterolemia',
      plan: '1. Bill IPPE Welcome to Medicare G0402 + EKG 93000 + G0442.\n2. Include Medication Review 1160F and Pain Assessment 1126F (No Pain).',
      lastUpdated: '08/04/2026 11:55 AM'
    },
    careTeam: {
      name: 'HENDERSON, SARAH, MD',
      role: 'MD - Primary Care',
      refProvider: 'Self-Referred',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'AWV MEDICARE',
      chargeSlipNote: 'IPPE Welcome to Medicare G0402 visit.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 7: Blood Works - Robert Wilson
  // -------------------------------------------------------------
  {
    id: 'pat-007',
    mrn: 'MRN-10048',
    accountNo: 'ACT-5008',
    firstName: 'Robert',
    lastName: 'Wilson',
    dob: '11/22/1981',
    age: 45,
    gender: 'M',
    visitCategory: 'Blood Work',
    primaryInsurance: {
      name: 'BLUE CROSS BLUE SHIELD',
      policyNumber: 'BC-3940182',
      groupNumber: 'GRP-9901',
      type: 'Commercial'
    },
    provider: 'DAVIS, ARTHUR, MD',
    refProvider: 'PATEL, RAJESH, MD',
    vitals: {
      date: '08/04/26 01:15 PM',
      weightLbs: 185,
      heightInches: 70,
      bmi: 26.5,
      temperatureF: 98.6,
      heartRateBpm: 78,
      respRateBpm: 16,
      bpSystolic: 134,
      bpDiastolic: 84,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Atorvastatin 20mg Daily'],
    clinicalTests: [
      { id: 't12', testName: 'Routine Venipuncture (Blood Draw)', cptCode: '36415', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't13', testName: 'Comprehensive Metabolic Panel (CMP)', cptCode: '80053', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't14', testName: 'Fasting Lipid Panel', cptCode: '80061', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'LDL Cholesterol', value: '168', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: '08/04/2026' },
      { testName: 'Serum Glucose', value: '104', unit: 'mg/dL', referenceRange: '70-99', status: 'Elevated', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '45-year-old male presents for routine lab draw and annual lipid profile check.',
      objective: 'BP 134/84, BMI 26.5. Venipuncture 36415, CMP 80053, and Lipid Panel 80061 performed in office.',
      assessment: 'E78.2 Mixed hyperlipidemia\nZ13.6 Screening for cardiovascular disorders',
      plan: '1. Bill Venipuncture 36415, CMP 80053, Lipid Panel 80061 linked to E78.2.\n2. Increase Atorvastatin if LDL remains >160 mg/dL.',
      lastUpdated: '08/04/2026 01:25 PM'
    },
    careTeam: {
      name: 'DAVIS, ARTHUR, MD',
      role: 'MD - Cardiology / Internal Med',
      refProvider: 'PATEL, RAJESH, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'LABS / BLOOD WORK',
      chargeSlipNote: 'In-office blood work: Venipuncture, CMP, Lipid Panel.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 8: Blood Works - Amanda Martinez
  // -------------------------------------------------------------
  {
    id: 'pat-008',
    mrn: 'MRN-881023',
    accountNo: 'ACT-22019',
    firstName: 'Amanda',
    lastName: 'Martinez',
    dob: '06/15/1963',
    age: 63,
    gender: 'F',
    visitCategory: 'Blood Work',
    primaryInsurance: {
      name: 'UNITED HEALTHCARE',
      policyNumber: 'UHC-8819203',
      groupNumber: 'GRP-UHC9',
      type: 'Commercial'
    },
    provider: 'COLLINS, PATRICIA, MD',
    refProvider: 'Self-Referred',
    vitals: {
      date: '08/04/26 01:45 PM',
      weightLbs: 162,
      heightInches: 65,
      bmi: 27.0,
      temperatureF: 98.1,
      heartRateBpm: 72,
      respRateBpm: 14,
      bpSystolic: 128,
      bpDiastolic: 80,
      hasPain: true,
      painLevel: 2
    },
    medicationsList: ['Metformin 500mg BID', 'Levothyroxine 50mcg Daily'],
    clinicalTests: [
      { id: 't15', testName: 'Routine Venipuncture', cptCode: '36415', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't16', testName: 'Complete Blood Count (CBC)', cptCode: '85025', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't17', testName: 'Rapid POC HbA1c', cptCode: '83036', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't18', testName: 'Thyroid TSH Test', cptCode: '84443', status: 'Declined', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'HbA1c', value: '7.8%', unit: '%', referenceRange: '< 5.7%', status: 'Elevated', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '63-year-old female presents for quarterly diabetic blood work. Patient declined TSH test today.',
      objective: 'BP 128/80, BMI 27.0. Venipuncture 36415, CBC 85025, and POC HbA1c 83036 completed. TSH declined by patient.',
      assessment: 'E11.9 Type 2 diabetes mellitus without complications\nE03.9 Hypothyroidism, unspecified',
      plan: '1. Bill 36415, 85025, 83036 (with QW modifier for CLIA).\n2. TSH status is DECLINED - DO NOT bill CPT 84443 per company policy.\n3. Report 1160F (Med Review) and 1125F (Pain Present).',
      lastUpdated: '08/04/2026 01:55 PM'
    },
    careTeam: {
      name: 'COLLINS, PATRICIA, MD',
      role: 'PA - Primary Care',
      refProvider: 'Self-Referred',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'LABS / BLOOD WORK',
      chargeSlipNote: 'Diabetic blood work. TSH test declined by patient.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 9: Injections - William Anderson
  // -------------------------------------------------------------
  {
    id: 'pat-009',
    mrn: 'MRN-554102',
    accountNo: 'ACT-99201',
    firstName: 'William',
    lastName: 'Taylor',
    dob: '04/10/1992',
    age: 34,
    gender: 'F',
    visitCategory: 'Injection',
    primaryInsurance: {
      name: 'CIGNA HEALTHCARE',
      policyNumber: 'CG-5541029',
      groupNumber: 'GRP-CG1',
      type: 'Commercial'
    },
    provider: 'HENDERSON, SARAH, MD',
    refProvider: 'EVANS, BRIAN, MD',
    vitals: {
      date: '08/04/26 02:15 PM',
      weightLbs: 138,
      heightInches: 66,
      bmi: 22.3,
      temperatureF: 98.8,
      heartRateBpm: 82,
      respRateBpm: 18,
      bpSystolic: 116,
      bpDiastolic: 74,
      hasPain: true,
      painLevel: 6
    },
    medicationsList: ['Claritin 10mg Daily'],
    clinicalTests: [
      { id: 't19', testName: 'Therapeutic IM Injection Admin', cptCode: '96372', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [],
    soapNote: {
      subjective: '34-year-old male presents with severe allergic rhinitis flare and sinus pressure. Requesting steroid injection for rapid relief.',
      objective: 'BP 116/74, Temp 98.8 F. Nasal mucosa edematous. Therapeutic IM Injection of Dexamethasone 4mg (J1100 x 4 units) administered in right gluteal region.',
      assessment: 'J30.2 Seasonal allergic rhinitis',
      plan: '1. Administer IM Dexamethasone injection (CPT 96372 + J1100 4 units).\n2. Link J30.2 to both CPT 96372 and J1100.',
      lastUpdated: '08/04/2026 02:25 PM'
    },
    careTeam: {
      name: 'HENDERSON, SARAH, MD',
      role: 'MD - Allergy / Internal Med',
      refProvider: 'EVANS, BRIAN, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'INJECTION THERAPY',
      chargeSlipNote: 'Therapeutic IM Dexamethasone injection administered.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 10: Injections - Jennifer Thomas
  // -------------------------------------------------------------
  {
    id: 'pat-010',
    mrn: 'MRN-10051',
    accountNo: 'ACT-5011',
    firstName: 'Jennifer',
    lastName: 'Thomas',
    dob: '08/29/1965',
    age: 61,
    gender: 'M',
    visitCategory: 'Injection',
    primaryInsurance: {
      name: 'EMPIRE BLUE CROSS',
      policyNumber: 'EBC-663012',
      groupNumber: 'GRP-EBC2',
      type: 'Commercial'
    },
    provider: 'DAVIS, ARTHUR, MD',
    refProvider: 'Self-Referred',
    vitals: {
      date: '08/04/26 02:45 PM',
      weightLbs: 210,
      heightInches: 72,
      bmi: 28.5,
      temperatureF: 100.2,
      heartRateBpm: 86,
      respRateBpm: 16,
      bpSystolic: 130,
      bpDiastolic: 82,
      hasPain: true,
      painLevel: 5
    },
    medicationsList: ['Lisinopril 20mg Daily', 'Ibupofen 600mg PRN'],
    clinicalTests: [
      { id: 't20', testName: 'Therapeutic IM Injection Admin', cptCode: '96372', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't21', testName: 'Rapid Strep A Assay', cptCode: '87880', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'Rapid Strep Test', value: 'Positive', unit: 'Qualitative', referenceRange: 'Negative', status: 'Critical', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '61-year-old female with acute severe pharyngitis and fever (100.2 F). Rapid Strep A positive in office.',
      objective: 'BP 130/82, Temp 100.2 F. Tonsils enlarged with exudates. IM Rocephin 250mg (J0696) administered.',
      assessment: 'J02.9 Acute pharyngitis, unspecified\nR50.9 Fever, unspecified',
      plan: '1. Rapid Strep 87880 (CLIA QW modifier).\n2. IM Injection Admin 96372 + J0696 (Rocephin 250mg).\n3. Report 1160F (Med Review) and 1125F (Pain Present) since age >= 60.',
      lastUpdated: '08/04/2026 02:55 PM'
    },
    careTeam: {
      name: 'DAVIS, ARTHUR, MD',
      role: 'MD - Urgent Care',
      refProvider: 'Self-Referred',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'INJECTION THERAPY',
      chargeSlipNote: 'In-office Strep test and Rocephin IM injection.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 11: Physical Therapy - Christopher Jackson
  // -------------------------------------------------------------
  {
    id: 'pat-011',
    mrn: 'MRN-229018',
    accountNo: 'ACT-77301',
    firstName: 'Christopher',
    lastName: 'Jackson',
    dob: '12/11/1997',
    age: 29,
    gender: 'M',
    visitCategory: 'Physical Therapy',
    primaryInsurance: {
      name: 'HORIZON BCBS',
      policyNumber: 'HZ-229018',
      groupNumber: 'GRP-HZ1',
      type: 'Commercial'
    },
    provider: 'MILLER, KEVIN, DPT',
    refProvider: 'EVANS, BRIAN, MD',
    vitals: {
      date: '08/04/26 03:15 PM',
      weightLbs: 180,
      heightInches: 71,
      bmi: 25.1,
      temperatureF: 98.4,
      heartRateBpm: 66,
      respRateBpm: 12,
      bpSystolic: 122,
      bpDiastolic: 78,
      hasPain: true,
      painLevel: 6
    },
    medicationsList: ['Naproxen 500mg BID'],
    clinicalTests: [],
    labs: [],
    soapNote: {
      subjective: '29-year-old male presents for Physical Therapy initial evaluation following acute lumbo-sacral strain sustained during weightlifting.',
      objective: 'BP 122/78, BMI 25.1. Lumbar ROM restricted in flexion and extension. Local paraspinal spasm present.',
      assessment: 'M54.51 Vertebrogenic low back pain\nM54.50 Sprain of ligaments of lumbar spine',
      plan: '1. PT Evaluation Low Complexity (97161).\n2. Therapeutic Exercises (97110 x 2 units).\n3. Manual Therapy (97140 x 1 unit) to lumbar region.',
      lastUpdated: '08/04/2026 03:25 PM'
    },
    careTeam: {
      name: 'MILLER, KEVIN, DPT',
      role: 'DPT - Physical Therapy',
      refProvider: 'EVANS, BRIAN, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'PHYSICAL THERAPY',
      chargeSlipNote: 'Initial PT evaluation and therapeutic exercise session.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 12: Physical Therapy - Elizabeth Harris
  // -------------------------------------------------------------
  {
    id: 'pat-012',
    mrn: 'MRN-441029',
    accountNo: 'ACT-11920',
    firstName: 'Elizabeth',
    lastName: 'Harris',
    dob: '07/03/1968',
    age: 58,
    gender: 'F',
    visitCategory: 'Physical Therapy',
    primaryInsurance: {
      name: 'AETNA CHOICE POS',
      policyNumber: 'AET-441029',
      groupNumber: 'GRP-AE12',
      type: 'Commercial'
    },
    provider: 'MILLER, KEVIN, DPT',
    refProvider: 'PATEL, RAJESH, MD',
    vitals: {
      date: '08/04/26 03:45 PM',
      weightLbs: 168,
      heightInches: 64,
      bmi: 28.8,
      temperatureF: 98.2,
      heartRateBpm: 72,
      respRateBpm: 14,
      bpSystolic: 126,
      bpDiastolic: 82,
      hasPain: true,
      painLevel: 5
    },
    medicationsList: ['Celebrex 200mg Daily'],
    clinicalTests: [],
    labs: [],
    soapNote: {
      subjective: '58-year-old female presents for PT follow-up session for right knee osteoarthritis rehabilitation post arthroscopy.',
      objective: 'BP 126/82. Right knee flexion improved to 110 degrees. Antalgic gait pattern persisted.',
      assessment: 'M17.11 Unilateral primary osteoarthritis, right knee',
      plan: '1. Therapeutic Exercises (97110 x 2 units).\n2. Gait Training Therapy (97116 x 1 unit).\n3. Neuromuscular Re-education (97112 x 1 unit).',
      lastUpdated: '08/04/2026 03:55 PM'
    },
    careTeam: {
      name: 'MILLER, KEVIN, DPT',
      role: 'DPT - Physical Therapy',
      refProvider: 'PATEL, RAJESH, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'PHYSICAL THERAPY',
      chargeSlipNote: 'PT session: Ther Ex, Gait Training, Neuromuscular re-ed.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 13: Follow Up - Daniel Clark
  // -------------------------------------------------------------
  {
    id: 'pat-013',
    mrn: 'MRN-10054',
    accountNo: 'ACT-5014',
    firstName: 'Daniel',
    lastName: 'Clark',
    dob: '08/17/1987',
    age: 38,
    gender: 'M',
    visitCategory: 'Follow Up',
    primaryInsurance: {
      name: 'CIGNA HEALTH',
      policyNumber: 'CG-4910283',
      groupNumber: 'CG-GRP4',
      type: 'Commercial'
    },
    provider: 'HENDERSON, SARAH, MD',
    refProvider: 'EVANS, BRIAN, MD',
    vitals: {
      date: '08/04/26 04:15 PM',
      weightLbs: 202,
      heightInches: 71,
      bmi: 28.2,
      temperatureF: 98.2,
      heartRateBpm: 72,
      respRateBpm: 15,
      bpSystolic: 126,
      bpDiastolic: 80,
      hasPain: false,
      painLevel: 0
    },
    medicationsList: ['Flonase 2 sprays daily', 'Albuterol HFA PRN'],
    clinicalTests: [
      { id: 't22', testName: 'In-office Spirometry Test', cptCode: '94010', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't23', testName: 'Urinalysis Automated', cptCode: '81003', status: 'RTO', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'Spirometry FEV1/FVC', value: '78%', unit: '%', referenceRange: '> 75%', status: 'Normal', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '38-year-old male with seasonal allergic rhinitis presents for follow-up and pulmonary function check.',
      objective: 'BP 126/80, BMI 28.2. Spirometry 94010 completed showing normal FEV1/FVC ratio. Urinalysis marked Return to Office (RTO).',
      assessment: 'J30.2 Other seasonal allergic rhinitis',
      plan: '1. Established E/M visit 99213.\n2. Spirometry 94010 (requires modifier 59 or E/M 25).\n3. Urinalysis status is RTO - DO NOT bill 81003 on charge slip per policy.',
      lastUpdated: '08/04/2026 04:25 PM'
    },
    careTeam: {
      name: 'HENDERSON, SARAH, MD',
      role: 'MD - Pulmonology',
      refProvider: 'EVANS, BRIAN, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'PULMONOLOGY FOLLOW UP',
      chargeSlipNote: 'Pulmonology follow up with spirometry.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 14: Follow Up - Ashley Lewis
  // -------------------------------------------------------------
  {
    id: 'pat-014',
    mrn: 'MRN-552109',
    accountNo: 'ACT-88412',
    firstName: 'Ashley',
    lastName: 'Lewis',
    dob: '03/09/1985',
    age: 41,
    gender: 'F',
    visitCategory: 'Follow Up',
    primaryInsurance: {
      name: 'UNITED HEALTHCARE',
      policyNumber: 'UHC-7730192',
      groupNumber: 'UHC-GRP1',
      type: 'Commercial'
    },
    provider: 'COLLINS, PATRICIA, MD',
    refProvider: 'Self-Referred',
    vitals: {
      date: '08/04/26 04:45 PM',
      weightLbs: 142,
      heightInches: 64,
      bmi: 24.4,
      temperatureF: 100.4,
      heartRateBpm: 88,
      respRateBpm: 18,
      bpSystolic: 118,
      bpDiastolic: 76,
      hasPain: true,
      painLevel: 5
    },
    medicationsList: ['Tamiflu 75mg BID x 5 days', 'Tylenol 500mg PRN'],
    clinicalTests: [
      { id: 't24', testName: 'Rapid Influenza Assay (Flu A/B)', cptCode: '87804', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't25', testName: 'Rapid Strep A Assay', cptCode: '87880', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'Rapid Flu A', value: 'Positive Flu A', unit: 'Qualitative', referenceRange: 'Negative', status: 'Critical', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '41-year-old female presents with acute fever (100.4 F), severe body aches, and cough for 2 days.',
      objective: 'Temp 100.4 F, HR 88 bpm. Rapid Flu A (87804) positive. Rapid Strep (87880) negative.',
      assessment: 'J10.1 Acute influenza due to identified influenza A virus with respiratory manifestations\nR50.9 Fever, unspecified',
      plan: '1. Bill E/M Est 99213 (mod 25).\n2. Bill CLIA rapid tests 87804 and 87880 with modifier QW.',
      lastUpdated: '08/04/2026 04:55 PM'
    },
    careTeam: {
      name: 'COLLINS, PATRICIA, MD',
      role: 'PA - Urgent Care',
      refProvider: 'Self-Referred',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'URGENT CARE FOLLOW UP',
      chargeSlipNote: 'Acute flu visit with rapid viral testing.',
      billedItems: []
    }
  },

  // -------------------------------------------------------------
  // PATIENT 15: Follow Up - Matthew Robinson
  // -------------------------------------------------------------
  {
    id: 'pat-015',
    mrn: 'MRN-901283',
    accountNo: 'ACT-66102',
    firstName: 'Matthew',
    lastName: 'Robinson',
    dob: '10/05/1957',
    age: 68,
    gender: 'M',
    visitCategory: 'Follow Up',
    primaryInsurance: {
      name: 'MEDICARE PART B',
      policyNumber: '1M88-RH1-992',
      type: 'Medicare'
    },
    provider: 'DAVIS, ARTHUR, MD',
    refProvider: 'PATEL, RAJESH, MD',
    vitals: {
      date: '08/04/26 05:15 PM',
      weightLbs: 205,
      heightInches: 70,
      bmi: 29.4,
      temperatureF: 98.1,
      heartRateBpm: 76,
      respRateBpm: 16,
      bpSystolic: 146,
      bpDiastolic: 88,
      hasPain: true,
      painLevel: 3
    },
    medicationsList: ['Lisinopril 40mg Daily', 'Atorvastatin 40mg Daily', 'Metoprolol 50mg BID'],
    clinicalTests: [
      { id: 't26', testName: '12-Lead EKG Routine', cptCode: '93000', status: 'Completed', performedDate: '08/04/2026' },
      { id: 't27', testName: 'ASCVD Risk Assessment', cptCode: 'G0538', status: 'Completed', performedDate: '08/04/2026' }
    ],
    labs: [
      { testName: 'LDL Cholesterol', value: '148', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: '08/04/2026' }
    ],
    soapNote: {
      subjective: '68-year-old male presents for cardiology follow-up of hypertension and hyperlipidemia. Mild exertional chest tightness (pain 3/10).',
      objective: 'BP 146/88, BMI 29.4. EKG 93000 shows sinus rhythm without ST changes. ASCVD risk score calculated.',
      assessment: 'I10 Essential hypertension\nE78.2 Mixed hyperlipidemia\nR07.9 Chest pain, unspecified',
      plan: '1. Bill 99214 (E/M Mod 25), 93000 (EKG Mod 59), G0538 (ASCVD Screen linked to E78.2).\n2. Report 1160F (Med Review) and 1125F (Pain Present) for age 68.\n3. Replace unspecified R07.9 with specific R07.89 (Musculoskeletal chest wall pain).',
      lastUpdated: '08/04/2026 05:25 PM'
    },
    careTeam: {
      name: 'DAVIS, ARTHUR, MD',
      role: 'MD - Cardiology',
      refProvider: 'PATEL, RAJESH, MD',
      lastVisit: '08/04/2026'
    },
    chargeSlip: {
      templateName: 'CARDIOLOGY FOLLOW UP',
      chargeSlipNote: 'Cardiology follow up with EKG and ASCVD screening.',
      billedItems: []
    }
  }
];
