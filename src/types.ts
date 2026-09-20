export type TestStatus = 'Completed' | 'RTO' | 'Pending' | 'Unable to Void' | 'Declined' | 'Sent Out' | 'Sent to Lab';

export interface ClinicalTestOrder {
  id: string;
  testName: string;
  cptCode: string;
  status: TestStatus;
  performedDate?: string;
  notes?: string;
}

export interface Vitals {
  date: string;
  weightLbs: number;
  heightInches: number;
  bmi: number;
  temperatureF: number;
  heartRateBpm: number;
  respRateBpm: number;
  bpSystolic: number;
  bpDiastolic: number;
  hasPain?: boolean;
  painLevel?: number; // 0-10
  medicationReviewed?: boolean;
  vitalTestsSelected?: string[]; // e.g. ['ekg', 'strep', 'flu', 'bw', 'urine', 'spirometry', 'ifobt', 'alcohol', 'phq9', 'sdoh']
  painAssessmentState?: 'pain' | 'no_pain' | 'none';
}

export interface LabResult {
  testName: string;
  value: string;
  unit?: string;
  referenceRange?: string;
  status: 'Normal' | 'Elevated' | 'Low' | 'Critical';
  date: string;
}

export interface SOAPNote {
  subjective: string;
  objective: string;
  tests?: string;
  assessment: string;
  plan: string;
  lastUpdated: string;
}

export interface CareTeamMember {
  name: string;
  role: string;
  refProvider: string;
  lastVisit: string;
}

export interface CPTCode {
  code: string;
  description: string;
  category: 'EM VISIT' | 'PREVENTIVE / CPE' | 'AWV / WELLNESS' | 'VACCINE' | 'INJECTIONS' | 'PHYSICAL THERAPY' | 'NCV / EMG' | 'RVU BASED' | 'REPORTING CODES' | 'BP REPORTING CODES' | 'PAIN ASSESSMENT' | 'CLIA WAIVED / LABS';
  isCliaWaived?: boolean;
  defaultFee?: number;
}

export interface ICD10Code {
  code: string;
  description: string;
  category?: string;
  isUnspecified?: boolean;
  specifiedAlternative?: string;
}

export interface BilledItem {
  id: string; // Unique instance ID in charge slip
  cptCode: string;
  description: string;
  modifier: string;
  pos: string;
  units: number;
  linkedIcd10s: string[]; // ICD10 codes linked to this CPT
  fee?: number;
}

export interface TimelineItem {
  id: string;
  year: string;
  dateStr: string; // e.g. "APR 25"
  category: string; // e.g. "LABS"
  title: string; // e.g. "APR 25 | LABS"
  type: 'chargeSlip' | 'clinical';
  description?: string;
  badgeCount?: number;
  hasInfoDoc?: boolean;
  codesSummary?: string;
}

export interface Patient {
  id: string;
  mrn: string;
  accountNo: string;
  firstName: string;
  lastName: string;
  dob: string;
  age: number;
  gender: 'M' | 'F' | 'Other';
  phone?: string;
  pharmacy?: string;
  consentStatus?: string;
  lastAppointmentDate?: string;
  nextAppointmentDate?: string;
  timelineEvents?: TimelineItem[];
  visitCategory: 'CPE' | 'AWV' | 'Blood Work' | 'Injection' | 'Physical Therapy' | 'Follow Up';
  primaryInsurance: {
    name: string;
    policyNumber: string;
    groupNumber?: string;
    type: 'Medicare' | 'Commercial';
  };
  secondaryInsurance?: {
    name: string;
    policyNumber: string;
  };
  provider: string;
  refProvider: string;
  appointmentTime?: string; // e.g. "05:30 PM" (Outside 9:00 AM - 5:00 PM triggers CPT 99051)
  appointmentDate?: string; // e.g. "05/22/2026"
  appointmentStatus?: string; // e.g. "Booked"
  providerProfile?: string; // e.g. "JONES - JONES,CAME"
  appointmentType?: string; // e.g. "Follow Up"
  appointmentDuration?: string; // e.g. "0 mins"
  dischargeTo?: string; // e.g. "Home"
  facility?: string; // e.g. "Main Clinic"
  columnNo?: string;
  lastUpdated?: string; // e.g. "05-22-2026 9:02AM"
  chargeSlipStatus?: string; // e.g. "Saved, PPMD_KMOISIU 05-22-2026 8:02AM"
  dosDate?: string; // e.g. "08/04/2026"
  isHold?: boolean;
  isHighPriority?: boolean;
  vitals: Vitals;
  medicationsList: string[];
  clinicalTests: ClinicalTestOrder[];
  labs: LabResult[];
  soapNote: SOAPNote;
  careTeam: CareTeamMember;
  smokingCessation?: {
    scenario: 'A' | 'B';
    counselingTime: string;
    phrase: string;
    icdCode: string;
    icdDescription: string;
    cptCode: string;
    cptDescription: string;
    qualityCodes: string[];
  };
  chargeSlip: {
    templateName: string;
    billedItems: BilledItem[];
    chargeSlipNote: string;
  };
}

export interface AuditIssue {
  id: string;
  type: 'error' | 'warning' | 'info';
  ruleNumber: number;
  cptCode?: string;
  message: string;
  suggestion: string;
  canAutoFix: boolean;
  fixAction?: () => void;
}

export interface AuditResult {
  isClean: boolean;
  totalErrors: number;
  totalWarnings: number;
  issues: AuditIssue[];
  estimatedReimbursement: number;
  claimId?: string;
}
