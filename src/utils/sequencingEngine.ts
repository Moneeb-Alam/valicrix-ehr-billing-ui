import { BilledItem } from '../types';

/**
 * CPT SEQUENCING RULES (Sort top to bottom in this order):
 * 1. Preventive / Wellness Codes: 99381-99397 (Commercial) or G0438-G0439 (Medicare).
 * 2. Standard E/M & RVU Procedures: 99212-99215, 99051, 93000, 94010, 87426, 36415, 81003, etc.
 * 3. BMI & Reporting Codes: G8417-G8419, 3008F, G0147.
 * 4. BP Reporting Codes: 2000F, 3074F-3080F (3074F, 3075F, 3077F, 3078F, 3079F, 3080F, 2010F).
 * 5. Medication Review: 1159F, 1160F.
 * 6. Pain Assessment: 1125F, 1126F.
 * 7. Floating Reporting Codes: 3017F, 3023F, 3011F (Place just before injections).
 * 8. Injections & J-Codes: 96372, 90471, J-codes.
 * 9. Lab Result F-Codes (Absolute Bottom): HbA1c (3044F-3052F) and LDL Cholesterol (3048F-3050F).
 */
export function getCptPriority(cptCode: string): number {
  const code = cptCode.toUpperCase().trim();

  // 1. Preventive / Wellness Codes: 99381-99397 or G0438-G0439
  if (/^993(8[1-9]|9[0-7])$/.test(code) || /^G043[89]$/.test(code)) {
    return 1;
  }

  // 9. Lab Result F-Codes (Absolute Bottom): HbA1c (3044F-3052F) & LDL (3048F-3050F)
  if (['3044F', '3045F', '3046F', '3051F', '3052F', '3048F', '3049F', '3050F'].includes(code)) {
    return 9;
  }

  // 8. Injections & J-Codes: 96372, 90471, J-codes (starts with J)
  if (code.startsWith('J') || ['96372', '90471'].includes(code)) {
    return 8;
  }

  // 7. Floating Reporting Codes: 3017F, 3023F, 3011F, 4000F, 4004F, 1034F, 1036F
  if (['3017F', '3023F', '3011F', '4000F', '4004F', '1034F', '1036F'].includes(code)) {
    return 7;
  }

  // 6. Pain Assessment: 1125F, 1126F
  if (['1125F', '1126F'].includes(code)) {
    return 6;
  }

  // 5. Medication Review: 1159F, 1160F
  if (['1159F', '1160F'].includes(code)) {
    return 5;
  }

  // 4. BP Reporting Codes: 2000F, 2010F, 3074F-3080F
  if (code === '2000F' || code === '2010F' || /^30(7[4-9]|80)F$/.test(code)) {
    return 4;
  }

  // 3. BMI & Reporting Codes: G8417-G8419, 3008F, G0147
  if (['3008F', 'G8417', 'G8418', 'G8419', 'G0147'].includes(code)) {
    return 3;
  }

  // 2. Standard E/M & RVU Procedures (Default tier for standard CPTs)
  return 2;
}

/**
 * ICD-10 SEQUENCING RULES (Sort left to right inside EVERY CPT card):
 * 1. Mandatory Primary: Any code starting with "Z00" MUST be pushed to the 1st position (Index 0).
 * 2. T-Code Restriction: Any code starting with "T" CANNOT be in the 1st position. Push it to index 1 or later.
 * 3. Obesity Pairing: If "E66" (Obesity) is present, sort it so it appears relatively early in the sequence.
 * 4. Mandatory Last: Any code starting with "Z68" (BMI) MUST be pushed to the absolute last position in the array.
 */
export function autoSequenceIcds(icdList: string[]): string[] {
  if (!icdList || icdList.length <= 1) return [...icdList];

  const getIcdTier = (icd: string): number => {
    const clean = icd.toUpperCase().trim();
    if (clean.startsWith('Z00')) return 0;   // Tier 1: Mandatory Primary (Z00)
    if (clean.startsWith('E66')) return 20;  // Tier 3: Obesity Pairing
    if (clean.startsWith('T')) return 30;    // Tier 4: T-Code Restriction (non-primary)
    if (clean.startsWith('Z68')) return 100; // Tier 5: Mandatory Last (BMI Z68)
    return 10;                               // Tier 2: Standard symptom / clinical diagnosis
  };

  return [...icdList].sort((a, b) => {
    const tierA = getIcdTier(a);
    const tierB = getIcdTier(b);
    if (tierA !== tierB) {
      return tierA - tierB;
    }
    return a.localeCompare(b);
  });
}

/**
 * Automatically reorders the CPT cards AND the ICD-10 pills within those cards
 * based on strict medical coding hierarchy rules.
 * Preserves user-inputted modifiers, POS, units, and fee schedules cleanly.
 */
export function autoSequenceClaim(billedItems: BilledItem[]): BilledItem[] {
  if (!billedItems || billedItems.length === 0) return [];

  // Sort CPT items top to bottom by priority tier
  const sortedItems = [...billedItems].sort((a, b) => {
    const prioA = getCptPriority(a.cptCode);
    const prioB = getCptPriority(b.cptCode);
    if (prioA !== prioB) {
      return prioA - prioB;
    }
    return 0; // Maintain relative user order within the same priority tier
  });

  // Sort linked ICD-10 pills left to right inside EVERY CPT card
  return sortedItems.map((item) => ({
    ...item,
    linkedIcd10s: autoSequenceIcds(item.linkedIcd10s)
  }));
}
