import React from 'react';
import { Vitals, ClinicalTestOrder } from '../types';
import { Activity, Plus, Maximize2, ExternalLink, ShieldAlert, Pill, CheckSquare } from 'lucide-react';

interface VitalsWidgetProps {
  vitals: Vitals;
  medicationsList?: string[];
  clinicalTests?: ClinicalTestOrder[];
  patientAge?: number;
  onUpdateVitals?: (updated: Partial<Vitals>) => void;
  onToggleTestCode?: (cptCode: string, testName: string, isChecked: boolean) => void;
}

export const VitalsWidget: React.FC<VitalsWidgetProps> = ({
  vitals,
  medicationsList = [],
  clinicalTests = [],
  patientAge = 50,
  onUpdateVitals,
  onToggleTestCode
}) => {
  const isOver60 = patientAge >= 60;

  // Specific blood work panel subtype keys
  const bloodWorkSubtypeMap: Record<string, { cpt: string; label: string }> = {
    bw_cbc: { cpt: '85025', label: 'CBC Blood Work' },
    bw_cmp: { cpt: '80053', label: 'CMP Blood Work' },
    bw_lipid: { cpt: '80061', label: 'Lipid Panel BW' },
    bw_hba1c: { cpt: '83036', label: 'POC HbA1c Test' },
  };

  const testCheckboxes = [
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

  const handleTestCheckChange = (key: string, cpt: string, label: string, isChecked: boolean) => {
    let nextTests = [...selectedTests];

    const isBloodSubtype = key in bloodWorkSubtypeMap;

    if (isBloodSubtype) {
      if (isChecked) {
        // Enforce single blood work subtype: remove all other blood work subtypes
        Object.keys(bloodWorkSubtypeMap).forEach((subKey) => {
          if (subKey !== key) {
            nextTests = nextTests.filter((k) => k !== subKey);
            if (onToggleTestCode) {
              onToggleTestCode(bloodWorkSubtypeMap[subKey].cpt, bloodWorkSubtypeMap[subKey].label, false);
            }
          }
        });
        if (!nextTests.includes(key)) {
          nextTests.push(key);
        }
        // Auto-check Venipuncture Draw when a blood work subtype is checked
        if (!nextTests.includes('bw')) {
          nextTests.push('bw');
          if (onToggleTestCode) {
            onToggleTestCode('36415', 'Venipuncture Draw', true);
          }
        }
      } else {
        nextTests = nextTests.filter((k) => k !== key);
      }
    } else {
      nextTests = isChecked ? [...nextTests, key] : nextTests.filter((k) => k !== key);
    }

    if (onUpdateVitals) {
      onUpdateVitals({ vitalTestsSelected: nextTests });
    }
    if (onToggleTestCode) {
      onToggleTestCode(cpt, label, isChecked);
    }
  };

  const handlePainToggle = (state: 'pain' | 'no_pain') => {
    const currentState = vitals.painAssessmentState || (vitals.hasPain ? 'pain' : 'no_pain');
    const newState = currentState === state ? 'none' : state;

    if (onUpdateVitals) {
      onUpdateVitals({
        hasPain: newState === 'pain',
        painAssessmentState: newState
      });
    }

    if (onToggleTestCode) {
      if (newState === 'pain') {
        onToggleTestCode('1125F', 'AMNT PAIN NOTED PRSNT', true);
        onToggleTestCode('1126F', 'AMNT PAIN NOTED NONE PRSNT', false);
      } else if (newState === 'no_pain') {
        onToggleTestCode('1126F', 'AMNT PAIN NOTED NONE PRSNT', true);
        onToggleTestCode('1125F', 'AMNT PAIN NOTED PRSNT', false);
      } else {
        onToggleTestCode('1125F', 'AMNT PAIN NOTED PRSNT', false);
        onToggleTestCode('1126F', 'AMNT PAIN NOTED NONE PRSNT', false);
      }
    }
  };

  const handleMedReviewToggle = (isChecked: boolean) => {
    if (onUpdateVitals) {
      onUpdateVitals({ medicationReviewed: isChecked });
    }
    if (onToggleTestCode) {
      onToggleTestCode('1160F', 'RVW MEDS BY RX/DR IN RCRD', isChecked);
      if (isOver60) {
        onToggleTestCode('1159F', 'MEDICATION LIST DOCUMENTED IN MEDICAL RECORD', isChecked);
      }
    }
  };

  return (
    <div className="border border-slate-300 bg-white shadow-xs rounded-none text-xs font-sans mb-3">
      {/* Widget Header */}
      <div className="bg-[#f0f4f8] border-b border-slate-300 px-2.5 py-1.5 flex items-center justify-between font-semibold text-slate-700">
        <div className="flex items-center gap-1.5 text-[#3b639b]">
          <Activity className="w-3.5 h-3.5 text-[#4a72a8]" />
          <span className="font-bold">Vitals & In-Office Assessment</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500">
          {isOver60 && (
            <span className="text-[10px] bg-amber-100 text-amber-800 font-semibold px-1.5 py-0.5 rounded border border-amber-300 flex items-center gap-1" title="Medicare Quality Reporting Rule Applies (1160F/1125F)">
              <ShieldAlert className="w-3 h-3 text-amber-700" /> Age 60+ Quality Rule
            </span>
          )}
          <button title="Add Vital" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <Plus className="w-3 h-3 text-emerald-600" />
          </button>
          <button title="Expand" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <Maximize2 className="w-2.5 h-2.5" />
          </button>
          <button title="Popout" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <ExternalLink className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* Grid Table for Vitals */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600">
              <th className="py-1 px-2.5 border-r border-slate-200 font-semibold w-1/2">Measure</th>
              <th className="py-1 px-2.5 font-semibold text-center text-[10px] text-slate-500">
                {vitals.date}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[11px]">
            <tr>
              <td className="py-1 px-2.5 border-r border-slate-200 text-slate-600 font-medium bg-slate-50/50">
                Weight <span className="text-[9px] text-slate-400">Pounds</span>
              </td>
              <td className="py-1 px-2.5 text-center font-semibold text-slate-800">{vitals.weightLbs} lbs</td>
            </tr>
            <tr>
              <td className="py-1 px-2.5 border-r border-slate-200 text-slate-600 font-medium bg-slate-50/50">
                Height <span className="text-[9px] text-slate-400">Inches</span>
              </td>
              <td className="py-1 px-2.5 text-center font-semibold text-slate-800">{vitals.heightInches} in</td>
            </tr>
            <tr>
              <td className="py-1 px-2.5 border-r border-slate-200 text-slate-600 font-medium bg-slate-50/50">
                BMI <span className="text-[9px] text-slate-400">Index</span>
              </td>
              <td className={`py-1 px-2.5 text-center font-bold ${vitals.bmi >= 30 ? 'text-amber-700 bg-amber-50/60' : 'text-slate-800'}`}>
                {vitals.bmi}
              </td>
            </tr>
            <tr>
              <td className="py-1 px-2.5 border-r border-slate-200 text-slate-600 font-medium bg-slate-50/50">
                BP <span className="text-[9px] text-slate-400">Systolic / Diastolic</span>
              </td>
              <td className={`py-1 px-2.5 text-center font-bold ${vitals.bpSystolic >= 140 || vitals.bpDiastolic >= 90 ? 'text-red-700 bg-red-50/60' : 'text-slate-800'}`}>
                {vitals.bpSystolic}/{vitals.bpDiastolic} mmHg
              </td>
            </tr>
            {/* Interactive Pain Checkboxes */}
            <tr className="bg-slate-50 border-t border-slate-200">
              <td className="py-1.5 px-2.5 border-r border-slate-200 font-semibold text-slate-700">
                Pain Assessment
              </td>
              <td className="py-1 px-2 text-center">
                <div className="flex items-center justify-center gap-3">
                  <label className="flex items-center gap-1 cursor-pointer font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200">
                    <input
                      type="checkbox"
                      checked={vitals.painAssessmentState === 'pain' || (vitals.painAssessmentState === undefined && vitals.hasPain === true)}
                      onChange={() => handlePainToggle('pain')}
                      className="rounded-xs border-red-400 text-red-600 focus:ring-0"
                    />
                    <span>Pain (1125F)</span>
                  </label>

                  <label className="flex items-center gap-1 cursor-pointer font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                    <input
                      type="checkbox"
                      checked={vitals.painAssessmentState === 'no_pain' || (vitals.painAssessmentState === undefined && vitals.hasPain === false)}
                      onChange={() => handlePainToggle('no_pain')}
                      className="rounded-xs border-emerald-400 text-emerald-600 focus:ring-0"
                    />
                    <span>No Pain (1126F)</span>
                  </label>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* In-Office Diagnostic Test Checkboxes Section */}
      <div className="border-t border-slate-200 p-2 bg-[#f4f7fa]">
        <div className="flex items-center justify-between text-[11px] font-bold text-[#3b639b] mb-1.5">
          <div className="flex items-center gap-1">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>In-Office Tests Checkboxes (Auto-write CPT to Charge Slip)</span>
          </div>
          <span className="text-[10px] text-slate-500 font-normal">Check box to bill test</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
          {testCheckboxes.map(item => {
            const isChecked = selectedTests.includes(item.key);
            return (
              <label
                key={item.key}
                className={`flex items-center gap-1.5 px-2 py-1 rounded border cursor-pointer transition-colors ${
                  isChecked
                    ? 'bg-sky-100 border-sky-400 text-sky-950 font-bold shadow-2xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => handleTestCheckChange(item.key, item.cpt, item.label, e.target.checked)}
                  className="rounded-xs border-slate-300 text-sky-700 focus:ring-0"
                />
                <span className="truncate">{item.label}</span>
                <span className="ml-auto font-mono text-[9px] text-sky-700 font-bold bg-sky-50 px-1 rounded border border-sky-200">
                  {item.cpt}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Medication List & Review Checkbox Section */}
      <div className="border-t border-slate-200 p-2 bg-[#fafbfc]">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-700 mb-1">
          <div className="flex items-center gap-1 text-[#3b639b]">
            <Pill className="w-3.5 h-3.5" />
            <span>Active Medications ({medicationsList.length})</span>
          </div>

          <label className="flex items-center gap-1 cursor-pointer font-bold bg-amber-50 text-amber-900 border border-amber-300 px-1.5 py-0.5 rounded text-[10px]">
            <input
              type="checkbox"
              checked={vitals.medicationReviewed || false}
              onChange={(e) => handleMedReviewToggle(e.target.checked)}
              className="rounded-xs border-amber-400 text-amber-700 focus:ring-0"
            />
            <span>Meds Reviewed {isOver60 ? '(1160F + 1159F)' : '(1160F)'}</span>
          </label>
        </div>

        {medicationsList.length > 0 ? (
          <ul className="divide-y divide-slate-200 border border-slate-200 rounded bg-white text-[11px]">
            {medicationsList.map((med, idx) => (
              <li key={idx} className="px-2 py-1 flex items-center justify-between text-slate-700">
                <span className="font-mono text-slate-800">{med}</span>
                <span className="text-[9px] text-emerald-700 bg-emerald-50 px-1 border border-emerald-200 rounded">Active</span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-[10px] text-slate-400 italic py-1 text-center bg-white border border-slate-200 rounded">
            No active medications recorded
          </div>
        )}
      </div>

      {/* Clinical Diagnostic Tests Status Summary */}
      {clinicalTests.length > 0 && (
        <div className="border-t border-slate-200 p-2 bg-[#f4f7fa]">
          <div className="flex items-center gap-1 text-[11px] font-bold text-[#3b639b] mb-1">
            <CheckSquare className="w-3.5 h-3.5" />
            <span>In-Office Orders / Review Log</span>
          </div>
          <div className="space-y-1">
            {clinicalTests.map((t) => {
              const isCompleted = t.status === 'Completed';
              return (
                <div key={t.id} className="flex items-center justify-between bg-white border border-slate-200 px-2 py-1 rounded text-[10px]">
                  <div>
                    <span className="font-semibold text-slate-800">{t.testName}</span>
                    <span className="ml-1 font-mono text-slate-500">({t.cptCode})</span>
                  </div>
                  <span className={`px-1.5 py-0.5 font-bold rounded text-[9px] ${
                    isCompleted ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                    t.status === 'RTO' || t.status === 'Declined' ? 'bg-red-100 text-red-800 border border-red-300' :
                    'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}>
                    {t.status} {isCompleted ? '✓ Billed' : '❌ DO NOT BILL'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
