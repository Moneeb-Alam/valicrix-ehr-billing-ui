import React, { useState } from 'react';
import { Patient } from '../types';
import { Plus, RotateCcw, Filter, CheckSquare, Square, ChevronRight, FileText } from 'lucide-react';

interface AdvancedMDCardsColumnProps {
  patient: Patient;
  onOpenNote?: () => void;
}

export const AdvancedMDCardsColumn: React.FC<AdvancedMDCardsColumnProps> = ({
  patient,
  onOpenNote
}) => {
  const [allergiesReviewed, setAllergiesReviewed] = useState(true);
  const [nkdaChecked, setNkdaChecked] = useState(true);
  const [riskReviewed, setRiskReviewed] = useState(true);
  const [devicesReviewed, setDevicesReviewed] = useState(true);

  return (
    <div className="w-[230px] h-full overflow-y-auto space-y-1.5 font-sans text-xs shrink-0 select-none pr-1">
      {/* 1. ALLERGIES CARD */}
      <div className="bg-white border border-[#cbd5e1] shadow-2xs">
        <div className="bg-[#2e7d32] text-white px-2 py-1 flex items-center justify-between font-bold text-[11px]">
          <span>Allergies 0</span>
          <div className="flex items-center gap-1.5 opacity-90 text-[10px]">
            <Plus className="w-3 h-3 hover:opacity-100 cursor-pointer" />
            <RotateCcw className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
            <Filter className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
          </div>
        </div>
        <div className="p-2 space-y-1 text-[11px] text-slate-700 bg-slate-50/50">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={allergiesReviewed}
              onChange={(e) => setAllergiesReviewed(e.target.checked)}
              className="w-3.5 h-3.5 text-emerald-600 rounded-none border-slate-300"
            />
            <span className="font-semibold text-slate-800">Reviewed</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={nkdaChecked}
              onChange={(e) => setNkdaChecked(e.target.checked)}
              className="w-3.5 h-3.5 text-emerald-600 rounded-none border-slate-300"
            />
            <span className="font-semibold text-slate-800">NKDA</span>
          </label>
          <div className="text-[10px] text-slate-500 italic pt-0.5">
            No known drug allergies reported
          </div>
        </div>
      </div>

      {/* 2. NOTES CARD */}
      <div className="bg-white border border-[#cbd5e1] shadow-2xs">
        <div className="bg-[#b47b2b] text-white px-2 py-1 flex items-center justify-between font-bold text-[11px]">
          <span>Notes 2</span>
          <div className="flex items-center gap-1.5 opacity-90 text-[10px]">
            <Plus className="w-3 h-3 hover:opacity-100 cursor-pointer" />
            <RotateCcw className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
            <Filter className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
          </div>
        </div>
        <div className="p-1 space-y-1 text-[10.5px] bg-slate-50/30">
          {/* Note item 1 */}
          <div
            onClick={onOpenNote}
            className="p-1.5 bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50/30 transition-colors cursor-pointer rounded-xs"
          >
            <div className="font-bold text-slate-800 truncate" title="New Pt cardiovascular exam">
              New Pt cardiovascular...
            </div>
            <div className="flex items-center justify-between text-[9.5px] text-slate-500 mt-0.5 font-mono">
              <span>03.21.22</span>
              <span className="bg-amber-100 text-amber-900 px-1 rounded-none font-sans font-semibold">
                Saved
              </span>
            </div>
            <div className="text-[9.5px] text-slate-600 truncate mt-0.5">
              AHMED,SAMEER
            </div>
          </div>

          {/* Note item 2 */}
          <div
            onClick={onOpenNote}
            className="p-1.5 bg-white border border-slate-200 hover:border-amber-400 hover:bg-amber-50/30 transition-colors cursor-pointer rounded-xs"
          >
            <div className="font-bold text-slate-800 truncate" title="Progress Cardiovascular follow-up">
              Progress Cardiovascul...
            </div>
            <div className="flex items-center justify-between text-[9.5px] text-slate-500 mt-0.5 font-mono">
              <span>03.21.22</span>
              <span className="bg-emerald-100 text-emerald-900 px-1 rounded-none font-sans font-semibold">
                Signed
              </span>
            </div>
            <div className="text-[9.5px] text-slate-600 truncate mt-0.5">
              LGOROSTIETA
            </div>
          </div>
        </div>
      </div>

      {/* 3. RISK FACTORS CARD */}
      <div className="bg-white border border-[#cbd5e1] shadow-2xs">
        <div className="bg-[#b7476e] text-white px-2 py-1 flex items-center justify-between font-bold text-[11px]">
          <span>Risk Factors 0</span>
          <div className="flex items-center gap-1.5 opacity-90 text-[10px]">
            <Plus className="w-3 h-3 hover:opacity-100 cursor-pointer" />
            <RotateCcw className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
            <Filter className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
          </div>
        </div>
        <div className="p-2 space-y-1 text-[11px] text-slate-700 bg-slate-50/50">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={riskReviewed}
              onChange={(e) => setRiskReviewed(e.target.checked)}
              className="w-3.5 h-3.5 text-rose-600 rounded-none border-slate-300"
            />
            <span className="font-semibold text-slate-800">Reviewed</span>
          </label>
          <div className="text-[10px] text-slate-500 italic">
            No active risk factors flagged
          </div>
        </div>
      </div>

      {/* 4. IMPLANTABLE DEVICES CARD */}
      <div className="bg-white border border-[#cbd5e1] shadow-2xs">
        <div className="bg-[#6b46c1] text-white px-2 py-1 flex items-center justify-between font-bold text-[11px]">
          <span>Implantable Devices 0</span>
          <div className="flex items-center gap-1.5 opacity-90 text-[10px]">
            <Plus className="w-3 h-3 hover:opacity-100 cursor-pointer" />
            <Filter className="w-2.5 h-2.5 hover:opacity-100 cursor-pointer" />
          </div>
        </div>
        <div className="p-2 space-y-1 text-[11px] text-slate-700 bg-slate-50/50">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={devicesReviewed}
              onChange={(e) => setDevicesReviewed(e.target.checked)}
              className="w-3.5 h-3.5 text-purple-600 rounded-none border-slate-300"
            />
            <span className="font-semibold text-slate-800">Reviewed</span>
          </label>
          <div className="text-[10px] text-slate-500 italic">
            None recorded
          </div>
        </div>
      </div>

      {/* 5. FAMILY CONNECTIONS CARD */}
      <div className="bg-white border border-[#cbd5e1] shadow-2xs">
        <div className="bg-[#5b4a9e] text-white px-2 py-1 flex items-center justify-between font-bold text-[11px]">
          <span>Family Connections 1</span>
        </div>
        <div className="p-2 text-[10.5px] text-slate-800 bg-slate-50/50 space-y-1">
          <div className="font-bold text-[#1e293b]">Responsible Party</div>
          <div className="font-medium text-slate-700 truncate">
            {patient.lastName}, {patient.firstName}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            {patient.age}y &middot; {patient.dob} &middot; SELF
          </div>
          <div className="text-[10px] text-blue-700 font-semibold">
            Relationship: Self
          </div>
        </div>
      </div>
    </div>
  );
};
