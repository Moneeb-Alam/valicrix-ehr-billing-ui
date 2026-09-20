import React, { useState } from 'react';
import { SOAPNote, ClinicalTestOrder, TestStatus } from '../types';
import { FileText, Sparkles, Check, Clock, ChevronDown, Copy, AlertTriangle, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { ICD10_CODES } from '../data/codes';

interface SOAPModuleProps {
  soapNote: SOAPNote;
  onChange: (updatedNote: SOAPNote) => void;
  patientName: string;
  clinicalTests?: ClinicalTestOrder[];
  onUpdateTestStatus?: (testId: string, newStatus: TestStatus) => void;
}

export const SOAPModule: React.FC<SOAPModuleProps> = ({
  soapNote,
  onChange,
  patientName,
  clinicalTests = [],
  onUpdateTestStatus
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'subjective' | 'objective' | 'tests' | 'assessment' | 'plan'>('all');
  const [showMacros, setShowMacros] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Helper to reformat any numbered/parenthesized ICD-10 lines to "CODE Description"
  const formatAssessmentIcdList = (text: string): string => {
    return text
      .split('\n')
      .map((line) => {
        const trimmed = line.trim();
        if (!trimmed) return trimmed;
        // Check for format: "1. Description (CODE)" or "1. Description (CODE - Extra notes)"
        const parenMatch = trimmed.match(/^(?:\d+[\.\)]\s*|-+\s*|\*\s*)?(.*?)\s*\(([A-Z]\d{2}(?:\.\d{1,4})?)[^)]*\)\.?$/i);
        if (parenMatch) {
          const desc = parenMatch[1].trim();
          const code = parenMatch[2].toUpperCase();
          return `${code} ${desc}`;
        }
        // Check if code was already first but has numbered prefix e.g. "1. E78.2 Description"
        const numCodeMatch = trimmed.match(/^(?:\d+[\.\)]\s*|-+\s*|\*\s*)([A-Z]\d{2}(?:\.\d{1,4})?)\s+(.*)$/i);
        if (numCodeMatch) {
          return `${numCodeMatch[1].toUpperCase()} ${numCodeMatch[2].trim()}`;
        }
        return trimmed;
      })
      .join('\n');
  };

  // Extract clean unbulleted lines for tests
  const getCleanTestsText = (): string => {
    if (soapNote.tests !== undefined) {
      return soapNote.tests;
    }
    return clinicalTests.map(t => t.testName).join('\n');
  };

  const currentTestsText = getCleanTestsText();

  const handleFieldChange = (field: keyof SOAPNote, value: string) => {
    const updated = {
      ...soapNote,
      [field]: value,
      lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' Today'
    };
    onChange(updated);
  };

  const insertMacro = (type: 'normal' | 'dm2' | 'htn' | 'flu') => {
    let updated = { ...soapNote };
    if (type === 'normal') {
      updated.objective += '\n[PHYSICAL EXAM] Gen: Well-developed, alert, oriented x4. HEENT: Normocephalic, PERRLA. Heart: RRR, S1/S2 normal. Lungs: Clear to auscultation bilaterally. Abdomen: Soft, non-tender. Ext: No edema, 2+ DP pulses.';
    } else if (type === 'dm2') {
      updated.assessment += (updated.assessment ? '\n' : '') + 'E11.65 Type 2 Diabetes Mellitus with hyperglycemia';
      updated.plan += (updated.plan ? '\n' : '') + 'Continue Metformin. Recheck HbA1c in 3 months. Referred for annual diabetic eye exam.';
    } else if (type === 'htn') {
      updated.assessment += (updated.assessment ? '\n' : '') + 'I10 Essential (primary) hypertension';
      updated.plan += (updated.plan ? '\n' : '') + 'Continue ACE-I/ARB therapy. Home BP log requested for next follow-up.';
    } else if (type === 'flu') {
      updated.subjective += (updated.subjective ? '\n' : '') + 'Patient reports 2-day history of fever, severe body aches, throat soreness, and non-productive cough.';
      updated.assessment += (updated.assessment ? '\n' : '') + 'J10.1 Acute influenza due to identified influenza A virus with respiratory manifestations';
      updated.plan += (updated.plan ? '\n' : '') + 'Start Tamiflu 75mg BID x 5 days. Supportive hydration and OTC antipyretics PRN.';
    }
    updated.lastUpdated = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' Today';
    onChange(updated);
    setShowMacros(false);
  };

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  // Find unspecified "Red" ICD-10 codes mentioned in assessment
  const unspecifiedCodesFound = ICD10_CODES.filter(
    item => item.isUnspecified && soapNote.assessment.toUpperCase().includes(item.code.toUpperCase())
  );

  return (
    <div className="border border-slate-300 bg-white rounded-none flex flex-col h-full font-sans text-xs">
      {/* Module Bar */}
      <div className="bg-[#5c85b5] text-white px-3 py-1.5 flex items-center justify-between border-b border-slate-400">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-sky-100" />
          <span className="font-bold text-sm tracking-tight">Clinical SOAP Encounter Note</span>
          <span className="text-[11px] bg-sky-800/60 text-sky-100 px-2 py-0.5 rounded-xs border border-sky-600/40 font-medium">
            {patientName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Quick Copy Full Note to Notepad */}
          <button
            onClick={() => {
              const fullNoteText = [
                'SUBJECTIVE:',
                soapNote.subjective,
                '',
                'OBJECTIVE:',
                soapNote.objective,
                '',
                'TESTS:',
                currentTestsText,
                '',
                'ASSESSMENT:',
                soapNote.assessment,
                '',
                'PLAN:',
                soapNote.plan
              ].join('\n');
              copyToClipboard(fullNoteText, 'ALL');
            }}
            className="bg-white/10 hover:bg-white/20 text-white text-[11px] px-2 py-1 rounded-xs flex items-center gap-1 border border-white/20 transition-colors cursor-pointer"
            title="Copy full note as plain text for Notepad"
          >
            {copiedSection === 'ALL' ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3 text-sky-200" />}
            <span>{copiedSection === 'ALL' ? 'Note Copied' : 'Copy Full Note'}</span>
          </button>

          {/* Macro Insertion */}
          <div className="relative">
            <button
              onClick={() => setShowMacros(!showMacros)}
              className="bg-white/10 hover:bg-white/20 text-white text-[11px] px-2 py-1 rounded-xs flex items-center gap-1 border border-white/20 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>Insert Macro</span>
              <ChevronDown className="w-3 h-3 opacity-70" />
            </button>

            {showMacros && (
              <div className="absolute right-0 mt-1 w-56 bg-white border border-slate-300 shadow-lg text-slate-800 rounded-none z-30 py-1 divide-y divide-slate-100 text-[11px]">
                <button
                  onClick={() => insertMacro('normal')}
                  className="w-full text-left px-3 py-1.5 hover:bg-sky-50 text-slate-700 flex justify-between"
                >
                  <span>Normal Physical Exam</span>
                  <span className="text-[10px] text-slate-400">Obj</span>
                </button>
                <button
                  onClick={() => insertMacro('dm2')}
                  className="w-full text-left px-3 py-1.5 hover:bg-sky-50 text-slate-700 flex justify-between"
                >
                  <span>Diabetes (DM2) Follow-up</span>
                  <span className="text-[10px] text-slate-400">A/P</span>
                </button>
                <button
                  onClick={() => insertMacro('htn')}
                  className="w-full text-left px-3 py-1.5 hover:bg-sky-50 text-slate-700 flex justify-between"
                >
                  <span>Hypertension (HTN) Check</span>
                  <span className="text-[10px] text-slate-400">A/P</span>
                </button>
                <button
                  onClick={() => insertMacro('flu')}
                  className="w-full text-left px-3 py-1.5 hover:bg-sky-50 text-slate-700 flex justify-between"
                >
                  <span>Acute Flu / Respiratory</span>
                  <span className="text-[10px] text-slate-400">S/A/P</span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center text-[10px] text-sky-100 gap-1 bg-sky-900/40 px-2 py-0.5 rounded-xs border border-sky-700/50">
            <Clock className="w-3 h-3 text-emerald-300" />
            <span>Saved: {soapNote.lastUpdated}</span>
          </div>
        </div>
      </div>

      {/* Live SOAP Compliance Alerts */}
      {(() => {
        const icdCount = (soapNote.assessment.match(/[A-Z]\d{2}(\.\d{1,4})?/g) || []).length;
        const planText = soapNote.plan.toLowerCase();
        const hasStatin = /statin|lipitor|crestor|zocor|pravachol/i.test(planText);
        const isDrops = planText.includes('drop') || planText.includes('otic') || planText.includes('ophthalmic') || planText.includes('eye drop') || planText.includes('ear drop');
        const isOralAntibiotic = /amoxicillin|azithromycin|cephalexin|doxycycline|augmentin|bactrim|ciprofloxacin|keflex/i.test(planText);
        const hasBmiPlan = /bmi|weight counseling|diet|exercise/i.test(planText);

        return (
          <div className="bg-sky-50 border-b border-sky-200 px-3 py-1.5 space-y-1 text-[11px]">
            {icdCount >= 11 && (
              <div className="flex items-center gap-1.5 text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300 font-semibold">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                <span>Over-coding Alert ({icdCount} ICD-10 codes detected): Remove unnecessary or duplicate codes to avoid claim rejection.</span>
              </div>
            )}

            {hasStatin && (
              <div className="flex items-center gap-1.5 text-emerald-900 bg-emerald-100/80 px-2 py-0.5 rounded border border-emerald-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Statin Therapy Documented in Plan → Include CPT 4013F (linked to E78.5 / E78.2 / I25.10).</span>
              </div>
            )}

            {isOralAntibiotic && !isDrops && (
              <div className="flex items-center gap-1.5 text-blue-900 bg-blue-100/80 px-2 py-0.5 rounded border border-blue-300">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-700" />
                <span>Oral Antibiotic Prescribed → Include CPT 4120F linked with infection ICD-10 (Drops EXCEPTION: Ear/eye drops are NOT billed).</span>
              </div>
            )}

            {isOralAntibiotic && isDrops && (
              <div className="flex items-center gap-1.5 text-amber-900 bg-amber-100/80 px-2 py-0.5 rounded border border-amber-300">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700" />
                <span>Ear/Eye Drops Prescribed: DO NOT bill CPT 4120F (Drops exception applies per billing rules).</span>
              </div>
            )}

            {hasBmiPlan && (
              <div className="flex items-center gap-1.5 text-purple-900 bg-purple-100/80 px-2 py-0.5 rounded border border-purple-300">
                <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
                <span>BMI Counseling Documented → Include CPT G0147 alongside 2010F & 3008F.</span>
              </div>
            )}
          </div>
        );
      })()}
      <div className="bg-slate-100 border-b border-slate-300 px-3 py-1 flex items-center justify-between text-[11px]">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-2.5 py-0.5 rounded-xs font-semibold ${
              activeTab === 'all'
                ? 'bg-white text-[#2c5282] border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Sections (S-O-T-A-P)
          </button>
          <button
            onClick={() => setActiveTab('subjective')}
            className={`px-2 py-0.5 rounded-xs font-semibold ${
              activeTab === 'subjective'
                ? 'bg-white text-[#2c5282] border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            (S) Subjective
          </button>
          <button
            onClick={() => setActiveTab('objective')}
            className={`px-2 py-0.5 rounded-xs font-semibold ${
              activeTab === 'objective'
                ? 'bg-white text-[#2c5282] border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            (O) Objective
          </button>
          <button
            onClick={() => setActiveTab('tests')}
            className={`px-2 py-0.5 rounded-xs font-semibold ${
              activeTab === 'tests'
                ? 'bg-white text-[#2c5282] border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            (T) Tests
          </button>
          <button
            onClick={() => setActiveTab('assessment')}
            className={`px-2 py-0.5 rounded-xs font-semibold ${
              activeTab === 'assessment'
                ? 'bg-white text-[#2c5282] border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            (A) Assessment
          </button>
          <button
            onClick={() => setActiveTab('plan')}
            className={`px-2 py-0.5 rounded-xs font-semibold ${
              activeTab === 'plan'
                ? 'bg-white text-[#2c5282] border border-slate-300 shadow-2xs'
                : 'text-slate-600 hover:bg-slate-200'
            }`}
          >
            (P) Plan
          </button>
        </div>

        <div className="text-[10px] text-slate-500 font-mono">
          AdvancedMD Sequence EHR
        </div>
      </div>

      {/* Editor Body - Strict Plain Text Areas for Easy Copying to Notepad */}
      <div className="p-3 space-y-3 overflow-y-auto flex-1 bg-slate-50/50">

        {/* 1. (S) Subjective Section */}
        {(activeTab === 'all' || activeTab === 'subjective') && (
          <div className="border border-slate-300 bg-white rounded-none shadow-2xs">
            <div className="bg-slate-100 px-3 py-1 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <span className="bg-[#5c85b5] text-white px-1.5 py-0.2 text-[10px] font-mono">S</span>
                SUBJECTIVE (History of Present Illness, Chief Complaint, ROS)
              </span>
              <button
                onClick={() => copyToClipboard(soapNote.subjective, 'S')}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedSection === 'S' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSection === 'S' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              value={soapNote.subjective}
              onChange={(e) => handleFieldChange('subjective', e.target.value)}
              rows={4}
              placeholder="Enter patient complaints, symptoms, history..."
              className="w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:bg-sky-50/20 font-mono leading-relaxed resize-y border-none"
            />
          </div>
        )}

        {/* 2. (O) Objective Section */}
        {(activeTab === 'all' || activeTab === 'objective') && (
          <div className="border border-slate-300 bg-white rounded-none shadow-2xs">
            <div className="bg-slate-100 px-3 py-1 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <span className="bg-[#5c85b5] text-white px-1.5 py-0.2 text-[10px] font-mono">O</span>
                OBJECTIVE (Physical Exam, Point of Care Labs, Diagnostic Imaging)
              </span>
              <button
                onClick={() => copyToClipboard(soapNote.objective, 'O')}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedSection === 'O' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSection === 'O' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              value={soapNote.objective}
              onChange={(e) => handleFieldChange('objective', e.target.value)}
              rows={4}
              placeholder="Enter exam findings, vitals summary, in-office diagnostics..."
              className="w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:bg-sky-50/20 font-mono leading-relaxed resize-y border-none"
            />
          </div>
        )}

        {/* 3. (T) TESTS SECTION - Placed directly below Objective, before Assessment */}
        {(activeTab === 'all' || activeTab === 'tests') && (
          <div data-tour="soap-tests-section" className="border border-slate-300 bg-white rounded-none shadow-2xs">
            <div className="bg-slate-100 px-3 py-1 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <span className="bg-[#5c85b5] text-white px-1.5 py-0.2 text-[10px] font-mono">T</span>
                TESTS (Ordered / Completed In-Office Diagnostic &amp; Lab Tests)
              </span>
              <button
                onClick={() => copyToClipboard(currentTestsText, 'T')}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedSection === 'T' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSection === 'T' ? 'Copied' : 'Copy Tests'}</span>
              </button>
            </div>
            <textarea
              value={currentTestsText}
              onChange={(e) => handleFieldChange('tests', e.target.value)}
              rows={Math.max(3, currentTestsText ? currentTestsText.split('\n').length : 3)}
              placeholder="Enter ordered or completed clinical tests (clean, unbulleted lines)..."
              className="w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:bg-sky-50/20 font-mono leading-relaxed resize-y border-none"
            />
          </div>
        )}

        {/* 4. (A) Assessment Section */}
        {(activeTab === 'all' || activeTab === 'assessment') && (
          <div data-tour="soap-assessment-section" className="border border-slate-300 bg-white rounded-none shadow-2xs">
            <div className="bg-slate-100 px-3 py-1 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <span className="bg-[#5c85b5] text-white px-1.5 py-0.2 text-[10px] font-mono">A</span>
                ASSESSMENT (Differential Diagnoses, ICD-10 Clinical Impressions)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const formatted = formatAssessmentIcdList(soapNote.assessment);
                    handleFieldChange('assessment', formatted);
                  }}
                  className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer bg-slate-200/60 hover:bg-slate-200 px-1.5 py-0.5 rounded-none"
                  title="Format ICD-10 list to CODE Description (removes numbers and parentheses)"
                >
                  <span>Format ICDs</span>
                </button>
                <button
                  onClick={() => copyToClipboard(soapNote.assessment, 'A')}
                  className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
                >
                  {copiedSection === 'A' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedSection === 'A' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Unspecified Red Code Warning Alert Banner */}
            {unspecifiedCodesFound.length > 0 && (
              <div className="bg-amber-50 border-b border-amber-200 p-2 text-xs">
                <div className="flex items-center gap-1.5 text-amber-900 font-bold mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Practice Note: Unspecified "Red" Diagnosis Codes Detected ({unspecifiedCodesFound.length})</span>
                </div>
                <div className="space-y-1 pl-5 text-[11px] text-amber-800">
                  {unspecifiedCodesFound.map(code => (
                    <div key={code.code} className="flex items-center gap-2">
                      <span className="font-mono font-bold bg-red-100 text-red-800 px-1 rounded border border-red-300">{code.code}</span>
                      <span>{code.description}</span>
                      <span className="text-slate-500">→ Specific Alternative:</span>
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-100 px-1 rounded border border-emerald-300">{code.specifiedAlternative}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <textarea
              value={soapNote.assessment}
              onChange={(e) => handleFieldChange('assessment', e.target.value)}
              rows={4}
              placeholder="List active diagnoses (e.g. E78.2 Mixed hyperlipidemia)..."
              className="w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:bg-sky-50/20 font-mono leading-relaxed resize-y border-none"
            />
          </div>
        )}

        {/* 5. (P) Plan Section */}
        {(activeTab === 'all' || activeTab === 'plan') && (
          <div data-tour="soap-plan-section" className="border border-slate-300 bg-white rounded-none shadow-2xs">
            <div className="bg-slate-100 px-3 py-1 border-b border-slate-200 flex justify-between items-center">
              <span className="font-bold text-slate-700 flex items-center gap-1">
                <span className="bg-[#5c85b5] text-white px-1.5 py-0.2 text-[10px] font-mono">P</span>
                PLAN (Medications, Orders, Referrals, Patient Education, Follow-Up)
              </span>
              <button
                onClick={() => copyToClipboard(soapNote.plan, 'P')}
                className="text-[10px] text-slate-500 hover:text-slate-800 flex items-center gap-1 cursor-pointer"
              >
                {copiedSection === 'P' ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSection === 'P' ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <textarea
              value={soapNote.plan}
              onChange={(e) => handleFieldChange('plan', e.target.value)}
              rows={4}
              placeholder="Enter rx orders, lab orders, follow-up timeline..."
              className="w-full p-2.5 text-xs text-slate-800 focus:outline-none focus:bg-sky-50/20 font-mono leading-relaxed resize-y border-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
