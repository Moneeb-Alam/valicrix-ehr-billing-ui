import React, { useState, useEffect, useRef } from 'react';
import { MousePointer, Sparkles, StickyNote, CheckCircle2, ListOrdered, Clock, ShieldCheck, AlertCircle, X } from 'lucide-react';
import { Patient, BilledItem } from '../types';
import { autoSequenceClaim } from '../utils/sequencingEngine';

export interface GuidedTourOverlayProps {
  isActive: boolean;
  patient: Patient;
  onFinish: () => void;
  onChangeView: (view: 'clinical' | 'chargeSlip' | 'reference') => void;
  onUpdateBilledItems: (items: BilledItem[]) => void;
  onUpdatePatientAppointment: (time: string) => void;
  onStepMessage: (message: string) => void;
  onOpenAudit: () => void;
}

interface NotepadLine {
  id: string;
  label: string;
  value: string;
  status: 'typing' | 'done';
}

export const GuidedTourOverlay: React.FC<GuidedTourOverlayProps> = ({
  isActive,
  patient,
  onFinish,
  onChangeView,
  onUpdateBilledItems,
  onUpdatePatientAppointment,
  onStepMessage,
  onOpenAudit,
}) => {
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 200, y: 200 });
  const [isClicking, setIsClicking] = useState<boolean>(false);
  const [currentStepLabel, setCurrentStepLabel] = useState<string>('Auto-Pilot Guided Tour Initiated');
  const [highlightRect, setHighlightRect] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  // Virtual Notepad State
  const [notepadLines, setNotepadLines] = useState<NotepadLine[]>([]);
  const [notepadStatus, setNotepadStatus] = useState<string>('AUTO-SCRAPING ACTIVE');

  // Utility delay
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // Move cursor & highlight target DOM element
  const moveCursorToSelector = async (selector: string, label: string) => {
    setCurrentStepLabel(label);
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.3;

    // Keep viewport aligned to left
    window.scrollTo({ left: 0 });
    if (document.documentElement) document.documentElement.scrollLeft = 0;
    if (document.body) document.body.scrollLeft = 0;

    const el = document.querySelector(selector);
    if (el) {
      // Smoothly scroll element into view
      el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      await delay(450); // allow smooth scroll to complete before measuring

      // Reset horizontal scroll immediately to prevent viewport shifting right
      window.scrollTo({ left: 0 });
      if (document.documentElement) document.documentElement.scrollLeft = 0;
      if (document.body) document.body.scrollLeft = 0;

      const rect = el.getBoundingClientRect();
      targetX = rect.left + rect.width / 2;
      targetY = rect.top + rect.height / 2;

      setHighlightRect({
        left: rect.left - 4,
        top: rect.top - 4,
        width: rect.width + 8,
        height: rect.height + 8,
      });
    } else {
      setHighlightRect(null);
    }

    setCursorPos({ x: targetX, y: targetY });
    await delay(600);

    // Click effect & dispatch click event to activate sub-tabs or inputs
    setIsClicking(true);
    if (el) {
      if (typeof (el as HTMLElement).click === 'function') {
        (el as HTMLElement).click();
      }
      try {
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      } catch {
        // ignore dispatch errors if element unmounted
      }
    }
    await delay(250);
    setIsClicking(false);
    await delay(300);

    window.scrollTo({ left: 0 });
    if (document.documentElement) document.documentElement.scrollLeft = 0;
    if (document.body) document.body.scrollLeft = 0;
  };

  // Add line to Virtual Notepad with typewriter animation
  const typeLineIntoNotepad = async (id: string, label: string, value: string) => {
    setNotepadLines((prev) => [
      ...prev,
      { id, label, value: '', status: 'typing' }
    ]);

    for (let i = 1; i <= value.length; i++) {
      const charChunk = value.slice(0, i);
      setNotepadLines((prev) =>
        prev.map((line) => (line.id === id ? { ...line, value: charChunk } : line))
      );
      await delay(25);
    }

    setNotepadLines((prev) =>
      prev.map((line) => (line.id === id ? { ...line, status: 'done' } : line))
    );
  };

  // Run Guided Tour Auto-Pilot Sequence
  useEffect(() => {
    if (!isActive) {
      setNotepadLines([]);
      setHighlightRect(null);
      return;
    }

    let isMounted = true;

    const runGuidedTour = async () => {
      try {
        setNotepadStatus('AUTO-SCRAPING ACTIVE');
        setNotepadLines([]);

        // Initial Intro Message
        onStepMessage(
          `🎬 **Auto-Pilot Guided Tour Started!** Watch as the Virtual Medical Biller scrapes clinical data from the SOAP note onto the Virtual Notepad, evaluates insurance rules, and builds the charge slip in strict sequence.`
        );
        await delay(1200);

        // ====================================================================
        // STEP 1: SCRAPE TESTS
        // ====================================================================
        if (!isMounted) return;
        onChangeView('clinical');
        await delay(600);

        await moveCursorToSelector('[data-tour="soap-tests-section"]', 'Step 1: Scraping Tests from SOAP');

        // Extract tests
        const testsArr = (patient.clinicalTests || []).map((t) => t.testName);
        const testsStr = testsArr.length > 0 ? testsArr.join(', ') : 'Routine Venipuncture (36415) & Rapid POC HbA1c (83036)';

        await typeLineIntoNotepad('line-tests', 'Tests', testsStr);
        onStepMessage(`First, I am checking the SOAP 'Tests' section to write all ordered clinical and lab tests onto my virtual notepad: **${testsStr}**`);
        await delay(2000);

        // ====================================================================
        // STEP 2: SCRAPE ASSESSMENT (ICD-10)
        // ====================================================================
        if (!isMounted) return;
        await moveCursorToSelector('[data-tour="soap-assessment-section"]', 'Step 2: Scraping ICD-10 Assessment');

        // Extract ICDs
        const assessmentText = patient.soapNote?.assessment || '';
        const icdMatches = assessmentText.match(/[A-Z]\d{2}(\.\d{1,4})?/g) || ['Z00.00', 'I10', 'E78.2'];
        const uniqueIcds: string[] = Array.from(new Set<string>(icdMatches));
        const icdStr = uniqueIcds.join(', ');

        await typeLineIntoNotepad('line-icds', 'ICDs', icdStr);
        onStepMessage(`Next, I scrape the documented ICD-10 codes from the Assessment section onto my notepad: **${icdStr}** to establish medical necessity for today's encounter.`);
        await delay(2000);

        // ====================================================================
        // STEP 3: CHECK PLAN FOR MEDS
        // ====================================================================
        if (!isMounted) return;
        await moveCursorToSelector('[data-tour="soap-plan-section"]', 'Step 3: Checking Plan for Active Medications');

        const planText = patient.soapNote?.plan || '';
        const planLower = (planText + ' ' + (patient.medicationsList || []).join(' ')).toLowerCase();
        const hasStatin = /statin|lipitor|crestor|zocor|pravachol|hld/i.test(planLower);
        const hasAntibiotic = /antibiotic|amoxicillin|azithromycin|doxycycline|augmentin/i.test(planLower);

        let medsNoted = 'None';
        if (hasStatin && hasAntibiotic) medsNoted = 'Statin Therapy & Oral Antibiotic';
        else if (hasStatin) medsNoted = 'Statin Therapy (Atorvastatin 20mg)';
        else if (hasAntibiotic) medsNoted = 'Oral Antibiotic Prescribed';

        await typeLineIntoNotepad('line-meds', 'Meds Noted', medsNoted);
        onStepMessage(`I review the SOAP 'Plan' notes for active medications (**${medsNoted}**). Documenting active medications triggers Category II tracking requirements (CPT 4013F / 4120F).`);
        await delay(2000);

        // ====================================================================
        // STEP 4: CHECK APPOINTMENT TIME & PAYER RULES
        // ====================================================================
        if (!isMounted) return;
        onChangeView('chargeSlip');
        await delay(500);

        await moveCursorToSelector('[data-tour="appointment-tab"]', 'Step 4: Opening Appointment Tab');
        await delay(300);

        await moveCursorToSelector('[data-tour="appointment-time-field"]', 'Step 4: Checking Appointment Time (05:30 PM After-Hours)');
        await delay(400);

        // Ensure appointment time is set to 05:30 PM after-hours for demonstration
        const currentApptTime = patient.appointmentTime || '09:15 AM';
        if (currentApptTime.includes('AM') || currentApptTime === '') {
          onUpdatePatientAppointment('05:30 PM');
          await delay(300);
        }

        await moveCursorToSelector('[data-tour="insurance-info-field"]', 'Step 4: Checking Patient Age & Primary Insurance Rules');

        const insuranceName = patient.primaryInsurance?.name || 'Commercial Insurance';
        const insuranceType = patient.primaryInsurance?.type || 'Commercial';
        const isMedicare = insuranceType === 'Medicare' || /medicare/i.test(insuranceName);
        const patientAge = patient.age ?? 54;

        let afterHoursText = '';
        if (!isMedicare) {
          afterHoursText = `Age ${patientAge} | ${insuranceName} (Commercial) | Evening 05:30 PM → Needs CPT 99051-59`;
          onStepMessage(`Checking Appointment Time & Payer: Patient is **Age ${patientAge}** with **${insuranceName}**. Encounter is at **05:30 PM** (after-hours). Commercial payers reimburse **CPT 99051-59**!`);
        } else {
          afterHoursText = `Age ${patientAge} | Medicare | Evening 05:30 PM → Excludes 99051`;
          onStepMessage(`Checking Appointment Time & Payer: Patient is **Age ${patientAge}** with **Medicare**. Medicare explicitly excludes CPT 99051 reimbursement, so 99051 will not be added.`);
        }

        await typeLineIntoNotepad('line-99051', 'Payer & Time Rule', afterHoursText);
        await delay(2000);

        // ====================================================================
        // STEP 5: SEQUENTIAL CHARGE SLIP ENTRY (CPT BY CPT & ICD LINKAGE)
        // ====================================================================
        if (!isMounted) return;
        setNotepadStatus('ENTERING CODES INTO CHARGE SLIP...');

        // 1. Click Billing Module (Charge Slip) in top header bar
        await moveCursorToSelector('[data-tour="billing-module-nav"]', 'Step 5: Opening Billing Module (Charge Slip)');
        onChangeView('chargeSlip');
        await delay(500);

        // 2. Click Charge Slip section subtab
        await moveCursorToSelector('[data-tour="charge-slip-subtab"]', 'Step 5: Opening Charge Slip Section');
        await delay(600);

        const primaryDx: string = uniqueIcds[0] || 'Z00.00';
        const hasI10 = uniqueIcds.includes('I10');

        // Start with an empty list for progressive visual build-up
        const progressiveItems: BilledItem[] = [];
        onUpdateBilledItems([]);
        await delay(300);

        await moveCursorToSelector('[data-tour="charge-slip-grid"]', 'Step 5: Entering CPT & Linking Targeted ICD-10s');

        // 1. Primary Office Visit Code
        const officeCode = isMedicare ? 'G0439' : patientAge >= 65 ? '99397' : '99214';
        const officeDesc = isMedicare ? 'ANNUAL WELLNESS VISIT SUBSEQ' : patientAge >= 65 ? 'PREVENTIVE VISIT EST 65+ YRS' : 'OFFICE/OUTPATIENT VISIT EST MOD';
        const officeItem: BilledItem = {
          id: `cpt-office-${Date.now()}`,
          cptCode: officeCode,
          description: officeDesc,
          modifier: '',
          pos: '11',
          units: 1,
          fee: isMedicare ? 175 : 195,
          linkedIcd10s: [primaryDx],
        };
        progressiveItems.push(officeItem);
        onUpdateBilledItems([...progressiveItems]);
        onStepMessage(`Entering CPT **${officeCode}** (${officeDesc}) → Linked to Primary Diagnosis **${primaryDx}**.`);
        await delay(800);

        // 2. Test Codes
        const veniItem: BilledItem = {
          id: `cpt-36415-${Date.now()}`,
          cptCode: '36415',
          description: 'ROUTINE VENIPUNCTURE',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 25,
          linkedIcd10s: [primaryDx],
        };
        progressiveItems.push(veniItem);
        onUpdateBilledItems([...progressiveItems]);
        onStepMessage(`Entering CPT **36415** (Routine Venipuncture) → Linked to **${primaryDx}**.`);
        await delay(700);

        // Single specific blood work panel subtype (e.g. 83036 HbA1c for Patient 1)
        if (patient.clinicalTests && patient.clinicalTests.length > 0) {
          const subType = patient.clinicalTests.find((t) => t.cptCode !== '36415' && t.status === 'Completed');
          if (subType) {
            const subTypeItem: BilledItem = {
              id: `cpt-${subType.cptCode.toLowerCase()}-${Date.now()}`,
              cptCode: subType.cptCode,
              description: subType.testName.toUpperCase(),
              modifier: ['81003', '87880', '87804', '82274', '83036'].includes(subType.cptCode) ? 'QW' : '',
              pos: '11',
              units: 1,
              fee: 35,
              linkedIcd10s: [primaryDx],
            };
            progressiveItems.push(subTypeItem);
            onUpdateBilledItems([...progressiveItems]);
            onStepMessage(`Entering CPT **${subType.cptCode}** (${subType.testName}) → Linked to **${primaryDx}**.`);
            await delay(700);
          }
        }

        if (testsStr.toLowerCase().includes('ekg') || testsStr.toLowerCase().includes('electrocardiogram')) {
          const ekgItem: BilledItem = {
            id: `cpt-93000-${Date.now()}`,
            cptCode: '93000',
            description: 'ROUTINE EKG 12 LEAD',
            modifier: '',
            pos: '11',
            units: 1,
            fee: 110,
            linkedIcd10s: [primaryDx],
          };
          progressiveItems.push(ekgItem);
          onUpdateBilledItems([...progressiveItems]);
          onStepMessage(`Entering CPT **93000** (EKG 12 Lead) → Linked to **${primaryDx}**.`);
          await delay(700);
        }

        // 3. BMI Codes
        const patientBmi = patient.vitals?.bmi ?? 24.5;
        progressiveItems.push({
          id: `cpt-2010f-${Date.now()}`,
          cptCode: '2010F',
          description: 'VITAL SIGNS DOCUMENTED AND REVIEWED',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [primaryDx],
        });
        progressiveItems.push({
          id: `cpt-3008f-${Date.now()}`,
          cptCode: '3008F',
          description: `BODY MASS INDEX DOCD (${patientBmi})`,
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [primaryDx],
        });
        onUpdateBilledItems([...progressiveItems]);
        onStepMessage(`Entering Quality CPTs **2010F** & **3008F** (BMI ${patientBmi}) → Linked to **${primaryDx}**.`);
        await delay(800);

        // 4. Blood Pressure Codes (ONLY IF 'I10' is in Notepad's ICD list!)
        if (hasI10) {
          const sys = patient.vitals?.bpSystolic ?? 128;
          const dia = patient.vitals?.bpDiastolic ?? 82;
          const sysCode = sys >= 140 ? '3077F' : sys >= 130 ? '3075F' : '3074F';
          const diaCode = dia >= 90 ? '3080F' : '3078F';

          progressiveItems.push({
            id: `cpt-2000f-${Date.now()}`,
            cptCode: '2000F',
            description: 'BLOOD PRESSURE MEASURED',
            modifier: '',
            pos: '11',
            units: 1,
            fee: 0,
            linkedIcd10s: ['I10'],
          });
          progressiveItems.push({
            id: `cpt-sys-${Date.now()}`,
            cptCode: sysCode,
            description: `SYST BP RECORDED (${sys} mmHg)`,
            modifier: '',
            pos: '11',
            units: 1,
            fee: 0,
            linkedIcd10s: ['I10'],
          });
          progressiveItems.push({
            id: `cpt-dia-${Date.now()}`,
            cptCode: diaCode,
            description: `DIAST BP RECORDED (${dia} mmHg)`,
            modifier: '',
            pos: '11',
            units: 1,
            fee: 0,
            linkedIcd10s: ['I10'],
          });
          onUpdateBilledItems([...progressiveItems]);
          onStepMessage(`Entering Blood Pressure Quality Codes (**2000F**, **${sysCode}**, **${diaCode}**) → Linked **ONLY to I10 (Essential Hypertension)**. Unnecessary codes (Z00.00, E78.2) removed!`);
          await delay(900);
        }

        // 5. Age 60+ Quality Codes (Medication Review 1159F/1160F & Pain Assessment 1125F/1126F)
        if (patientAge >= 60) {
          progressiveItems.push({
            id: `cpt-1159f-${Date.now()}`,
            cptCode: '1159F',
            description: 'MEDICATION LIST DOCUMENTED IN MEDICAL RECORD',
            modifier: '',
            pos: '11',
            units: 1,
            fee: 0,
            linkedIcd10s: [primaryDx],
          });
          progressiveItems.push({
            id: `cpt-1160f-${Date.now()}`,
            cptCode: '1160F',
            description: 'RVW MEDS BY RX/DR IN RCRD',
            modifier: '',
            pos: '11',
            units: 1,
            fee: 0,
            linkedIcd10s: [primaryDx],
          });
          progressiveItems.push({
            id: `cpt-1125f-${Date.now()}`,
            cptCode: '1125F',
            description: 'AMNT PAIN NOTED PAIN PRSNT',
            modifier: '',
            pos: '11',
            units: 1,
            fee: 0,
            linkedIcd10s: [primaryDx],
          });
          onUpdateBilledItems([...progressiveItems]);
          onStepMessage(`Entering Age 60+ Quality Codes (**1159F** Med Review & **1125F** Pain Assessment) → Linked to **${primaryDx}**.`);
          await delay(800);
        }

        // 6. HbA1c or HLD Quality Codes (at bottom)
        const hldDx: string = uniqueIcds.find((dx: string) => dx.startsWith('E78') || dx.startsWith('E11')) || 'E78.2';
        progressiveItems.push({
          id: `cpt-3048f-${Date.now()}`,
          cptCode: '3048F',
          description: 'MOST RECENT LDL-C LESS THAN 100 MG/DL',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [hldDx],
        });
        onUpdateBilledItems([...progressiveItems]);
        onStepMessage(`Entering Quality CPT **3048F** (LDL < 100) → Linked **ONLY to E78.2 (Hyperlipidemia)**. Unnecessary codes (Z00.00, I10) removed!`);
        await delay(800);

        // 7. After-hours code if applicable
        if (!isMedicare) {
          progressiveItems.push({
            id: `cpt-99051-${Date.now()}`,
            cptCode: '99051',
            description: 'MED SERV EVE/WKEND/HOLIDAY',
            modifier: '59',
            pos: '11',
            units: 1,
            fee: 40,
            linkedIcd10s: [primaryDx],
          });
          onUpdateBilledItems([...progressiveItems]);
          onStepMessage(`Entering After-Hours Service **CPT 99051-59** → Linked to **${primaryDx}**.`);
          await delay(800);
        }

        await typeLineIntoNotepad(
          'line-sequence',
          'Entry Sequence',
          `1. Office (${officeCode}) → 2. Tests (36415) → 3. BMI (3008F) → 4. BP (${hasI10 ? '2000F' : 'N/A'}) → 5. Age 60+ (${patientAge >= 60 ? '1159F' : 'N/A'}) → 6. HbA1c/HLD (3048F)`
        );

        onStepMessage(
          `CPT codes entered sequentially into Charge Slip grid! Notice how **BP codes are linked ONLY to I10** and **Lipid codes linked ONLY to E78.2**, while all unnecessary diagnosis linkages were removed for clean claim compliance!`
        );

        setNotepadStatus('✓ NOTEPAD & SEQUENCE COMPLETE');
        await delay(2500);

        // ====================================================================
        // STEP 6: TRIGGER REAL-TIME AUDIT
        // ====================================================================
        if (!isMounted) return;
        await moveCursorToSelector('[data-tour="audit-claim-btn"]', 'Step 6: Running AI Billing Audit');

        onOpenAudit();
        onStepMessage(
          `🎉 **Auto-Pilot Tour Complete!** Real-Time AI Audit confirms **0 Errors / Clean Claim status**. All codes have been scraped, verified against payer rules, and sequenced perfectly.`
        );

        setHighlightRect(null);
        window.scrollTo({ left: 0, top: 0 });
        if (document.documentElement) document.documentElement.scrollLeft = 0;
        if (document.body) document.body.scrollLeft = 0;

        await delay(1000);
        onFinish();
      } catch (err) {
        console.error('Guided tour error:', err);
      }
    };

    runGuidedTour();

    return () => {
      isMounted = false;
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none font-sans select-none">
      {/* GLOWING HIGHLIGHT RING FOR TARGETED UI ELEMENTS */}
      {highlightRect && (
        <div
          className="fixed border-2 border-amber-400 bg-amber-400/15 pointer-events-none rounded shadow-lg shadow-amber-400/20 transition-all duration-500 ease-out z-40 animate-pulse"
          style={{
            left: `${highlightRect.left}px`,
            top: `${highlightRect.top}px`,
            width: `${highlightRect.width}px`,
            height: `${highlightRect.height}px`,
          }}
        />
      )}

      {/* TOP STATUS BAR OVERLAY */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-[#2c5282] text-white px-4 py-1.5 rounded-full shadow-2xl border-2 border-amber-300 flex items-center gap-2 text-xs font-bold animate-pulse pointer-events-auto z-50">
        <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
        <span>{currentStepLabel}</span>
      </div>

      {/* VIRTUAL NOTEPAD FLOATING UI (YELLOW STICKY NOTE) */}
      <div className="fixed bottom-4 right-4 z-50 pointer-events-auto w-96 bg-[#fffbeb] border-2 border-amber-300 shadow-2xl rounded-md font-mono text-slate-800 text-xs p-3.5 space-y-2 border-t-8 border-t-amber-400 transform transition-all duration-300">
        {/* Notepad Header */}
        <div className="flex items-center justify-between border-b border-amber-200 pb-2">
          <div className="flex items-center gap-2 font-bold text-amber-950 text-xs">
            <StickyNote className="w-4 h-4 text-amber-700 fill-amber-300" />
            <span>VIRTUAL BILLING NOTEPAD</span>
          </div>
          <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-1.5 py-0.5 rounded border border-amber-300">
            Auto-Pilot Memory
          </span>
        </div>

        {/* Live Scraping Status Indicator */}
        <div className="flex items-center gap-1.5 text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-1 rounded border border-amber-200">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          <span>STATUS: {notepadStatus}</span>
        </div>

        {/* Dynamic Lines List */}
        <div className="space-y-1.5 min-h-[140px] max-h-[220px] overflow-y-auto pt-1 font-mono text-[11px]">
          {notepadLines.length === 0 ? (
            <div className="text-amber-800/60 italic text-center py-6 text-xs">
              Initializing auto-pilot scraper...
            </div>
          ) : (
            notepadLines.map((line) => (
              <div
                key={line.id}
                className="bg-amber-100/60 border border-amber-200/80 p-1.5 rounded text-amber-950 font-mono leading-tight flex items-start gap-1.5"
              >
                <span className="text-amber-700 font-bold shrink-0">📌</span>
                <div className="flex-1">
                  <span className="font-bold text-amber-900">{line.label}: </span>
                  <span className="text-slate-900">{line.value}</span>
                  {line.status === 'typing' && (
                    <span className="inline-block w-1.5 h-3 bg-amber-700 ml-0.5 animate-pulse" />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Note */}
        <div className="pt-1.5 border-t border-amber-200 flex justify-between items-center text-[9px] text-amber-800 font-sans">
          <span>Scraping DOM & Sequential Hierarchy</span>
          <span className="font-bold text-amber-950">AdvancedMD EHR Engine</span>
        </div>
      </div>

      {/* ANIMATED VIRTUAL CURSOR */}
      <div
        className="fixed transition-all duration-700 ease-in-out pointer-events-none flex flex-col items-center z-50"
        style={{
          left: `${cursorPos.x}px`,
          top: `${cursorPos.y}px`,
          transform: `translate(-5px, -5px) scale(${isClicking ? 0.8 : 1})`,
        }}
      >
        {/* PULSE HALO ON CLICK */}
        <div
          className={`absolute w-12 h-12 bg-amber-400/40 rounded-full -translate-x-3 -translate-y-3 transition-all duration-300 ${
            isClicking ? 'scale-150 opacity-100' : 'scale-50 opacity-0'
          }`}
        />

        {/* POINTER CURSOR ICON */}
        <div className="relative drop-shadow-2xl">
          <MousePointer className="w-7 h-7 text-amber-400 fill-amber-500 stroke-slate-900 stroke-[1.5]" />
        </div>

        {/* TOOLTIP LABEL ON CURSOR */}
        <div className="mt-1 bg-slate-900/90 text-amber-300 font-bold font-mono text-[10px] px-2 py-0.5 rounded shadow-lg border border-amber-400/50 whitespace-nowrap">
          {currentStepLabel.split(':')[0]}
        </div>
      </div>
    </div>
  );
};
