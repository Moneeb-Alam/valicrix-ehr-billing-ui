import React, { useState, useRef, useEffect } from 'react';
import { Patient, SOAPNote, TestStatus } from '../types';
import { SOAPModule } from './SOAPModule';
import {
  Folder,
  ChevronDown,
  Sparkles,
  Save,
  FileCheck,
  PenTool,
  Printer,
  Trash2,
  Activity,
  Plus,
  Check,
  AlertTriangle,
  Stethoscope,
  Info,
  Calendar,
  Clock,
  User,
  ShieldAlert,
  Pill,
  ClipboardList
} from 'lucide-react';

interface ClinicalDashboardProps {
  patient: Patient;
  onUpdateSoapNote: (note: SOAPNote) => void;
  onUpdateTestStatus?: (testId: string, newStatus: TestStatus) => void;
  onUpdateVitals?: (updated: Partial<Patient['vitals']>) => void;
  onToggleTestCode?: (cptCode: string, testName: string, isChecked: boolean) => void;
  onChangeView?: (view: 'clinical' | 'chargeSlip') => void;
  onOpenAudit?: () => void;
  onSave?: () => void;
}

export const ClinicalDashboard: React.FC<ClinicalDashboardProps> = ({
  patient,
  onUpdateSoapNote,
  onUpdateTestStatus,
  onUpdateVitals,
  onToggleTestCode,
  onChangeView,
  onOpenAudit,
  onSave
}) => {
  // Chart Note Section Navigation state:
  // Exactly: 'vitals_history' | 'ros' | 'exam' | 'knee_exam' | 'ap' | 'soap'
  const [activeSection, setActiveSection] = useState<
    'vitals_history' | 'ros' | 'exam' | 'knee_exam' | 'ap' | 'soap'
  >('vitals_history');

  // Collapsible panel accordion states (defaulted to expanded)
  const [isVitalsExpanded, setIsVitalsExpanded] = useState(true);
  const [isPocExpanded, setIsPocExpanded] = useState(true);
  const [isHistoryExpanded, setIsHistoryExpanded] = useState(true);
  const [isRosExpanded, setIsRosExpanded] = useState(true);
  const [isExamExpanded, setIsExamExpanded] = useState(true);
  const [isKneeExamExpanded, setIsKneeExamExpanded] = useState(true);
  const [isApExpanded, setIsApExpanded] = useState(true);

  const [showAddLinkedMenu, setShowAddLinkedMenu] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<{ text: string; type: 'success' | 'info' | 'warning' } | null>(null);
  const [isNoteSigned, setIsNoteSigned] = useState(false);

  const addLinkedTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnterAddLinked = () => {
    if (addLinkedTimeoutRef.current) {
      clearTimeout(addLinkedTimeoutRef.current);
      addLinkedTimeoutRef.current = null;
    }
    setShowAddLinkedMenu(true);
  };

  const handleMouseLeaveAddLinked = () => {
    addLinkedTimeoutRef.current = setTimeout(() => {
      setShowAddLinkedMenu(false);
    }, 200);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#add-linked-clinical-container')) {
        setShowAddLinkedMenu(false);
      }
    };
    if (showAddLinkedMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAddLinkedMenu]);

  const showActionFeedback = (text: string, type: 'success' | 'info' | 'warning' = 'info') => {
    setFeedbackMessage({ text, type });
    setTimeout(() => {
      setFeedbackMessage((curr) => (curr?.text === text ? null : curr));
    }, 2500);
  };

  const handleTriggerSave = () => {
    onSave?.();
    showActionFeedback('Encounter note saved.', 'success');
  };

  const handleCancel = () => {
    showActionFeedback('Draft changes reverted.', 'warning');
  };

  const handleSign = () => {
    setIsNoteSigned((prev) => {
      const next = !prev;
      showActionFeedback(
        next
          ? `Note signed and locked by ${patient.provider}.`
          : 'Note unlocked for provider addenda.',
        next ? 'success' : 'info'
      );
      return next;
    });
  };

  const handleDelete = () => {
    showActionFeedback('Patient draft note cleared.', 'warning');
  };

  // Active Vitals state handling
  const vitals = patient.vitals;
  const heightInches = vitals.heightInches || 68;
  const weightLbs = vitals.weightLbs || 172;
  const calculatedBmi = Math.round((weightLbs / (heightInches * heightInches)) * 703 * 10) / 10;

  // Specific blood work subtype map for mutual exclusivity
  const bloodWorkSubtypes: Record<string, { cpt: string; label: string }> = {
    bw_cbc: { cpt: '85025', label: 'CBC Blood Work' },
    bw_cmp: { cpt: '80053', label: 'CMP Blood Work' },
    bw_lipid: { cpt: '80061', label: 'Lipid Panel BW' },
    bw_hba1c: { cpt: '83036', label: 'POC HbA1c Test' },
  };

  const testList = [
    { key: 'bw_cbc', label: 'CBC Blood Work', cpt: '85025', group: 'bloodwork' },
    { key: 'bw_cmp', label: 'CMP Blood Work', cpt: '80053', group: 'bloodwork' },
    { key: 'bw_lipid', label: 'Lipid Panel BW', cpt: '80061', group: 'bloodwork' },
    { key: 'bw_hba1c', label: 'POC HbA1c Test', cpt: '83036', group: 'bloodwork' },
    { key: 'bw', label: 'Venipuncture Draw', cpt: '36415', group: 'bloodwork' },
    { key: 'ekg', label: 'EKG 12-Lead', cpt: '93000', group: 'tests' },
    { key: 'urine', label: 'Urinalysis Auto', cpt: '81003', group: 'tests' },
    { key: 'strep', label: 'Strep A Rapid', cpt: '87880', group: 'tests' },
    { key: 'flu', label: 'Flu A/B Rapid', cpt: '87804', group: 'tests' },
    { key: 'spirometry', label: 'Spirometry', cpt: '94010', group: 'tests' },
    { key: 'ifobt', label: 'iFOBT Stool', cpt: '82274', group: 'tests' },
    { key: 'alcohol', label: 'Alcohol Screen', cpt: 'G0443', group: 'tests' },
    { key: 'phq9', label: 'PHQ-9 Screen', cpt: '96127', group: 'tests' },
    { key: 'sdoh', label: 'SDOH Assessment', cpt: 'G0136', group: 'tests' },
  ];

  const selectedTests = vitals.vitalTestsSelected || [];

  const handleTestToggle = (key: string, cpt: string, label: string, isChecked: boolean) => {
    let nextTests = [...selectedTests];
    if (key in bloodWorkSubtypes) {
      if (isChecked) {
        Object.keys(bloodWorkSubtypes).forEach((subKey) => {
          if (subKey !== key) {
            nextTests = nextTests.filter((k) => k !== subKey);
            onToggleTestCode?.(bloodWorkSubtypes[subKey].cpt, bloodWorkSubtypes[subKey].label, false);
          }
        });
        if (!nextTests.includes(key)) nextTests.push(key);
      } else {
        nextTests = nextTests.filter((k) => k !== key);
      }
    } else {
      if (isChecked) {
        if (!nextTests.includes(key)) nextTests.push(key);
      } else {
        nextTests = nextTests.filter((k) => k !== key);
      }
    }

    onUpdateVitals?.({ vitalTestsSelected: nextTests });
    onToggleTestCode?.(cpt, label, isChecked);
  };

  const handlePainAssessmentChange = (val: 'pain' | 'no_pain' | 'none') => {
    const isPain = val === 'pain';
    onUpdateVitals?.({
      painAssessmentState: val,
      hasPain: isPain,
      painLevel: isPain ? Math.max(1, vitals.painLevel || 4) : 0,
    });

    if (val === 'pain') {
      onToggleTestCode?.('1125F', 'Pain Present Screening', true);
      onToggleTestCode?.('1126F', 'No Pain Documented Screening', false);
    } else if (val === 'no_pain') {
      onToggleTestCode?.('1126F', 'No Pain Documented Screening', true);
      onToggleTestCode?.('1125F', 'Pain Present Screening', false);
    } else {
      onToggleTestCode?.('1125F', 'Pain Present Screening', false);
      onToggleTestCode?.('1126F', 'No Pain Documented Screening', false);
    }
  };

  return (
    <div className="flex-1 min-h-0 bg-[#d8e2ee] font-sans text-xs flex flex-col overflow-hidden">
      {/* CHART NOTE SECTIONS (NAVIGATION) */}
      {/* Exactly: Vitals/History, ROS, Exam, Knee Exam, A&P, and SOAP */}
      <div className="bg-[#b8d2eb] px-2 pt-1 border-b border-slate-300 flex items-center justify-between shrink-0 select-none">
        <div className="flex items-end gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveSection('vitals_history')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeSection === 'vitals_history'
                ? 'bg-white text-slate-900 border-slate-300 shadow-2xs font-bold'
                : 'bg-[#9ab7d3] hover:bg-[#a8c3de] text-slate-800 border-slate-400'
            }`}
          >
            Vitals/History
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('ros')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeSection === 'ros'
                ? 'bg-white text-slate-900 border-slate-300 shadow-2xs font-bold'
                : 'bg-[#9ab7d3] hover:bg-[#a8c3de] text-slate-800 border-slate-400'
            }`}
          >
            ROS
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('exam')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeSection === 'exam'
                ? 'bg-white text-slate-900 border-slate-300 shadow-2xs font-bold'
                : 'bg-[#9ab7d3] hover:bg-[#a8c3de] text-slate-800 border-slate-400'
            }`}
          >
            Exam
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('knee_exam')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeSection === 'knee_exam'
                ? 'bg-white text-slate-900 border-slate-300 shadow-2xs font-bold'
                : 'bg-[#9ab7d3] hover:bg-[#a8c3de] text-slate-800 border-slate-400'
            }`}
          >
            Knee Exam
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('ap')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeSection === 'ap'
                ? 'bg-white text-slate-900 border-slate-300 shadow-2xs font-bold'
                : 'bg-[#9ab7d3] hover:bg-[#a8c3de] text-slate-800 border-slate-400'
            }`}
          >
            A&amp;P
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('soap')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeSection === 'soap'
                ? 'bg-white text-slate-900 border-slate-300 shadow-2xs font-bold'
                : 'bg-[#9ab7d3] hover:bg-[#a8c3de] text-slate-800 border-slate-400'
            }`}
          >
            SOAP
          </button>
        </div>

        <div className="text-[10px] text-slate-700 font-semibold pr-2">
          Section: <span className="font-bold text-slate-900 uppercase">{activeSection.replace('_', ' ')}</span>
        </div>
      </div>

      {/* 4. MAIN NOTE WORKSPACE CONTAINER */}
      <div className="flex-1 min-h-0 flex flex-row p-1 overflow-hidden">
        {/* Center Active/Dummy Section Canvas */}
        <div className="flex-1 min-w-0 h-full flex flex-col overflow-y-auto bg-white border border-slate-300 relative">
          {/* EXACT ADVANCEDMD GLOBAL ACTION TOOLBAR FOR PATIENT NOTES - STICKY WITH DROP SHADOW */}
          {/* Save | Cancel | Review | Sign | Delete | Add Linked ▾ | Print */}
          <div className="sticky top-0 z-20 bg-[#e4ebf2] border-b border-slate-300 px-3 py-1 flex items-center justify-between text-xs shrink-0 select-none shadow-[0_2px_4px_rgba(0,0,0,0.08)]">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-800">
              <button
                type="button"
                onClick={handleTriggerSave}
                className="hover:text-blue-900 font-bold text-slate-900 cursor-pointer"
              >
                Save
              </button>

              <span className="text-slate-400 font-normal">|</span>

              <button
                type="button"
                onClick={handleCancel}
                className="hover:text-blue-900 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>

              <span className="text-slate-400 font-normal">|</span>

              <button
                type="button"
                onClick={onOpenAudit}
                className="hover:text-blue-900 font-bold text-blue-800 flex items-center gap-1 cursor-pointer"
              >
                Review
              </button>

              <span className="text-slate-400 font-normal">|</span>

              <button
                type="button"
                onClick={handleSign}
                className={`cursor-pointer flex items-center gap-1 ${
                  isNoteSigned ? 'text-emerald-800 font-bold' : 'hover:text-emerald-900 text-slate-800'
                }`}
              >
                <span>{isNoteSigned ? 'Signed ✓' : 'Sign'}</span>
              </button>

              <span className="text-slate-400 font-normal">|</span>

              <button
                type="button"
                onClick={handleDelete}
                className="hover:text-red-700 text-slate-700 cursor-pointer"
              >
                Delete
              </button>

              <span className="text-slate-400 font-normal">|</span>

              {/* Add Linked Dropdown with Hover & Click */}
              <div
                id="add-linked-clinical-container"
                className="relative inline-block"
                onMouseEnter={handleMouseEnterAddLinked}
                onMouseLeave={handleMouseLeaveAddLinked}
              >
                <button
                  type="button"
                  onClick={() => setShowAddLinkedMenu((prev) => !prev)}
                  className="hover:text-blue-900 font-bold text-sky-900 flex items-center gap-1 cursor-pointer py-0.5"
                >
                  <span>Add Linked</span>
                  <ChevronDown className="w-3 h-3 text-sky-800" />
                </button>

                {showAddLinkedMenu && (
                  <div
                    className="absolute left-0 top-full pt-1 w-56 z-50"
                    onMouseEnter={handleMouseEnterAddLinked}
                    onMouseLeave={handleMouseLeaveAddLinked}
                  >
                    <div className="bg-white border border-slate-300 shadow-xl text-slate-800 rounded-none py-1 divide-y divide-slate-100 text-xs font-sans">
                      <div className="py-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLinkedMenu(false);
                            onChangeView?.('chargeSlip');
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-sky-50 font-bold text-sky-900 flex items-center justify-between cursor-pointer"
                        >
                          <span>New Charge Slip</span>
                          <span className="text-[10px] bg-[#dbeafe] text-[#1e40af] border border-[#93c5fd] px-1 font-mono font-bold">Billing</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLinkedMenu(false);
                            showActionFeedback('Opened New Clinical Order dialog (Labs / Diagnostics).', 'info');
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                        >
                          New Order
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLinkedMenu(false);
                            showActionFeedback('Opened New Prescription (e-Rx) order window.', 'info');
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                        >
                          New Prescription
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLinkedMenu(false);
                            showActionFeedback('Opened Specialty Referral form.', 'info');
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                        >
                          New Referral
                        </button>
                      </div>

                      <div className="py-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLinkedMenu(false);
                            showActionFeedback('Appended note addendum section.', 'success');
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                        >
                          Addendum / Subnote
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setShowAddLinkedMenu(false);
                            showActionFeedback('Patient Education materials generated.', 'success');
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                        >
                          Patient Education
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <span className="text-slate-400 font-normal">|</span>

              <button
                type="button"
                onClick={() => {
                  showActionFeedback('Preparing chart print layout...', 'info');
                  try {
                    window.print();
                  } catch {}
                }}
                className="hover:text-blue-900 text-slate-700 cursor-pointer"
              >
                Print
              </button>
            </div>

            {feedbackMessage && (
              <span className={`border text-[10px] px-2 py-0.5 font-bold flex items-center gap-1 ${
                feedbackMessage.type === 'success'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : feedbackMessage.type === 'warning'
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-sky-100 text-sky-900 border-sky-300'
              }`}>
                <Check className="w-3 h-3" />
                <span>{feedbackMessage.text}</span>
              </span>
            )}
          </div>

          {/* ======================================================== */}
          {/* ACTIVE SECTION 1: VITALS / HISTORY                       */}
          {/* ======================================================== */}
          {activeSection === 'vitals_history' && (
            <div className="p-3 space-y-4 font-sans text-xs">
              {/* Collapsible Section Header 1: Vitals & Clinical History Assessment */}
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsVitalsExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>Vitals &amp; Clinical History Assessment</span>
                    <span className="text-[10px] font-mono text-sky-100 font-normal">
                      Encounter Date: {vitals.date || '05/22/2026'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-sky-100 font-normal">
                      {isVitalsExpanded ? 'Collapse' : 'Expand'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                        isVitalsExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </div>
                </button>

                {isVitalsExpanded && (
                  <div className="p-2.5 space-y-3">
                    {/* Vitals Form Grid (Working Inputs with Conditional Formatting) */}
                    <div className="border border-slate-300 bg-white">
                      <div className="bg-[#e4ebf2] px-2.5 py-1 border-b border-slate-300 font-bold text-slate-800 flex items-center justify-between">
                        <span>Physical Vitals Record</span>
                        <span className="text-[10px] text-slate-500 font-normal">
                          Updates sync with patient summary &amp; billing rules
                        </span>
                      </div>

                      <div className="p-2.5 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/50">
                        <div className="space-y-0.5">
                          <label className="text-[10px] font-bold text-slate-600 block">Height (in):</label>
                          <input
                            type="number"
                            value={vitals.heightInches || 68}
                            onChange={(e) => onUpdateVitals?.({ heightInches: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-slate-300 px-2 py-1 text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                          />
                        </div>

                        <div className="space-y-0.5">
                          <label className="text-[10px] font-bold text-slate-600 block">Weight (lbs):</label>
                          <input
                            type="number"
                            value={vitals.weightLbs || 172}
                            onChange={(e) => onUpdateVitals?.({ weightLbs: parseFloat(e.target.value) || 0 })}
                            className="w-full bg-white border border-slate-300 px-2 py-1 text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                          />
                        </div>

                        {/* Calculated BMI: Conditional formatting if BMI > 25 */}
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-slate-600 block">Calculated BMI:</label>
                            {calculatedBmi > 25 && (
                              <span className="text-[9px] font-bold text-[#b91c1c] font-mono">High (&gt;25)</span>
                            )}
                          </div>
                          <div
                            className={`border px-2 py-1 text-xs font-mono font-bold transition-colors ${
                              calculatedBmi > 25
                                ? 'text-[#b91c1c] border-[#b91c1c] bg-red-50/40'
                                : 'text-slate-800 border-slate-300 bg-[#e4ebf2]'
                            }`}
                          >
                            {calculatedBmi} kg/m²
                          </div>
                        </div>

                        <div className="space-y-0.5">
                          <label className="text-[10px] font-bold text-slate-600 block">Temperature (°F):</label>
                          <input
                            type="number"
                            step="0.1"
                            value={vitals.temperatureF || 98.6}
                            onChange={(e) => onUpdateVitals?.({ temperatureF: parseFloat(e.target.value) || 98.6 })}
                            className="w-full bg-white border border-slate-300 px-2 py-1 text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                          />
                        </div>

                        <div className="space-y-0.5">
                          <label className="text-[10px] font-bold text-slate-600 block">Pulse (bpm):</label>
                          <input
                            type="number"
                            value={vitals.heartRateBpm || 72}
                            onChange={(e) => onUpdateVitals?.({ heartRateBpm: parseInt(e.target.value) || 72 })}
                            className="w-full bg-white border border-slate-300 px-2 py-1 text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                          />
                        </div>

                        <div className="space-y-0.5">
                          <label className="text-[10px] font-bold text-slate-600 block">Resp Rate (bpm):</label>
                          <input
                            type="number"
                            value={vitals.respRateBpm || 16}
                            onChange={(e) => onUpdateVitals?.({ respRateBpm: parseInt(e.target.value) || 16 })}
                            className="w-full bg-white border border-slate-300 px-2 py-1 text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                          />
                        </div>

                        {/* BP Systolic: Conditional formatting if Systolic > 130 */}
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-slate-600 block">BP Systolic (mmHg):</label>
                            {(vitals.bpSystolic ?? 120) > 130 && (
                              <span className="text-[9px] font-bold text-[#b91c1c] font-mono">High (&gt;130)</span>
                            )}
                          </div>
                          <input
                            type="number"
                            value={vitals.bpSystolic ?? 120}
                            onChange={(e) => onUpdateVitals?.({ bpSystolic: parseInt(e.target.value) || 0 })}
                            className={`w-full bg-white border px-2 py-1 text-xs font-mono rounded-none focus:outline-none transition-colors ${
                              (vitals.bpSystolic ?? 120) > 130
                                ? 'text-[#b91c1c] border-[#b91c1c] focus:border-[#b91c1c] bg-red-50/20 font-bold'
                                : 'text-slate-900 border-slate-300 focus:border-sky-600'
                            }`}
                          />
                        </div>

                        {/* BP Diastolic: Conditional formatting if Diastolic > 80 */}
                        <div className="space-y-0.5">
                          <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-slate-600 block">BP Diastolic (mmHg):</label>
                            {(vitals.bpDiastolic ?? 80) > 80 && (
                              <span className="text-[9px] font-bold text-[#b91c1c] font-mono">High (&gt;80)</span>
                            )}
                          </div>
                          <input
                            type="number"
                            value={vitals.bpDiastolic ?? 80}
                            onChange={(e) => onUpdateVitals?.({ bpDiastolic: parseInt(e.target.value) || 0 })}
                            className={`w-full bg-white border px-2 py-1 text-xs font-mono rounded-none focus:outline-none transition-colors ${
                              (vitals.bpDiastolic ?? 80) > 80
                                ? 'text-[#b91c1c] border-[#b91c1c] focus:border-[#b91c1c] bg-red-50/20 font-bold'
                                : 'text-slate-900 border-slate-300 focus:border-sky-600'
                            }`}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Quality Indicators: Pain Assessment & Medication Reconciliation */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Pain Assessment Widget (triggers 1125F / 1126F) */}
                      <div className="border border-slate-300 bg-white">
                        <div className="bg-[#e4ebf2] px-2.5 py-1 border-b border-slate-300 font-bold text-slate-800 flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                            <span>Pain Assessment (CPT 1125F / 1126F)</span>
                          </span>
                          <span className="text-[9px] bg-slate-200 px-1 font-mono">Mutual Exclusive</span>
                        </div>

                        <div className="p-2.5 space-y-2 bg-slate-50/40">
                          <div className="flex items-center gap-4 text-xs font-semibold">
                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name="pain_assessment_radio"
                                checked={vitals.painAssessmentState === 'pain'}
                                onChange={() => handlePainAssessmentChange('pain')}
                                className="text-sky-700"
                              />
                              <span>Pain Present (1125F)</span>
                            </label>

                            <label className="flex items-center gap-1.5 cursor-pointer">
                              <input
                                type="radio"
                                name="pain_assessment_radio"
                                checked={vitals.painAssessmentState === 'no_pain'}
                                onChange={() => handlePainAssessmentChange('no_pain')}
                                className="text-sky-700"
                              />
                              <span>No Pain Documented (1126F)</span>
                            </label>
                          </div>

                          {vitals.painAssessmentState === 'pain' && (
                            <div className="pt-1 flex items-center gap-2">
                              <span className="text-[10px] font-bold text-slate-600">Pain Score (0-10):</span>
                              <input
                                type="number"
                                min={1}
                                max={10}
                                value={vitals.painLevel || 4}
                                onChange={(e) => onUpdateVitals?.({ painLevel: parseInt(e.target.value) || 1 })}
                                className="w-14 bg-white border border-slate-300 px-1.5 py-0.5 text-xs font-mono rounded-none"
                              />
                              <span className="text-[10px] text-amber-700 font-semibold italic">Score &ge; 1 requires CPT 1125F</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Medication Reconciliation (triggers 1159F) */}
                      <div className="border border-slate-300 bg-white">
                        <div className="bg-[#e4ebf2] px-2.5 py-1 border-b border-slate-300 font-bold text-slate-800 flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1.5">
                            <Pill className="w-3.5 h-3.5 text-blue-600" />
                            <span>Medication Reconciliation (CPT 1159F)</span>
                          </span>
                        </div>

                        <div className="p-2.5 space-y-2 bg-slate-50/40">
                          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800">
                            <input
                              type="checkbox"
                              checked={vitals.medicationReviewed || false}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                onUpdateVitals?.({ medicationReviewed: checked });
                                onToggleTestCode?.('1159F', 'Medication Reconciliation Reviewed', checked);
                              }}
                              className="rounded-none text-sky-700 w-4 h-4"
                            />
                            <span>Medication list reviewed &amp; reconciled with patient (1159F)</span>
                          </label>

                          <div className="text-[10px] text-slate-500 font-mono bg-white p-1.5 border border-slate-200">
                            Active: {patient.medicationsList?.join(', ') || 'No routine medications'}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Collapsible Section Header 2: Point-of-Care & Clinical Quality Test Orders */}
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsPocExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>POC &amp; Clinical Quality Test Checkboxes</span>
                    <span className="text-[9px] text-sky-100 font-mono font-normal">
                      Blood work enforces single-subtype
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-sky-100 font-normal">
                      {isPocExpanded ? 'Collapse' : 'Expand'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                        isPocExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </div>
                </button>

                {isPocExpanded && (
                  <div className="p-2.5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 bg-slate-50/40">
                    {testList.map((test) => {
                      const isChecked = selectedTests.includes(test.key);
                      return (
                        <label
                          key={test.key}
                          className={`flex items-center gap-1.5 p-1.5 border text-xs cursor-pointer transition-colors select-none ${
                            isChecked
                              ? 'bg-sky-50 border-sky-400 font-bold text-sky-950'
                              : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => handleTestToggle(test.key, test.cpt, test.label, e.target.checked)}
                            className="rounded-none text-sky-700 w-3.5 h-3.5"
                          />
                          <span className="truncate">{test.label}</span>
                          <span className="text-[9px] font-mono text-slate-400 ml-auto">{test.cpt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Collapsible Section Header 3: Patient Clinical History Matrix */}
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsHistoryExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>Clinical History Documentation</span>
                    <span className="text-[10px] text-sky-100 font-normal">
                      Documented per EHR compliance
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] text-sky-100 font-normal">
                      {isHistoryExpanded ? 'Collapse' : 'Expand'}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                        isHistoryExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </div>
                </button>

                {isHistoryExpanded && (
                  <div className="p-2.5 grid grid-cols-1 md:grid-cols-2 gap-3 bg-slate-50/40">
                    <div className="space-y-1">
                      <span className="font-bold text-slate-700 block text-[11px]">Past Medical History (PMH):</span>
                      <textarea
                        rows={2}
                        defaultValue="Essential Hypertension (I10) diagnosed 2018. Type 2 Diabetes Mellitus without complications (E11.9) diagnosed 2021. Hyperlipidemia (E78.5)."
                        className="w-full p-1.5 border border-slate-300 bg-white text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold text-slate-700 block text-[11px]">Past Surgical History (PSH):</span>
                      <textarea
                        rows={2}
                        defaultValue="Laparoscopic Appendectomy (2014, uncomplicated). Right knee arthroscopy partial meniscectomy (2019)."
                        className="w-full p-1.5 border border-slate-300 bg-white text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold text-slate-700 block text-[11px]">Family Medical History (FH):</span>
                      <textarea
                        rows={2}
                        defaultValue="Father: Myocardial infarction at age 62, HTN. Mother: Osteoporosis, T2DM. No known early colon cancer."
                        className="w-full p-1.5 border border-slate-300 bg-white text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="font-bold text-slate-700 block text-[11px]">Social History (SH):</span>
                      <textarea
                        rows={2}
                        defaultValue="Tobacco: Never smoker. Alcohol: 1-2 drinks per month socially. Exercise: Walking 25 min 3x/week. Diet: Moderate sodium intake."
                        className="w-full p-1.5 border border-slate-300 bg-white text-xs font-mono rounded-none focus:outline-none focus:border-sky-600"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* DUMMY SECTION 2: ROS (Review of Systems)                 */}
          {/* ======================================================== */}
          {activeSection === 'ros' && (
            <div className="p-3 space-y-3 font-sans text-xs">
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsRosExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>Review of Systems (ROS) - 10 System Evaluation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        showActionFeedback('Marked all 10 systems as negative / reviewed.', 'success');
                      }}
                      className="bg-white hover:bg-slate-100 text-slate-900 px-2 py-0.5 text-[10px] font-bold rounded-none cursor-pointer"
                    >
                      All Negative
                    </button>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                        isRosExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </div>
                </button>

                {isRosExpanded && (
                  <div className="p-2.5 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {[
                        { system: 'Constitutional', items: ['Fever (-)', 'Chills (-)', 'Fatigue (-)', 'Weight Loss (-)'] },
                        { system: 'Eyes', items: ['Vision Changes (-)', 'Eye Pain (-)', 'Discharge (-)'] },
                        { system: 'ENT / Mouth', items: ['Sore Throat (-)', 'Nasal Congestion (-)', 'Ear Pain (-)'] },
                        { system: 'Cardiovascular', items: ['Chest Pain (-)', 'Palpitations (-)', 'Dyspnea on Exertion (-)'] },
                        { system: 'Respiratory', items: ['Cough (-)', 'Shortness of Breath (-)', 'Wheezing (-)'] },
                        { system: 'Gastrointestinal', items: ['Nausea (-)', 'Vomiting (-)', 'Abdominal Pain (-)', 'Diarrhea (-)'] },
                        { system: 'Genitourinary', items: ['Dysuria (-)', 'Frequency (-)', 'Hematuria (-)'] },
                        { system: 'Musculoskeletal', items: ['Joint Pain (+ Rt Knee)', 'Swelling (-)', 'Back Pain (-)'] },
                        { system: 'Neurological', items: ['Headache (-)', 'Dizziness (-)', 'Numbness/Tingling (-)'] },
                        { system: 'Psychiatric', items: ['Depression Screen (-)', 'Anxiety (-)', 'Sleep Normal'] },
                      ].map((sec) => (
                        <div key={sec.system} className="border border-slate-300 p-2 bg-slate-50/60">
                          <div className="font-bold text-slate-800 border-b border-slate-200 pb-0.5 mb-1.5 flex justify-between text-[11px]">
                            <span>{sec.system}</span>
                            <span className="text-[9px] text-emerald-700 font-mono">Reviewed</span>
                          </div>
                          <div className="flex flex-wrap gap-2 text-[11px] text-slate-700">
                            {sec.items.map((item) => (
                              <span key={item} className="bg-white border border-slate-200 px-1.5 py-0.5 rounded-none font-mono">
                                {item}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="border border-slate-300 p-2 bg-white">
                      <span className="font-bold text-slate-700 block mb-1">ROS Additional Clinical Notes:</span>
                      <textarea
                        rows={2}
                        defaultValue="10 systems reviewed and negative except for complaints of right knee medial discomfort during prolonged weight-bearing. Complete ROS on file."
                        className="w-full p-1.5 border border-slate-300 bg-white font-mono text-xs rounded-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* DUMMY SECTION 3: EXAM (Physical Exam)                    */}
          {/* ======================================================== */}
          {activeSection === 'exam' && (
            <div className="p-3 space-y-3 font-sans text-xs">
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsExamExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>Objective Physical Examination Matrix</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        showActionFeedback('Loaded standard unremarkable physical exam template.', 'success');
                      }}
                      className="bg-white hover:bg-slate-100 text-slate-900 px-2 py-0.5 text-[10px] font-bold rounded-none cursor-pointer"
                    >
                      Load All Normal
                    </button>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                        isExamExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    />
                  </div>
                </button>

                {isExamExpanded && (
                  <div className="p-2.5 space-y-2">
                    {[
                      { system: 'General Appearance', finding: 'Well-developed, well-nourished, alert, oriented x4. No acute distress.' },
                      { system: 'HEENT', finding: 'Normocephalic, atraumatic. Conjunctivae clear, sclerae anicteric. Oropharynx non-erythematous.' },
                      { system: 'Neck / Thyroid', finding: 'Supple, non-tender. Full range of motion. No thyromegaly or cervical lymphadenopathy.' },
                      { system: 'Cardiovascular', finding: 'Regular rate and rhythm. S1 and S2 present. No murmurs, gallops, or friction rubs.' },
                      { system: 'Lungs / Thorax', finding: 'Clear to auscultation bilaterally. Good air movement. No wheezing, rales, or rhonchi.' },
                      { system: 'Abdomen', finding: 'Soft, non-tender, non-distended. Normal active bowel sounds x4. No palpable masses or organomegaly.' },
                      { system: 'Extremities', finding: 'No peripheral edema. Peripheral pulses 2+ and symmetric. Full bilateral passive ROM.' },
                      { system: 'Neurological', finding: 'Cranial nerves II-XII grossly intact. Motor strength 5/5 throughout. Normal gait.' },
                      { system: 'Skin', finding: 'Warm, dry, intact. No suspicious pigmented lesions or rash.' }
                    ].map((item) => (
                      <div key={item.system} className="border border-slate-300 p-2 bg-slate-50/50 flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                        <span className="font-bold text-slate-800 w-36 shrink-0 text-[11px]">{item.system}:</span>
                        <input
                          type="text"
                          defaultValue={item.finding}
                          className="flex-1 bg-white border border-slate-300 px-2 py-1 text-xs font-mono rounded-none w-full"
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[9px] font-bold px-1.5 py-0.5">
                            Normal
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* DUMMY SECTION 4: KNEE EXAM (Specialty Orthopedic)        */}
          {/* ======================================================== */}
          {activeSection === 'knee_exam' && (
            <div className="p-3 space-y-3 font-sans text-xs">
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsKneeExamExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>Specialized Knee Orthopedic Examination Template</span>
                    <span className="text-[10px] text-sky-100 font-mono font-normal">Template: Ortho Knee 2.1</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                      isKneeExamExpanded ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                </button>

                {isKneeExamExpanded && (
                  <div className="p-2.5 space-y-3">
                    <div className="border border-slate-300 p-2 bg-slate-50/60">
                      <div className="flex items-center gap-4 text-xs font-bold text-slate-800 mb-2">
                        <span>Target Extremity:</span>
                        <label className="flex items-center gap-1 font-semibold text-slate-700">
                          <input type="radio" name="knee_side" /> Left Knee
                        </label>
                        <label className="flex items-center gap-1 font-bold text-sky-900">
                          <input type="radio" name="knee_side" defaultChecked /> Right Knee (Target)
                        </label>
                        <label className="flex items-center gap-1 font-semibold text-slate-700">
                          <input type="radio" name="knee_side" /> Bilateral
                        </label>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Inspection & Palpation */}
                        <div className="bg-white border border-slate-300 p-2 space-y-1.5">
                          <span className="font-bold text-slate-800 text-[11px] block border-b pb-0.5">Inspection &amp; Palpation:</span>
                          <div className="space-y-1 text-[11px]">
                            <div className="flex justify-between">
                              <span>Medial Joint Line:</span>
                              <strong className="text-red-700 font-mono">Tenderness (+)</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>Lateral Joint Line:</span>
                              <span className="text-slate-600 font-mono">No tenderness (-)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Patellar Tendon / Facets:</span>
                              <span className="text-slate-600 font-mono">Unremarkable (-)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Effusion:</span>
                              <strong className="text-amber-700 font-mono">Trace to Mild</strong>
                            </div>
                          </div>
                        </div>

                        {/* Range of Motion & Stability */}
                        <div className="bg-white border border-slate-300 p-2 space-y-1.5">
                          <span className="font-bold text-slate-800 text-[11px] block border-b pb-0.5">Range of Motion &amp; Ligaments:</span>
                          <div className="space-y-1 text-[11px]">
                            <div className="flex justify-between">
                              <span>Active Flexion / Extension:</span>
                              <span className="font-mono">125° / 0° (Mild end-range discomfort)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Lachman Test (ACL):</span>
                              <strong className="text-emerald-700 font-mono">Negative / Firm Endpoint</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>McMurray Test (Meniscus):</span>
                              <strong className="text-red-700 font-mono">Positive Medially (+)</strong>
                            </div>
                            <div className="flex justify-between">
                              <span>Varus / Valgus Stress:</span>
                              <span className="text-emerald-700 font-mono">Stable at 0° and 30°</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="border border-slate-300 p-2 bg-white">
                      <span className="font-bold text-slate-700 block mb-1">Orthopedic Plan &amp; Diagnosis Confirmation:</span>
                      <p className="text-slate-800 font-mono text-xs bg-slate-50 p-2 border border-slate-200">
                        Clinical presentation consistent with medial meniscus tear of right knee (M23.22). Ordered non-contrast MRI right knee (73721). Recommended activity modification and icing.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* DUMMY SECTION 5: A&P (Assessment & Plan)                 */}
          {/* ======================================================== */}
          {activeSection === 'ap' && (
            <div className="p-3 space-y-3 font-sans text-xs">
              <div className="border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setIsApExpanded((prev) => !prev)}
                  className="w-full bg-[#4d73a5] hover:bg-[#43648f] text-white px-2.5 py-1.5 font-bold flex items-center justify-between text-xs cursor-pointer select-none transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span>Assessment &amp; Plan Problem Matrix</span>
                    <span className="text-[10px] text-sky-100 font-mono font-normal">E/M Coding Level: 99214 Established</span>
                  </div>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-white transition-transform duration-200 ${
                      isApExpanded ? 'rotate-0' : '-rotate-90'
                    }`}
                  />
                </button>

                {isApExpanded && (
                  <div className="p-2.5 space-y-3">
                    <div className="border border-slate-300 bg-white">
                      <div className="bg-[#e4ebf2] px-2.5 py-1 border-b border-slate-300 font-bold text-slate-800 flex justify-between text-xs">
                        <span>Encounter Diagnoses &amp; Care Plans</span>
                        <span className="text-[10px] text-slate-500">ICD-10 Mapped</span>
                      </div>

                      <div className="p-2.5 space-y-2">
                        <div className="border border-slate-200 p-2 bg-slate-50/50">
                          <div className="flex items-center justify-between font-bold text-slate-900 text-xs mb-1">
                            <span>1. Medial Meniscus Derangement / Tear, Right Knee (M23.22)</span>
                            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[9px] px-1">Primary</span>
                          </div>
                          <p className="text-[11px] text-slate-700 font-mono">
                            Plan: MRI right knee without contrast (73721). Rest, ice, NSAIDs as needed. Physical therapy referral submitted.
                          </p>
                        </div>

                        <div className="border border-slate-200 p-2 bg-slate-50/50">
                          <div className="flex items-center justify-between font-bold text-slate-900 text-xs mb-1">
                            <span>2. Essential Hypertension (I10)</span>
                            <span className="bg-slate-200 text-slate-800 text-[9px] px-1 font-mono">Secondary</span>
                          </div>
                          <p className="text-[11px] text-slate-700 font-mono">
                            Plan: Blood pressure 120/80 today. Continue Lisinopril 20mg daily. Encouraged low-sodium dietary adherence.
                          </p>
                        </div>

                        <div className="border border-slate-200 p-2 bg-slate-50/50">
                          <div className="flex items-center justify-between font-bold text-slate-900 text-xs mb-1">
                            <span>3. Type 2 Diabetes Mellitus without complications (E11.9)</span>
                            <span className="bg-slate-200 text-slate-800 text-[9px] px-1 font-mono">Secondary</span>
                          </div>
                          <p className="text-[11px] text-slate-700 font-mono">
                            Plan: Recent POC HbA1c 6.8% indicates optimal glycemic control. Continue Metformin 1000mg BID. Next lab check in 3 months.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="border border-slate-300 p-2 bg-white flex justify-between items-center text-xs">
                      <span className="font-bold text-slate-700">Follow-up Interval:</span>
                      <span className="bg-sky-50 border border-sky-300 px-2 py-0.5 text-sky-950 font-bold font-mono">
                        Return to clinic in 3-4 weeks post-MRI
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* ACTIVE SECTION 6: SOAP (Full Working Editor)             */}
          {/* ======================================================== */}
          {activeSection === 'soap' && (
            <div className="h-full flex flex-col">
              <SOAPModule
                soapNote={patient.soapNote}
                onChange={onUpdateSoapNote}
                patientName={`${patient.lastName}, ${patient.firstName}`}
                clinicalTests={patient.clinicalTests}
                onUpdateTestStatus={onUpdateTestStatus}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
