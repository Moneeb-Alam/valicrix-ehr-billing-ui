import React, { useState, useRef, useEffect } from 'react';
import { Patient, Vitals } from '../types';
import {
  Heart,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Plus,
  Settings,
  RotateCcw,
  Maximize2
} from 'lucide-react';

interface AdvancedMDRightSidebarProps {
  patient: Patient;
  onUpdateVitals?: (updated: Partial<Vitals>) => void;
  onToggleTestCode?: (cptCode: string, testName: string, isChecked: boolean) => void;
  globalIcds?: string[];
}

export const AdvancedMDRightSidebar: React.FC<AdvancedMDRightSidebarProps> = ({
  patient,
  onUpdateVitals,
  onToggleTestCode,
  globalIcds
}) => {
  const [isVitalsOpen, setIsVitalsOpen] = useState(true);
  const [isLabsOpen, setIsLabsOpen] = useState(true);
  const [selectedLabTest, setSelectedLabTest] = useState<'HbA1c' | 'LDL'>('HbA1c');
  const [isLabMenuOpen, setIsLabMenuOpen] = useState(false);
  const labDropdownRef = useRef<HTMLDivElement>(null);

  const vitals = patient.vitals;

  // Close lab dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (labDropdownRef.current && !labDropdownRef.current.contains(event.target as Node)) {
        setIsLabMenuOpen(false);
      }
    };
    if (isLabMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLabMenuOpen]);

  // Check if I10 (Essential Hypertension) is present in global state (either explicitly passed or in billed items / assessment)
  const hasHypertensionI10 = (() => {
    if (globalIcds && globalIcds.some((c) => c.toUpperCase() === 'I10')) {
      return true;
    }
    if (
      patient.chargeSlip?.billedItems?.some((item) =>
        item.linkedIcd10s?.some((dx) => dx.toUpperCase() === 'I10')
      )
    ) {
      return true;
    }
    if (patient.soapNote?.assessment && /\bI10\b/i.test(patient.soapNote.assessment)) {
      return true;
    }
    return false;
  })();

  // Resolve Lab Data for selected test
  const a1cLab = patient.labs?.find((l) => /a1c|hba1c/i.test(l.testName));
  const ldlLab = patient.labs?.find((l) => /ldl|lipid/i.test(l.testName));

  const currentLabData = selectedLabTest === 'HbA1c'
    ? {
        label: 'HbA1c',
        subtext: '(A1c Level)',
        date: a1cLab?.date || '05/22/2026',
        value: a1cLab?.value || '7.2%',
        isAlert: false
      }
    : {
        label: 'LDL Cholesterol',
        subtext: '(Fasting Lipid)',
        date: ldlLab?.date || '05/22/2026',
        value: ldlLab ? `${ldlLab.value} ${ldlLab.unit || 'mg/dL'}` : '138 mg/dL',
        isAlert: false
      };

  return (
    <aside
      className="w-full h-full bg-[#d8e2ee] flex flex-col overflow-y-auto p-1 space-y-1 text-xs font-sans select-none sticky top-0"
      style={{ position: 'sticky', top: 0 }}
    >
      {/* ------------------------------------------------------------- */}
      {/* WIDGET 1: VITALS 1 - STREAMLINED FOR BILLING WORKFLOW          */}
      {/* ------------------------------------------------------------- */}
      <div className="border border-slate-300 bg-white rounded-none shadow-2xs">
        {/* Header */}
        <div
          onClick={() => setIsVitalsOpen(!isVitalsOpen)}
          className="bg-[#e4ebf2] border-b border-slate-300 px-2 py-0.5 flex items-center justify-between cursor-pointer hover:bg-[#d8e2ee] transition-colors"
        >
          <div className="flex items-center gap-1 font-bold text-slate-900 text-[11px]">
            {isVitalsOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            )}
            <Heart className="w-3.5 h-3.5 text-[#b7476e] fill-[#b7476e]" />
            <span>Vitals 1</span>
          </div>

          <div
            className="flex items-center gap-1 text-slate-600"
            onClick={(e) => e.stopPropagation()}
          >
            <button title="Add Vital" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <Plus className="w-3 h-3 text-slate-600 hover:text-slate-900" />
            </button>
            <button title="Customize Vitals Widget" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <Settings className="w-3 h-3 text-slate-600 hover:text-slate-900" />
            </button>
            <button title="Refresh" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <RotateCcw className="w-2.5 h-2.5 text-slate-600 hover:text-slate-900" />
            </button>
            <button title="Maximize" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <Maximize2 className="w-2.5 h-2.5 text-slate-600 hover:text-slate-900" />
            </button>
          </div>
        </div>

        {/* Collapsible Body - Tight Excel Grid (Height, Weight, BMI, BP1 only) */}
        {isVitalsOpen && (
          <div>
            <table className="w-full text-left border-collapse text-[10px] font-sans">
              <thead>
                <tr className="bg-[#eef3f8] border-b border-slate-300 text-slate-800 font-bold">
                  <th className="py-0.5 px-1.5 border-r border-slate-300 w-[52%]">Measure</th>
                  <th className="py-0.5 px-1.5 text-center text-sky-900 font-mono font-bold whitespace-nowrap">
                    Date/Time: {vitals.date || '05/22/2026 09:15 AM'}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr className="bg-white hover:bg-sky-50/50">
                  <td className="py-0.5 px-1.5 border-r border-slate-200 text-slate-700 font-medium">
                    Height <span className="text-[9px] text-slate-400">(Inches)</span>
                  </td>
                  <td className="py-0.5 px-1.5 text-center font-mono font-semibold text-slate-900">
                    {vitals.heightInches || '68'} in
                  </td>
                </tr>
                <tr className="bg-[#f7f9fb] hover:bg-sky-50/50">
                  <td className="py-0.5 px-1.5 border-r border-slate-200 text-slate-700 font-medium">
                    Weight <span className="text-[9px] text-slate-400">(Pounds)</span>
                  </td>
                  <td className="py-0.5 px-1.5 text-center font-mono font-semibold text-slate-900">
                    {vitals.weightLbs} lbs
                  </td>
                </tr>
                <tr className="bg-white hover:bg-sky-50/50">
                  <td className="py-0.5 px-1.5 border-r border-slate-200 text-slate-700 font-medium">
                    BMI <span className="text-[9px] text-slate-400">(Index)</span>
                  </td>
                  <td className={`py-0.5 px-1.5 text-center font-mono font-bold ${vitals.bmi >= 30 ? 'text-amber-700' : 'text-slate-900'}`}>
                    {vitals.bmi}
                  </td>
                </tr>
                {/* BP1 Row with Smart I10 Essential Hypertension Visual Cue Highlight */}
                <tr
                  className={`transition-colors ${
                    hasHypertensionI10
                      ? 'bg-amber-100/80 hover:bg-amber-100 border-y border-amber-300'
                      : 'bg-[#f7f9fb] hover:bg-sky-50/50'
                  }`}
                  title={
                    hasHypertensionI10
                      ? 'ICD-10 I10 (Essential Hypertension) detected: Blood Pressure highlighted for billing review'
                      : undefined
                  }
                >
                  <td className="py-0.5 px-1.5 border-r border-slate-200 text-slate-700 font-medium">
                    <span className="flex items-center justify-between">
                      <span>BP1 <span className="text-[9px] text-slate-400">(Syst / Diast)</span></span>
                      {hasHypertensionI10 && (
                        <span className="text-[8.5px] font-mono font-bold px-1 py-0.2 rounded-xs bg-amber-200 text-amber-900 border border-amber-400 ml-1">
                          I10
                        </span>
                      )}
                    </span>
                  </td>
                  <td className={`py-0.5 px-1.5 text-center font-mono font-bold ${
                    vitals.bpSystolic >= 140 || vitals.bpDiastolic >= 90 ? 'text-red-700' : 'text-slate-900'
                  }`}>
                    {vitals.bpSystolic}/{vitals.bpDiastolic}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ------------------------------------------------------------- */}
      {/* WIDGET 2: LAB RESULTS - GENERIC TOGGLE DROPDOWN (HbA1c / LDL) */}
      {/* ------------------------------------------------------------- */}
      <div className="border border-slate-300 bg-white rounded-none shadow-2xs">
        {/* Header with Clickable Dropdown Menu */}
        <div
          onClick={() => setIsLabsOpen(!isLabsOpen)}
          className="bg-[#e4ebf2] border-b border-slate-300 px-2 py-0.5 flex items-center justify-between cursor-pointer hover:bg-[#d8e2ee] transition-colors"
        >
          <div className="flex items-center gap-1 font-bold text-slate-900 text-[11px]">
            {isLabsOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-600" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
            )}
            <BarChart3 className="w-3.5 h-3.5 text-purple-700" />
            
            {/* Clickable Dropdown for Lab Results */}
            <div
              ref={labDropdownRef}
              className="relative inline-block"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsLabMenuOpen((prev) => !prev)}
                className="hover:bg-slate-200/80 px-1 py-0.2 rounded-xs flex items-center gap-1 font-bold text-slate-900 text-[11px] cursor-pointer"
                title="Select Lab Test"
              >
                <span>Lab Results ({selectedLabTest})</span>
                <span className="text-[9px] text-slate-500 font-mono">▾</span>
              </button>

              {isLabMenuOpen && (
                <div className="absolute left-0 top-full mt-1 w-36 bg-white border border-slate-400 shadow-md z-30 text-[10.5px] font-sans py-0.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLabTest('HbA1c');
                      setIsLabMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1 hover:bg-sky-50 flex items-center justify-between cursor-pointer ${
                      selectedLabTest === 'HbA1c' ? 'bg-sky-100 font-bold text-sky-900' : 'text-slate-800'
                    }`}
                  >
                    <span>HbA1c</span>
                    {selectedLabTest === 'HbA1c' && <span className="text-[10px] text-sky-700">✓</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLabTest('LDL');
                      setIsLabMenuOpen(false);
                    }}
                    className={`w-full text-left px-2.5 py-1 hover:bg-sky-50 flex items-center justify-between cursor-pointer ${
                      selectedLabTest === 'LDL' ? 'bg-sky-100 font-bold text-sky-900' : 'text-slate-800'
                    }`}
                  >
                    <span>LDL Lipid Panel</span>
                    {selectedLabTest === 'LDL' && <span className="text-[10px] text-sky-700">✓</span>}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div
            className="flex items-center gap-1 text-slate-600"
            onClick={(e) => e.stopPropagation()}
          >
            <button title="Add Lab Result" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <Plus className="w-3 h-3 text-slate-600 hover:text-slate-900" />
            </button>
            <button title="Customize Labs Widget" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <Settings className="w-3 h-3 text-slate-600 hover:text-slate-900" />
            </button>
          </div>
        </div>

        {/* Collapsible Body - ONLY Date/Time and Value for Selected Test */}
        {isLabsOpen && (
          <div className="text-[10px] font-sans">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#eef3f8] border-b border-slate-300 text-slate-800 font-bold">
                  <th className="py-0.5 px-1.5 border-r border-slate-300 w-[55%]">Test / Measure</th>
                  <th className="py-0.5 px-1.5 text-center text-sky-900 font-mono font-bold whitespace-nowrap">
                    {currentLabData.date}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white hover:bg-sky-50/50">
                  <td className="py-0.5 px-1.5 border-r border-slate-200 text-slate-700 font-medium">
                    {currentLabData.label} <span className="text-[9px] text-slate-400">{currentLabData.subtext}</span>
                  </td>
                  <td className="py-0.5 px-1.5 text-center font-mono font-bold text-slate-900">
                    {currentLabData.value}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </aside>
  );
};
