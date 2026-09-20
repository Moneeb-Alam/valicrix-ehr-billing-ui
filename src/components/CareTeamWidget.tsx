import React from 'react';
import { CareTeamMember } from '../types';
import { Users, Plus } from 'lucide-react';

interface CareTeamWidgetProps {
  careTeam: CareTeamMember;
}

export const CareTeamWidget: React.FC<CareTeamWidgetProps> = ({ careTeam }) => {
  return (
    <div className="border border-slate-300 bg-white shadow-xs rounded-none text-xs font-sans mb-2">
      {/* Widget Header */}
      <div className="bg-[#f0f4f8] border-b border-slate-300 px-2 py-1 flex items-center justify-between font-semibold text-slate-700">
        <div className="flex items-center gap-1.5 text-[#3b639b]">
          <Users className="w-3.5 h-3.5" />
          <span className="font-bold">Care Team</span>
          <span className="text-[10px] bg-slate-200 text-slate-600 px-1 rounded-xs">1</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500">
          <button title="Add Care Team Member" className="hover:text-slate-800 p-0.5 rounded-xs hover:bg-slate-200">
            <Plus className="w-3.5 h-3.5 text-emerald-600" />
          </button>
        </div>
      </div>

      {/* Widget Content */}
      <div className="p-2 space-y-1 text-[11px]">
        <div className="flex justify-between items-start">
          <span className="font-bold text-slate-800">{careTeam.name}</span>
          <span className="text-[10px] text-slate-500">{careTeam.lastVisit}</span>
        </div>
        <div className="text-slate-600 font-medium text-[10px] uppercase tracking-wide">
          {careTeam.role}
        </div>
        <div className="text-[10px] text-slate-500 pt-1 border-t border-slate-100 flex justify-between">
          <span>Ref. Provider: <span className="font-semibold text-slate-700">{careTeam.refProvider}</span></span>
          <span>Last Visit: <span className="font-semibold text-sky-700">{careTeam.lastVisit}</span></span>
        </div>
      </div>
    </div>
  );
};
