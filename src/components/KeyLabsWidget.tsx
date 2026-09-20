import React from 'react';
import { LabResult } from '../types';
import { TestTube2, Plus, Maximize2, Filter } from 'lucide-react';

interface KeyLabsWidgetProps {
  labs: LabResult[];
}

export const KeyLabsWidget: React.FC<KeyLabsWidgetProps> = ({ labs }) => {
  return (
    <div className="border border-slate-300 bg-white shadow-xs rounded-none text-xs font-sans mb-2">
      {/* Widget Header */}
      <div className="bg-[#f0f4f8] border-b border-slate-300 px-2 py-1 flex items-center justify-between font-semibold text-slate-700">
        <div className="flex items-center gap-1.5 text-[#3b639b]">
          <TestTube2 className="w-3.5 h-3.5" />
          <span className="font-bold">Key Labs / Results</span>
          <span className="text-[10px] bg-slate-200 text-slate-600 px-1 rounded-xs">{labs.length}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500">
          <button title="Add Lab Result" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <Plus className="w-3 h-3 text-emerald-600" />
          </button>
          <button title="Filter" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <Filter className="w-2.5 h-2.5" />
          </button>
          <button title="Expand" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <Maximize2 className="w-2.5 h-2.5" />
          </button>
        </div>
      </div>

      {/* Lab Rows */}
      <div className="divide-y divide-slate-100 text-[11px]">
        {labs.map((lab, index) => (
          <div key={index} className="p-2 hover:bg-slate-50 transition-colors">
            <div className="flex justify-between items-start mb-0.5">
              <span className="font-semibold text-slate-800">{lab.testName}</span>
              <span className="text-[10px] text-slate-400">{lab.date}</span>
            </div>
            <div className="flex justify-between items-center text-[10px]">
              <div className="flex items-center gap-1">
                <span className="font-bold text-slate-900 text-[11px]">{lab.value}</span>
                {lab.unit && <span className="text-slate-500">{lab.unit}</span>}
              </div>
              <span
                className={`px-1.5 py-0.2 rounded-xs font-semibold text-[9px] uppercase ${
                  lab.status === 'Critical'
                    ? 'bg-red-100 text-red-700 border border-red-200'
                    : lab.status === 'Elevated'
                    ? 'bg-amber-100 text-amber-800 border border-amber-200'
                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                }`}
              >
                {lab.status}
              </span>
            </div>
            {lab.referenceRange && (
              <div className="text-[9px] text-slate-400 mt-0.5">
                Ref Range: {lab.referenceRange}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
