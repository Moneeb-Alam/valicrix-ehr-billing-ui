import { BilledItem, AuditResult, AuditIssue, Patient, TestStatus } from '../types';
import { ICD10_CODES } from '../data/codes';

export interface PolicyRule {
  cptDescription: string;
  lcdNcd: string;
  allowedPrefixes: string[];
}

/**
 * CMS Policy Database (Simulated Clearinghouse LCD/NCD Ruleset)
 * Maps high-risk CPT codes to allowable ICD-10 diagnosis coverage patterns.
 */
export const cmsPolicyDatabase: Record<string, PolicyRule> = {
  // EKG Procedures (93000, 93005)
  '93000': {
    cptDescription: 'Electrocardiogram (EKG) 12-lead',
    lcdNcd: 'LCD L34820 - Routine / Diagnostic ECG',
    allowedPrefixes: ['I10', 'I11', 'I12', 'I13', 'I14', 'I15', 'I16', 'R00', 'R07', 'R94', 'E78.2', 'Z13.6']
  },
  '93005': {
    cptDescription: 'Electrocardiogram Tracing Only',
    lcdNcd: 'LCD L34820 - Diagnostic ECG',
    allowedPrefixes: ['I10', 'I11', 'I12', 'I13', 'I14', 'I15', 'I16', 'R00', 'R07', 'R94', 'E78.2', 'Z13.6']
  },
  // Strep Tests (87880, 87651)
  '87880': {
    cptDescription: 'Strep A Rapid Antigen Test',
    lcdNcd: 'NCD 190.25 - Rapid Strep Direct Probe',
    allowedPrefixes: ['J02', 'J06']
  },
  '87651': {
    cptDescription: 'Strep A Nucleic Acid Amplification (PCR)',
    lcdNcd: 'NCD 190.25 - Rapid Strep PCR',
    allowedPrefixes: ['J02', 'J06']
  },
  // Benign Lesion Destruction / Cryotherapy (17110)
  '17110': {
    cptDescription: 'Destruction of Benign Lesions (Cryotherapy)',
    lcdNcd: 'LCD L35691 - Lesion Removal & Cryotherapy',
    allowedPrefixes: ['L98.8', 'L82', 'L57.0', 'B07.8', 'B07.9', 'B07', 'L98', 'D22', 'D23']
  },
  // ASCVD Risk Assessment Screening (G0538)
  'G0538': {
    cptDescription: 'ASCVD Risk Assessment Screening',
    lcdNcd: 'NCD 210.11 - Cardiovascular Disease Screening',
    allowedPrefixes: ['E78.2', 'Z13.6', 'E78.00', 'E78.5', 'E78']
  },
  // HbA1c Lab (83036)
  '83036': {
    cptDescription: 'Glycated Hemoglobin (HbA1c)',
    lcdNcd: 'NCD 190.21 - Glycosylated Hemoglobin Testing',
    allowedPrefixes: ['E10', 'E11', 'E13', 'E08', 'E09', 'R73', 'Z13.1']
  },
  // Category II Quality CPTs HbA1c (3044F - 3052F)
  '3044F': { cptDescription: 'HbA1c < 7.0%', lcdNcd: 'NCD 190.21 - HbA1c Quality', allowedPrefixes: ['E10', 'E11', 'E13', 'E08', 'E09', 'R73', 'Z13.1'] },
  '3045F': { cptDescription: 'HbA1c 7.0% - 9.0%', lcdNcd: 'NCD 190.21 - HbA1c Quality', allowedPrefixes: ['E10', 'E11', 'E13', 'E08', 'E09', 'R73', 'Z13.1'] },
  '3046F': { cptDescription: 'HbA1c > 9.0%', lcdNcd: 'NCD 190.21 - HbA1c Quality', allowedPrefixes: ['E10', 'E11', 'E13', 'E08', 'E09', 'R73', 'Z13.1'] },
  '3051F': { cptDescription: 'HbA1c <= 9.0%', lcdNcd: 'NCD 190.21 - HbA1c Quality', allowedPrefixes: ['E10', 'E11', 'E13', 'E08', 'E09', 'R73', 'Z13.1'] },
  '3052F': { cptDescription: 'HbA1c > 9.0% recorded', lcdNcd: 'NCD 190.21 - HbA1c Quality', allowedPrefixes: ['E10', 'E11', 'E13', 'E08', 'E09', 'R73', 'Z13.1'] },
  // Category II Quality CPTs LDL (3048F - 3050F)
  '3048F': { cptDescription: 'LDL-C < 100 mg/dL', lcdNcd: 'NCD 190.23 - Lipid Testing', allowedPrefixes: ['E78', 'E10', 'E11', 'I10', 'I11', 'I12', 'I13', 'I15', 'I25', 'Z13.220', 'Z13.6'] },
  '3049F': { cptDescription: 'LDL-C 100-129 mg/dL', lcdNcd: 'NCD 190.23 - Lipid Testing', allowedPrefixes: ['E78', 'E10', 'E11', 'I10', 'I11', 'I12', 'I13', 'I15', 'I25', 'Z13.220', 'Z13.6'] },
  '3050F': { cptDescription: 'LDL-C >= 130 mg/dL', lcdNcd: 'NCD 190.23 - Lipid Testing', allowedPrefixes: ['E78', 'E10', 'E11', 'I10', 'I11', 'I12', 'I13', 'I15', 'I25', 'Z13.220', 'Z13.6'] },
  // Smoking & Tobacco Cessation Counseling & Quality
  '99406': { cptDescription: 'Smoking Cessation Counseling 3-10 min', lcdNcd: 'NCD 210.4 - Smoking and Tobacco-Use Cessation Counseling', allowedPrefixes: ['F17', 'Z87.891', 'Z72.0'] },
  '99407': { cptDescription: 'Smoking Cessation Counseling >10 min', lcdNcd: 'NCD 210.4 - Smoking and Tobacco-Use Cessation Counseling', allowedPrefixes: ['F17', 'Z87.891', 'Z72.0'] },
  '4000F': { cptDescription: 'Tobacco Cessation Counseling Intervention', lcdNcd: 'MIPS Quality Measures - Tobacco Cessation', allowedPrefixes: ['F17', 'Z87.891', 'Z72.0'] },
  '4004F': { cptDescription: 'Tobacco Cessation Pharmacotherapy Prescribed', lcdNcd: 'MIPS Quality Measures - Tobacco Cessation', allowedPrefixes: ['F17', 'Z87.891', 'Z72.0'] },
  '1034F': { cptDescription: 'Current Tobacco Smoker Screened (Intermediate)', lcdNcd: 'MIPS Quality Measures - Tobacco Screening', allowedPrefixes: ['F17', 'Z87.891', 'Z72.0'] },
  '1036F': { cptDescription: 'Current Tobacco Smoker Screened (Intensive)', lcdNcd: 'MIPS Quality Measures - Tobacco Screening', allowedPrefixes: ['F17', 'Z87.891', 'Z72.0'] }
};

/**
 * Validates medical necessity for procedures in billedItems against cmsPolicyDatabase LCD/NCD coverage guidelines.
 */
export function validateMedicalNecessity(billedItems: BilledItem[]): AuditIssue[] {
  const issues: AuditIssue[] = [];

  billedItems.forEach((item) => {
    const policy = cmsPolicyDatabase[item.cptCode];
    if (!policy) return;

    if (!item.linkedIcd10s || item.linkedIcd10s.length === 0) return;

    item.linkedIcd10s.forEach((icdCode) => {
      const cleanIcd = icdCode.trim().toUpperCase();
      const isCovered = policy.allowedPrefixes.some((prefix) => {
        const cleanPrefix = prefix.trim().toUpperCase();
        return cleanIcd === cleanPrefix || cleanIcd.startsWith(cleanPrefix) || cleanPrefix.startsWith(cleanIcd);
      });

      if (!isCovered) {
        issues.push({
          id: `medical-necessity-${item.id}-${cleanIcd}`,
          type: 'error',
          ruleNumber: 20,
          cptCode: item.cptCode,
          message: `MEDICAL NECESSITY DENIAL RISK: The diagnosis ${cleanIcd} does not support the medical necessity for procedure ${item.cptCode} according to CMS Policy Guidelines.`,
          suggestion: `Replace or pair ${cleanIcd} with a CMS-approved diagnosis for procedure ${item.cptCode} under ${policy.lcdNcd} (e.g., ${policy.allowedPrefixes.slice(0, 4).join(', ')}).`,
          canAutoFix: true
        });
      }
    });
  });

  return issues;
}

/**
 * Validates ClinicalDashboard tests against ChargeSlip billed items:
 * - Flags errors if a test is marked as performed/completed in ClinicalDashboard/SOAP but missing from billing summary.
 * - Flags errors if a test has a 'Sent to Lab' (or sent out/unperformed) status that excludes it from billing.
 */
export function validateClinicalTestsAgainstBilling(
  patient: Patient,
  billedItems: BilledItem[] = patient?.chargeSlip?.billedItems || []
): AuditIssue[] {
  const issues: AuditIssue[] = [];
  if (!patient || !patient.clinicalTests) return issues;

  const nonBilledStatuses: TestStatus[] = ['Sent to Lab', 'Sent Out', 'Pending', 'RTO', 'Declined', 'Unable to Void'];

  patient.clinicalTests.forEach((test) => {
    const isBilledOnSlip = billedItems.some(
      (b) => b.cptCode.toUpperCase() === test.cptCode.toUpperCase()
    );

    // 1. Flag error if test is marked as performed/completed in SOAP/ClinicalDashboard but missing from billing summary
    if (test.status === 'Completed' && !isBilledOnSlip) {
      issues.push({
        id: `rule-test-performed-missing-${test.id}`,
        type: 'error',
        ruleNumber: 16,
        cptCode: test.cptCode,
        message: `Clinical Test Missing from Billing: Test '${test.testName}' (CPT ${test.cptCode}) is marked as Completed/Performed in ClinicalDashboard/SOAP but missing from the ChargeSlip billing summary.`,
        suggestion: `Add CPT ${test.cptCode} to the charge slip or update test status to non-completed if it was not performed.`,
        canAutoFix: true
      });
    }

    // 2. Flag error if test has a 'Sent to Lab' or non-billable status that excludes it from billing, but is present on charge slip
    if (nonBilledStatuses.includes(test.status) && isBilledOnSlip) {
      const isSentToLab = test.status === 'Sent to Lab' || test.status === 'Sent Out';
      issues.push({
        id: `rule-test-sent-to-lab-${test.id}`,
        type: 'error',
        ruleNumber: 5,
        cptCode: test.cptCode,
        message: isSentToLab
          ? `Sent-to-Lab Exclusion Violation: Test '${test.testName}' (CPT ${test.cptCode}) has status '${test.status}' which excludes it from in-office billing.`
          : `Unperformed Test Billed: Test '${test.testName}' (CPT ${test.cptCode}) is marked as '${test.status}' and cannot be billed.`,
        suggestion: `Remove CPT ${test.cptCode} from the charge slip because tests with '${test.status}' status cannot be billed on the in-office charge slip.`,
        canAutoFix: true
      });
    }
  });

  return issues;
}

// Aliases for function naming flexibility
export const validateClinicalDashboardTests = validateClinicalTestsAgainstBilling;
export const validateClinicalTestsAgainstChargeSlip = validateClinicalTestsAgainstBilling;

export function runBillingAudit(billedItems: BilledItem[], patient?: Patient): AuditResult {
  const issues: AuditIssue[] = [];
  let totalReimbursement = 0;

  // Calculate estimated total fee
  billedItems.forEach(item => {
    totalReimbursement += (item.fee || 0) * (item.units || 1);
  });

  const emCodes = ['99202', '99203', '99204', '99205', '99211', '99212', '99213', '99214', '99215', '99381', '99382', '99383', '99384', '99385', '99386', '99387', '99391', '99392', '99393', '99394', '99395', '99396', '99397', 'G0402', 'G0438', 'G0439'];
  const hasEMCode = billedItems.some(item => emCodes.includes(item.cptCode));
  const cliaCodes = ['81003', '81002', '87426', '87804', '87880', '83036', '85610', '82274'];

  // Collect all unique linked ICD-10 codes across charge slip
  const allLinkedIcds = Array.from(new Set(billedItems.flatMap(i => i.linkedIcd10s || [])));

  // RULE 1: Total ICD-10 Codes Over-coding Audit (11 or 12+ codes)
  if (allLinkedIcds.length >= 11) {
    issues.push({
      id: 'rule-icd-overload',
      type: 'warning',
      ruleNumber: 10,
      message: `Excessive ICD-10 Diagnosis Codes (${allLinkedIcds.length} codes linked).`,
      suggestion: `Payers cap claim diagnosis pointers (typically 4 per CPT, max 12 per claim). Remove non-essential or duplicate diagnosis codes to avoid audit flags.`,
      canAutoFix: false
    });
  }

  // RULE 2: After Hours Appointment Rule (Outside 9:00 AM - 5:00 PM)
  if (patient && patient.appointmentTime) {
    const timeStr = patient.appointmentTime.toUpperCase();
    const isAfterHours = timeStr.includes('5:30') || timeStr.includes('6:') || timeStr.includes('7:') || timeStr.includes('8:') || timeStr.includes('SAT') || timeStr.includes('SUN') || timeStr.startsWith('08:') || timeStr.startsWith('8:');
    const has99051 = billedItems.some(b => b.cptCode === '99051');

    if (isAfterHours && !has99051) {
      issues.push({
        id: 'rule-after-hours',
        type: 'warning',
        ruleNumber: 11,
        cptCode: '99051',
        message: `After-Hours Schedule Detected: Appointment time is '${patient.appointmentTime}' (outside standard 9:00 AM - 5:00 PM).`,
        suggestion: `Add CPT 99051 (Service provided in office during regularly scheduled evening/weekend hours) linked to primary E/M diagnosis.`,
        canAutoFix: true
      });
    }
  }

  billedItems.forEach((item) => {
    // RULE 3: Must have at least one linked ICD-10
    if (!item.linkedIcd10s || item.linkedIcd10s.length === 0) {
      issues.push({
        id: `rule1-${item.id}`,
        type: 'error',
        ruleNumber: 1,
        cptCode: item.cptCode,
        message: `Missing Medical Necessity Link: CPT code ${item.cptCode} (${item.description}) has no linked ICD-10 diagnosis.`,
        suggestion: `Link at least one primary diagnosis code (e.g., I10, E78.2, Z00.00) to satisfy payer medical necessity.`,
        canAutoFix: true
      });
    }

    // RULE 4: CLIA-waived tests require Modifier "QW"
    if (cliaCodes.includes(item.cptCode)) {
      const mods = (item.modifier || '').toUpperCase().split(/[\s,]+/);
      if (!mods.includes('QW')) {
        issues.push({
          id: `rule2-${item.id}`,
          type: 'error',
          ruleNumber: 2,
          cptCode: item.cptCode,
          message: `CLIA Waiver Modifier Missing: Procedure ${item.cptCode} is a CLIA-waived test and requires modifier 'QW'.`,
          suggestion: `Add modifier 'QW' to procedure ${item.cptCode} so payers recognize CLIA certificate exemption.`,
          canAutoFix: true
        });
      }
    }

    // RULE 5: Procedure billed alongside E&M requires Modifier 59 / 25
    if (['93000', '93005', '94010', '36415', '96372', '97110'].includes(item.cptCode) && hasEMCode) {
      const mods = (item.modifier || '').toUpperCase().split(/[\s,]+/);
      const emItem = billedItems.find(b => emCodes.includes(b.cptCode));
      const emMods = emItem ? (emItem.modifier || '').toUpperCase().split(/[\s,]+/) : [];
      
      if (!mods.includes('59') && !emMods.includes('25')) {
        issues.push({
          id: `rule3-${item.id}`,
          type: 'warning',
          ruleNumber: 3,
          cptCode: item.cptCode,
          message: `NCCI Same-Day Edit: Procedure ${item.cptCode} performed alongside E&M visit (${emItem?.cptCode || 'E/M'}).`,
          suggestion: `Append Modifier '59' to procedure ${item.cptCode} or Modifier '25' to E/M visit to prevent bundling denial.`,
          canAutoFix: true
        });
      }
    }

    // RULE 6: ASCVD Screen (G0538) requires linkage to E78.2 or Z13.6
    if (item.cptCode === 'G0538') {
      const hasRequiredDx = item.linkedIcd10s.some(dx => ['E78.2', 'Z13.6', 'E78.00', 'E78.5'].includes(dx));
      if (!hasRequiredDx) {
        issues.push({
          id: `rule4-${item.id}`,
          type: 'error',
          ruleNumber: 4,
          cptCode: item.cptCode,
          message: `Payer Coverage Policy: ASCVD Screen (G0538) requires linkage to Hyperlipidemia (E78.2) or Cardio Screen (Z13.6).`,
          suggestion: `Attach diagnosis code E78.2 or Z13.6 to CPT G0538.`,
          canAutoFix: true
        });
      }
    }

    // RULE 7: Unspecified ICD-10 Codes
    item.linkedIcd10s.forEach((icdCode) => {
      const matchedIcd = ICD10_CODES.find(i => i.code === icdCode);
      if (matchedIcd?.isUnspecified) {
        issues.push({
          id: `rule7-${item.id}-${icdCode}`,
          type: 'warning',
          ruleNumber: 7,
          cptCode: item.cptCode,
          message: `Practice Red Code Warning: Linked diagnosis ${icdCode} (${matchedIcd.description}) is an UNSPECIFIED code.`,
          suggestion: `Replace ${icdCode} with a specific code e.g.: ${matchedIcd.specifiedAlternative || 'specified sub-code'}.`,
          canAutoFix: false
        });
      }
    });
  });

  // RULE 8: ClinicalDashboard Tests Validation (Missing completed tests & Sent to Lab exclusions)
  if (patient) {
    const clinicalTestIssues = validateClinicalTestsAgainstBilling(patient, billedItems);
    issues.push(...clinicalTestIssues);
  }

  // RULE 9: Quality Reporting Requirement for Age >= 60
  if (patient && patient.age >= 60) {
    const hasMedReview = billedItems.some(b => ['1160F', '1159F', 'G8427'].includes(b.cptCode));
    const hasPainCode = billedItems.some(b => ['1125F', '1126F'].includes(b.cptCode));

    if (!hasMedReview) {
      issues.push({
        id: `rule6-meds-${patient.id}`,
        type: 'warning',
        ruleNumber: 6,
        cptCode: '1160F',
        message: `Quality Reporting (Age ${patient.age} >= 60): Medication Review Quality Code 1160F / 1159F is missing.`,
        suggestion: `Add CPT-II code 1160F (Medication Review Conducted) or 1159F to charge slip.`,
        canAutoFix: true
      });
    }

    if (!hasPainCode) {
      const expectedPainCode = (patient.vitals.hasPain || patient.vitals.painAssessmentState === 'pain') ? '1125F' : '1126F';
      issues.push({
        id: `rule6-pain-${patient.id}`,
        type: 'warning',
        ruleNumber: 6,
        cptCode: expectedPainCode,
        message: `Quality Reporting (Age ${patient.age} >= 60): Pain Assessment Quality Code ${expectedPainCode} is missing.`,
        suggestion: `Add CPT-II code ${expectedPainCode} (${patient.vitals.hasPain ? 'Pain Noted Present' : 'Pain Noted None Present'}) to charge slip.`,
        canAutoFix: true
      });
    }
  }

  // RULE 10: Blood Pressure Quality Reporting (When I10 is present)
  if (allLinkedIcds.includes('I10')) {
    const has2000F = billedItems.some(b => b.cptCode === '2000F');
    const hasSystolicCode = billedItems.some(b => ['3074F', '3075F', '3077F'].includes(b.cptCode));
    const hasDiastolicCode = billedItems.some(b => ['3078F', '3079F', '3080F'].includes(b.cptCode));

    if (!has2000F || !hasSystolicCode || !hasDiastolicCode) {
      issues.push({
        id: `rule-bp-quality`,
        type: 'warning',
        ruleNumber: 12,
        message: `Hypertension (I10) Quality Reporting: Missing BP Quality CPTs (2000F + Systolic/Diastolic codes).`,
        suggestion: `For HTN (I10), include 2000F (BP Measured) and corresponding Systolic (3074F/3075F/3077F) and Diastolic (3078F/3079F/3080F) CPTs linked to I10.`,
        canAutoFix: true
      });
    }
  }

  // RULE 11: Statin / Vasatin Medication Quality Code (4013F)
  if (patient) {
    const hasHLD = allLinkedIcds.some(icd => ['E78.5', 'E78.2', 'E78.00', 'I25.10'].includes(icd));
    const hasStatinMed = patient.medicationsList.some(m => /statin|lipitor|crestor|zocor|pravachol/i.test(m)) || /statin|vastatin/i.test(patient.soapNote.plan);
    const has4013F = billedItems.some(b => b.cptCode === '4013F');

    if (hasHLD && hasStatinMed && !has4013F) {
      issues.push({
        id: `rule-statin-4013f`,
        type: 'info',
        ruleNumber: 13,
        cptCode: '4013F',
        message: `Statin Therapy Prescribed for Hyperlipidemia: CPT-II 4013F is recommended for MIPS.`,
        suggestion: `Add CPT-II 4013F (Statin Therapy Prescribed/Reviewed) linked to Hyperlipidemia (E78.5 / E78.2).`,
        canAutoFix: true
      });
    }
  }

  // RULE 12: Antibiotic Prescribed Quality Code (4120F) with Oral vs Drops Check
  if (patient) {
    const planText = patient.soapNote.plan.toLowerCase();
    const isDrops = planText.includes('drop') || planText.includes('otic') || planText.includes('ophthalmic') || planText.includes('eye drop') || planText.includes('ear drop');
    const isOralAntibiotic = /amoxicillin|azithromycin|cephalexin|doxycycline|augmentin|bactrim|ciprofloxacin|levofloxacin|keflex/i.test(planText);
    const has4120F = billedItems.some(b => b.cptCode === '4120F');

    if (isOralAntibiotic && !isDrops && !has4120F) {
      issues.push({
        id: `rule-antibiotic-4120f`,
        type: 'info',
        ruleNumber: 14,
        cptCode: '4120F',
        message: `Oral Antibiotic Prescribed in Plan: CPT 4120F recommended (Ear/Eye drops exception verified).`,
        suggestion: `Add CPT 4120F (Antibiotic Prescribed for Infection) linked to infection diagnosis.`,
        canAutoFix: true
      });
    }
  }

  // RULE 13: HbA1c Lab Date Matching Rule
  if (patient && patient.labs) {
    const hba1cLab = patient.labs.find(l => /hba1c|a1c/i.test(l.testName));
    if (hba1cLab) {
      const dos = patient.dosDate || patient.vitals.date.split(' ')[0] || '08/04/2026';
      const labDate = hba1cLab.date;
      const datesMatch = labDate === dos;

      const hasHbA1cBilled = billedItems.some(b => ['83036', '3044F', '3051F', '3046F'].includes(b.cptCode));

      if (!datesMatch && hasHbA1cBilled) {
        issues.push({
          id: `rule-hba1c-date-mismatch`,
          type: 'error',
          ruleNumber: 15,
          message: `HbA1c Procedure Date Mismatch: Lab date '${labDate}' does not match Date of Service '${dos}'.`,
          suggestion: `HbA1c CPTs can ONLY be billed on the exact Date of Service when the test was physically performed. Remove HbA1c code or update DOS.`,
          canAutoFix: true
        });
      }
    }
  }

  // RULE 14: Medical Necessity & CMS Policy Scrubbing Engine
  const medicalNecessityIssues = validateMedicalNecessity(billedItems);
  issues.push(...medicalNecessityIssues);

  // RULE 15: Medicare vs Commercial FOBT Rule
  if (patient) {
    const isMedicare = patient.primaryInsurance?.type === 'Medicare' || patient.age >= 65;
    const has82274 = billedItems.some(b => b.cptCode === '82274');
    const hasG0328 = billedItems.some(b => b.cptCode === 'G0328' || b.cptCode === 'G0327');

    if (isMedicare && has82274) {
      issues.push({
        id: `rule-fobt-medicare`,
        type: 'error',
        ruleNumber: 21,
        cptCode: '82274',
        message: `Medicare FOBT Code Error: Medicare requires HCPCS G0328 or G0327 for FOBT colorectal cancer screening, not Commercial CPT 82274.`,
        suggestion: `Replace 82274 with G0328 on Medicare claims.`,
        canAutoFix: true
      });
    }

    if (!isMedicare && hasG0328) {
      issues.push({
        id: `rule-fobt-commercial`,
        type: 'error',
        ruleNumber: 22,
        cptCode: 'G0328',
        message: `Commercial FOBT Code Error: Commercial payers require CPT 82274 for FOBT colorectal cancer screening, not Medicare HCPCS G0328/G0327.`,
        suggestion: `Replace G0328 with 82274 on Commercial claims.`,
        canAutoFix: true
      });
    }
  }

  // RULE 16: Preventive + Problem-Oriented E/M Modifier -25 Placement Rule
  const preventiveCodes = ['G0402', 'G0438', 'G0439', '99381', '99382', '99383', '99384', '99385', '99386', '99387', '99391', '99392', '99393', '99394', '99395', '99396', '99397'];
  const sickEmCodes = ['99202', '99203', '99204', '99205', '99211', '99212', '99213', '99214', '99215'];

  const billedPrevItem = billedItems.find(b => preventiveCodes.includes(b.cptCode));
  const billedSickItem = billedItems.find(b => sickEmCodes.includes(b.cptCode));

  if (billedPrevItem && billedSickItem) {
    const sickMods = (billedSickItem.modifier || '').toUpperCase().split(/[\s,]+/);
    const prevMods = (billedPrevItem.modifier || '').toUpperCase().split(/[\s,]+/);

    if (!sickMods.includes('25')) {
      issues.push({
        id: `rule-modifier-25-placement`,
        type: 'error',
        ruleNumber: 23,
        cptCode: billedSickItem.cptCode,
        message: `Modifier -25 Placement Error: When billing a problem-oriented E/M visit (${billedSickItem.cptCode}) alongside a Preventive exam (${billedPrevItem.cptCode}), Modifier -25 belongs on the E/M code (${billedSickItem.cptCode}), NOT the preventive code.`,
        suggestion: `Append Modifier -25 to ${billedSickItem.cptCode} and remove it from ${billedPrevItem.cptCode}.`,
        canAutoFix: true
      });
    } else if (prevMods.includes('25')) {
      issues.push({
        id: `rule-modifier-25-prev-error`,
        type: 'warning',
        ruleNumber: 24,
        cptCode: billedPrevItem.cptCode,
        message: `Invalid Modifier -25 on Preventive Code: Modifier -25 is attached to preventive code ${billedPrevItem.cptCode}. Modifier -25 should ONLY be attached to the problem-oriented E/M visit code.`,
        suggestion: `Remove Modifier -25 from preventive code ${billedPrevItem.cptCode}.`,
        canAutoFix: true
      });
    }
  }

  // RULE 17: ASCVD Risk (G0538) Linkage Rule
  const g0538Item = billedItems.find(b => b.cptCode === 'G0538');
  if (g0538Item) {
    const isLinkedToZ = g0538Item.linkedIcd10s.some(dx => dx.startsWith('Z00'));
    const isLinkedToActive = g0538Item.linkedIcd10s.some(dx => dx.startsWith('E78') || dx === 'Z13.6');

    if (isLinkedToZ || !isLinkedToActive) {
      issues.push({
        id: `rule-g0538-linking`,
        type: 'error',
        ruleNumber: 25,
        cptCode: 'G0538',
        message: `ASCVD Risk Assessment (G0538) Linking Rule: G0538 MUST be linked to active disease (e.g., E78.2 Hyperlipidemia), NOT a preventive Z00.00/Z00.01 code.`,
        suggestion: `Link G0538 to E78.2 or Z13.6 instead of Z00.0X.`,
        canAutoFix: true
      });
    }
  }

  // RULE 18: AWV / CPE Quality Tracking Codes (1170F & 1101F)
  const hasSubsequentPrev = billedItems.some(b => ['G0439', '99395', '99396', '99397'].includes(b.cptCode));
  if (hasSubsequentPrev) {
    const has1170F = billedItems.some(b => b.cptCode === '1170F');
    const has1101F = billedItems.some(b => b.cptCode === '1101F');

    if (!has1170F || !has1101F) {
      issues.push({
        id: `rule-awv-tracking-f-codes`,
        type: 'warning',
        ruleNumber: 26,
        message: `AWV / Subsequent CPE Quality Tracking: Missing required quality tracking codes 1170F (Functional Assessment) and/or 1101F (Patient Risk Assessment).`,
        suggestion: `Add CPT-II 1101F and 1170F linked to primary Z00.00/Z00.01 code (Sequence 1170F last).`,
        canAutoFix: true
      });
    }
  }

  // RULE 19: Spirometry Quality Tracking (3023F)
  const hasSpirometry = billedItems.some(b => b.cptCode === '94010') || (patient?.clinicalTests && patient.clinicalTests.some(t => t.cptCode === '94010' || t.testName.toLowerCase().includes('spirometry')));
  const has3023F = billedItems.some(b => b.cptCode === '3023F');
  if (hasSpirometry && !has3023F) {
    issues.push({
      id: `rule-spirometry-3023f`,
      type: 'info',
      ruleNumber: 27,
      cptCode: '3023F',
      message: `Spirometry Results Documented Quality Code: CPT-II 3023F recommended when spirometry test is performed.`,
      suggestion: `Add CPT-II 3023F (Spirometry Results Documented) to charge slip.`,
      canAutoFix: true
    });
  }

  // RULE 20: Colorectal Cancer Screening Results (3017F)
  const hasFobtTest = billedItems.some(b => ['G0328', 'G0327', '82274'].includes(b.cptCode)) || (patient?.clinicalTests && patient.clinicalTests.some(t => ['G0328', '82274'].includes(t.cptCode) || t.testName.toLowerCase().includes('ifobt') || t.testName.toLowerCase().includes('fobt')));
  const has3017F = billedItems.some(b => b.cptCode === '3017F');
  if (hasFobtTest && !has3017F) {
    issues.push({
      id: `rule-fobt-3017f`,
      type: 'info',
      ruleNumber: 28,
      cptCode: '3017F',
      message: `Colorectal Screening Quality Code: CPT-II 3017F recommended when FOBT/iFOBT stool test is performed.`,
      suggestion: `Add CPT-II 3017F (Colorectal Cancer Screening Results Documented) to charge slip.`,
      canAutoFix: true
    });
  }

  // RULE 21: Strict ICD-10 Linking Rules (Preventive vs Sick E/M)
  billedItems.forEach(item => {
    if (preventiveCodes.includes(item.cptCode)) {
      const primaryDx = item.linkedIcd10s[0] || '';
      if (!primaryDx.startsWith('Z00.0')) {
        issues.push({
          id: `rule-prev-primary-dx-${item.id}`,
          type: 'error',
          ruleNumber: 29,
          cptCode: item.cptCode,
          message: `Preventive Primary Diagnosis Rule: Preventive procedure ${item.cptCode} must take a Z00.00 or Z00.01 diagnosis in the primary position.`,
          suggestion: `Set primary linked diagnosis for ${item.cptCode} to Z00.00 or Z00.01.`,
          canAutoFix: true
        });
      }
    }

    if (sickEmCodes.includes(item.cptCode)) {
      const hasZ00 = item.linkedIcd10s.some(dx => dx.startsWith('Z00.0'));
      if (hasZ00) {
        issues.push({
          id: `rule-sick-em-z00-${item.id}`,
          type: 'error',
          ruleNumber: 30,
          cptCode: item.cptCode,
          message: `Sick E/M Linking Violation: Sick E/M code ${item.cptCode} must link to active chronic conditions (e.g., I10, E78.2) and MUST NOT link to preventive Z00.00/Z00.01.`,
          suggestion: `Remove Z00.0X from linked ICD-10 list for sick E/M code ${item.cptCode}.`,
          canAutoFix: true
        });
      }
    }
  });

  // RULE 22: Lipid Panel (80061) and Venipuncture (36415) Shared Linking Rule
  const lipidItem = billedItems.find(b => b.cptCode === '80061' || b.cptCode === '3011F');
  const veniItem = billedItems.find(b => b.cptCode === '36415');
  if (lipidItem && veniItem) {
    const lipidIcds = [...lipidItem.linkedIcd10s].sort().join(',');
    const veniIcds = [...veniItem.linkedIcd10s].sort().join(',');
    if (lipidIcds !== veniIcds) {
      issues.push({
        id: `rule-lipid-venipuncture-linking`,
        type: 'warning',
        ruleNumber: 31,
        message: `Lipid Panel & Venipuncture Linkage Mismatch: Lipid Panel (${lipidItem.cptCode}) and Venipuncture (36415) must share identical linked ICD-10 diagnoses.`,
        suggestion: `Link Lipid Panel and Venipuncture to the exact same diagnosis codes.`,
        canAutoFix: true
      });
    }
  }

  // RULE 32: Single Blood Work Subtype Validation
  const bloodWorkSubtypeCodes = ['85025', '80053', '80061', '83036'];
  const presentSubtypeItems = billedItems.filter(b => bloodWorkSubtypeCodes.includes(b.cptCode.toUpperCase()));
  if (presentSubtypeItems.length > 1) {
    issues.push({
      id: `rule-single-bloodwork-subtype`,
      type: 'warning',
      ruleNumber: 32,
      message: `Multiple Blood Work Subtype Panels Billed (${presentSubtypeItems.map(i => i.cptCode).join(', ')}): Verify if only one specific blood work subtype panel (CBC vs CMP vs Lipid vs HbA1c) was ordered.`,
      suggestion: `Retain only the single specific blood work panel subtype ordered for this draw.`,
      canAutoFix: true
    });
  }

  // RULE 33: Rule A (Problem-Oriented E/M) vs Routine Z00.XXX Exam Codes
  const hasProblemOrientedEmBilled = billedItems.some(b => ['99202', '99203', '99204', '99205', '99211', '99212', '99213', '99214', '99215'].includes(b.cptCode));
  const hasRoutineExamZ = allLinkedIcds.some(dx => /^Z00(\.|$)/i.test(dx.trim()));
  if (hasProblemOrientedEmBilled && hasRoutineExamZ) {
    issues.push({
      id: `rule-em-routine-z-conflict`,
      type: 'error',
      ruleNumber: 33,
      message: `Routine exam codes (Z00.XXX) cannot be billed with problem-oriented E/M.`,
      suggestion: `Remove routine exam codes (Z00.XXX) from problem-oriented E/M claim or bill as preventative visit.`,
      canAutoFix: false
    });
  }

  // RULE 34: Rule B (Preventative Visits) - Only Routine Z-Codes (Z00.XXX) Allowed
  const hasPreventativeEmBilled = billedItems.some(b => ['99381', '99382', '99383', '99384', '99385', '99386', '99387', '99391', '99392', '99393', '99394', '99395', '99396', '99397'].includes(b.cptCode));
  const hasOtherZSeries = allLinkedIcds.some(dx => {
    const norm = dx.trim().toUpperCase();
    return norm.startsWith('Z') && !/^Z00(\.|$)/i.test(norm);
  });
  if (hasPreventativeEmBilled && hasOtherZSeries) {
    issues.push({
      id: `rule-preventative-other-z-conflict`,
      type: 'error',
      ruleNumber: 34,
      message: `Preventative visits only permit routine Z-codes (Z00.XXX). Other Z-series codes are blocked by practice rule.`,
      suggestion: `Remove non-routine Z-series diagnosis codes from the preventative claim.`,
      canAutoFix: false
    });
  }

  // RULE 35: Strict Maximum 12 ICD-10 Codes per CMS-1500 Claim
  if (allLinkedIcds.length > 12) {
    issues.push({
      id: `rule-cms1500-12-limit-violation`,
      type: 'error',
      ruleNumber: 35,
      message: `CMS-1500 Limit Reached: Maximum 12 ICD-10 codes allowed (${allLinkedIcds.length} currently linked).`,
      suggestion: `A standard CMS-1500 claim strictly supports up to 12 diagnosis codes (box 21 A-L). Remove surplus diagnosis codes.`,
      canAutoFix: false
    });
  }


  const totalErrors = issues.filter(i => i.type === 'error').length;
  const totalWarnings = issues.filter(i => i.type === 'warning').length;
  const isClean = totalErrors === 0;

  return {
    isClean,
    totalErrors,
    totalWarnings,
    issues,
    estimatedReimbursement: totalReimbursement,
    claimId: isClean ? `CLM-2026-${Math.floor(10000 + Math.random() * 90000)}` : undefined
  };
}

export function autoFixBilledItems(
  items: BilledItem[],
  patient?: Patient,
  defaultPrimaryDx: string = 'Z00.00'
): BilledItem[] {
  const cliaCodes = ['81003', '81002', '87426', '87804', '87880', '83036', '85610', '82274'];
  const emCodes = ['99202', '99203', '99204', '99205', '99211', '99212', '99213', '99214', '99215', '99381', '99382', '99383', '99384', '99385', '99386', '99387', '99391', '99392', '99393', '99394', '99395', '99396', '99397', 'G0402', 'G0438', 'G0439'];
  const hasEMCode = items.some(item => emCodes.includes(item.cptCode));

  let fixedItems = items.map(item => {
    let newItem = { ...item, linkedIcd10s: [...item.linkedIcd10s] };

    // Fix Medical Necessity violations against cmsPolicyDatabase
    const policy = cmsPolicyDatabase[newItem.cptCode];
    if (policy) {
      const validIcds = newItem.linkedIcd10s.filter(icdCode => {
        const cleanIcd = icdCode.trim().toUpperCase();
        return policy.allowedPrefixes.some(prefix => {
          const cleanPrefix = prefix.trim().toUpperCase();
          return cleanIcd === cleanPrefix || cleanIcd.startsWith(cleanPrefix) || cleanPrefix.startsWith(cleanIcd);
        });
      });

      if (validIcds.length > 0) {
        newItem.linkedIcd10s = validIcds;
      } else {
        // If all linked ICDs were non-covered, replace with the primary policy-approved diagnosis
        newItem.linkedIcd10s = [policy.allowedPrefixes[0]];
      }
    }

    // Fix Rule 1: Link default Dx if empty
    if (!newItem.linkedIcd10s || newItem.linkedIcd10s.length === 0) {
      if (newItem.cptCode === 'G0538') {
        newItem.linkedIcd10s.push('Z13.6');
      } else {
        newItem.linkedIcd10s.push(defaultPrimaryDx);
      }
    }

    // Fix Rule 2: Add QW to CLIA tests
    if (cliaCodes.includes(newItem.cptCode)) {
      const mods = newItem.modifier ? newItem.modifier.split(/[\s,]+/) : [];
      if (!mods.includes('QW')) {
        mods.push('QW');
        newItem.modifier = mods.filter(Boolean).join(', ');
      }
    }

    // Fix Rule 3: Add 59 modifier to procedures billed alongside E&M
    if (['93000', '93005', '94010', '36415', '96372'].includes(newItem.cptCode) && hasEMCode) {
      const mods = newItem.modifier ? newItem.modifier.split(/[\s,]+/) : [];
      if (!mods.includes('59') && !mods.includes('25')) {
        mods.push('59');
        newItem.modifier = mods.filter(Boolean).join(', ');
      }
    }

    return newItem;
  });

  // Fix After Hours 99051
  if (patient && patient.appointmentTime) {
    const timeStr = patient.appointmentTime.toUpperCase();
    const isAfterHours = timeStr.includes('5:30') || timeStr.includes('6:') || timeStr.includes('7:') || timeStr.includes('8:') || timeStr.includes('SAT') || timeStr.includes('SUN') || timeStr.startsWith('08:') || timeStr.startsWith('8:');
    if (isAfterHours && !fixedItems.some(b => b.cptCode === '99051')) {
      const primaryDx = fixedItems[0]?.linkedIcd10s[0] || 'Z00.00';
      fixedItems.push({
        id: `auto-99051-${Date.now()}`,
        cptCode: '99051',
        description: 'SERVICE PROVIDED IN OFFICE DURING EVENING/WEEKEND HOURS',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 40,
        linkedIcd10s: [primaryDx]
      });
    }
  }

  // Fix Unperformed / Pending / RTO / Sent Out / Sent to Lab Test Rule & Add missing Completed tests
  if (patient && patient.clinicalTests) {
    const invalidCptCodes = patient.clinicalTests
      .filter(t => ['RTO', 'Pending', 'Unable to Void', 'Declined', 'Sent Out', 'Sent to Lab'].includes(t.status))
      .map(t => t.cptCode.toUpperCase());

    fixedItems = fixedItems.filter(item => !invalidCptCodes.includes(item.cptCode.toUpperCase()));

    const primaryDx = fixedItems[0]?.linkedIcd10s[0] || 'Z00.00';
    const completedTests = patient.clinicalTests.filter(t => t.status === 'Completed');
    completedTests.forEach(test => {
      if (!fixedItems.some(b => b.cptCode.toUpperCase() === test.cptCode.toUpperCase())) {
        const isClia = cliaCodes.includes(test.cptCode);
        fixedItems.push({
          id: `auto-${test.cptCode.toLowerCase()}-${Date.now()}`,
          cptCode: test.cptCode,
          description: test.testName.toUpperCase(),
          modifier: isClia ? 'QW' : '',
          pos: '11',
          units: 1,
          fee: 35,
          linkedIcd10s: [primaryDx]
        });
      }
    });
  }

  // Fix Quality codes for Age >= 60
  if (patient && patient.age >= 60) {
    const primaryDx = fixedItems[0]?.linkedIcd10s[0] || 'Z00.00';

    if (!fixedItems.some(b => ['1160F', '1159F', 'G8427'].includes(b.cptCode))) {
      fixedItems.push({
        id: `auto-1160f-${Date.now()}`,
        cptCode: '1160F',
        description: 'RVW MEDS BY RX/DR IN RCRD',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [primaryDx]
      });
    }

    const painCode = (patient.vitals.hasPain || patient.vitals.painAssessmentState === 'pain') ? '1125F' : '1126F';
    if (!fixedItems.some(b => ['1125F', '1126F'].includes(b.cptCode))) {
      fixedItems.push({
        id: `auto-pain-${Date.now()}`,
        cptCode: painCode,
        description: (patient.vitals.hasPain || patient.vitals.painAssessmentState === 'pain') ? 'AMNT PAIN NOTED PRSNT' : 'AMNT PAIN NOTED NONE PRSNT',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [primaryDx]
      });
    }
  }

  // Fix Blood Pressure Quality CPTs if I10 present
  const allIcds = Array.from(new Set(fixedItems.flatMap(i => i.linkedIcd10s || [])));
  if (allIcds.includes('I10')) {
    if (!fixedItems.some(b => b.cptCode === '2000F')) {
      fixedItems.push({
        id: `auto-2000f-${Date.now()}`,
        cptCode: '2000F',
        description: 'BLOOD PRESSURE MEASURED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }

    if (patient) {
      const sys = patient.vitals.bpSystolic;
      const dia = patient.vitals.bpDiastolic;

      const sysCode = sys >= 140 ? '3077F' : sys >= 130 ? '3075F' : '3074F';
      const diaCode = dia >= 90 ? '3080F' : dia >= 80 ? '3079F' : '3078F';

      if (!fixedItems.some(b => ['3074F', '3075F', '3077F'].includes(b.cptCode))) {
        fixedItems.push({
          id: `auto-sys-${Date.now()}`,
          cptCode: sysCode,
          description: `SYST BP RECORDED (${sys} mmHg)`,
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: ['I10']
        });
      }

      if (!fixedItems.some(b => ['3078F', '3079F', '3080F'].includes(b.cptCode))) {
        fixedItems.push({
          id: `auto-dia-${Date.now()}`,
          cptCode: diaCode,
          description: `DIAST BP RECORDED (${dia} mmHg)`,
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: ['I10']
        });
      }
    }
  }

  // Fix FOBT Medicare vs Commercial codes
  if (patient) {
    const isMedicare = patient.primaryInsurance?.type === 'Medicare' || patient.age >= 65;
    fixedItems = fixedItems.map(item => {
      if (isMedicare && item.cptCode === '82274') {
        return {
          ...item,
          cptCode: 'G0328',
          description: 'COLOREC CA SCR; FOB TST IMMUNO 1-3'
        };
      }
      if (!isMedicare && (item.cptCode === 'G0328' || item.cptCode === 'G0327')) {
        return {
          ...item,
          cptCode: '82274',
          description: 'ASSAY OF FECAL HEMOGLOBIN IMMUNOCAP'
        };
      }
      return item;
    });
  }

  // Fix Modifier -25 Placement (Move -25 from Preventive to Sick E/M)
  const preventiveCodesList = ['G0402', 'G0438', 'G0439', '99381', '99382', '99383', '99384', '99385', '99386', '99387', '99391', '99392', '99393', '99394', '99395', '99396', '99397'];
  const sickEmCodesList = ['99202', '99203', '99204', '99205', '99211', '99212', '99213', '99214', '99215'];
  const hasPreventive = fixedItems.some(b => preventiveCodesList.includes(b.cptCode));
  const hasSickEm = fixedItems.some(b => sickEmCodesList.includes(b.cptCode));

  if (hasPreventive && hasSickEm) {
    fixedItems = fixedItems.map(item => {
      if (preventiveCodesList.includes(item.cptCode)) {
        const mods = (item.modifier || '').split(/[\s,]+/).filter(m => m && m !== '25');
        return { ...item, modifier: mods.join(', ') };
      }
      if (sickEmCodesList.includes(item.cptCode)) {
        const mods = (item.modifier || '').split(/[\s,]+/).filter(Boolean);
        if (!mods.includes('25')) mods.push('25');
        return { ...item, modifier: mods.join(', ') };
      }
      return item;
    });
  }

  // Fix G0538 linkage (must link to E78.2 / E78.5, not Z00)
  fixedItems = fixedItems.map(item => {
    if (item.cptCode === 'G0538') {
      const activeDx = item.linkedIcd10s.filter(dx => !dx.startsWith('Z00'));
      if (activeDx.length === 0) activeDx.push('E78.2');
      return { ...item, linkedIcd10s: activeDx };
    }
    return item;
  });

  // Fix AWV / CPE 1170F and 1101F quality tracking codes
  const hasSubsequent = fixedItems.some(b => ['G0439', '99395', '99396', '99397'].includes(b.cptCode));
  if (hasSubsequent) {
    const primaryDx = fixedItems[0]?.linkedIcd10s[0] || 'Z00.00';
    if (!fixedItems.some(b => b.cptCode === '1101F')) {
      fixedItems.push({
        id: `auto-1101f-${Date.now()}`,
        cptCode: '1101F',
        description: 'PATIENT RISK ASSESSMENT COMPLETED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [primaryDx]
      });
    }
    if (!fixedItems.some(b => b.cptCode === '1170F')) {
      fixedItems.push({
        id: `auto-1170f-${Date.now()}`,
        cptCode: '1170F',
        description: 'FUNCTIONAL STATUS ASSESSED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [primaryDx]
      });
    }
  }

  // Fix Spirometry 3023F quality code
  if (fixedItems.some(b => b.cptCode === '94010') && !fixedItems.some(b => b.cptCode === '3023F')) {
    const primaryDx = fixedItems.find(b => b.cptCode === '94010')?.linkedIcd10s[0] || 'Z00.00';
    fixedItems.push({
      id: `auto-3023f-${Date.now()}`,
      cptCode: '3023F',
      description: 'SPIROMETRY RESULTS DOCUMENTED AND REVIEWED',
      modifier: '',
      pos: '11',
      units: 1,
      fee: 0,
      linkedIcd10s: [primaryDx]
    });
  }

  // Fix FOBT 3017F quality code
  if (fixedItems.some(b => ['G0328', 'G0327', '82274'].includes(b.cptCode)) && !fixedItems.some(b => b.cptCode === '3017F')) {
    const primaryDx = fixedItems[0]?.linkedIcd10s[0] || 'Z00.00';
    fixedItems.push({
      id: `auto-3017f-${Date.now()}`,
      cptCode: '3017F',
      description: 'COLORECTAL CANCER SCREENING RESULTS DOCUMENTED',
      modifier: '',
      pos: '11',
      units: 1,
      fee: 0,
      linkedIcd10s: [primaryDx]
    });
  }

  // Fix Smoking Cessation CPT and Quality Codes if documented or present on patient
  const smokingData = patient?.smokingCessation;
  const isSmokingScenarioA = smokingData?.scenario === 'A' || 
    /greater than 3 minutes up to 10 minutes/i.test(patient?.soapNote?.plan || '') ||
    (!smokingData && (patient?.soapNote?.assessment?.includes('F17.200') || false));
  const isSmokingScenarioB = smokingData?.scenario === 'B' || 
    /greater than 10 minutes/i.test(patient?.soapNote?.plan || '') ||
    (!smokingData && (patient?.soapNote?.assessment?.includes('F17.210') || false));

  if (isSmokingScenarioA) {
    const smokingIcd = 'F17.200';
    if (!fixedItems.some(b => b.cptCode === '99406')) {
      fixedItems.push({
        id: `auto-99406-${Date.now()}`,
        cptCode: '99406',
        description: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTERMEDIATE 3-10 MIN',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 35.00,
        linkedIcd10s: [smokingIcd]
      });
    }
    if (!fixedItems.some(b => b.cptCode === '4000F')) {
      fixedItems.push({
        id: `auto-4000f-${Date.now()}`,
        cptCode: '4000F',
        description: 'TOBACCO USE CESSATION INTERVENTION, COUNSELING',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [smokingIcd]
      });
    }
    if (!fixedItems.some(b => b.cptCode === '1034F')) {
      fixedItems.push({
        id: `auto-1034f-${Date.now()}`,
        cptCode: '1034F',
        description: 'CURRENT TOBACCO SMOKER SCREENED (INTERMEDIATE)',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [smokingIcd]
      });
    }
  } else if (isSmokingScenarioB) {
    const smokingIcd = 'F17.210';
    if (!fixedItems.some(b => b.cptCode === '99407')) {
      fixedItems.push({
        id: `auto-99407-${Date.now()}`,
        cptCode: '99407',
        description: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTENSIVE >10 MIN',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 65.00,
        linkedIcd10s: [smokingIcd]
      });
    }
    if (!fixedItems.some(b => b.cptCode === '4004F')) {
      fixedItems.push({
        id: `auto-4004f-${Date.now()}`,
        cptCode: '4004F',
        description: 'TOBACCO USE CESSATION INTERVENTION, PHARMACOTHERAPY PRESCRIBED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [smokingIcd]
      });
    }
    if (!fixedItems.some(b => b.cptCode === '1036F')) {
      fixedItems.push({
        id: `auto-1036f-${Date.now()}`,
        cptCode: '1036F',
        description: 'CURRENT TOBACCO SMOKER SCREENED (INTENSIVE)',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [smokingIcd]
      });
    }
  }

  return fixedItems;
}

