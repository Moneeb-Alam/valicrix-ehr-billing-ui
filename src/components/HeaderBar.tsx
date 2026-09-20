import React, { useState, useRef, useEffect } from 'react';
import { Patient } from '../types';
import {
  Search,
  ChevronDown,
  Loader2,
  Play,
  FileText,
  Receipt,
  X,
  GripVertical
} from 'lucide-react';
import { runBillingAudit } from '../utils/auditRules';

interface HeaderBarProps {
  patients: Patient[];
  activePatientId: string;
  openPatientIds: string[];
  activeTabId: string;
  onSelectTab: (tabId: string) => void;
  onClosePatientTab: (patientId: string) => void;
  onReorderPatientTabs?: (draggedId: string, targetId: string, position?: 'before' | 'after') => void;
  onSelectPatient: (patientId: string) => void;
  activeView: 'clinical' | 'chargeSlip';
  onChangeView: (view: 'clinical' | 'chargeSlip') => void;
  onOpenAudit: () => void;
  auditIssuesCount: number;
  isAuditClean: boolean;
  onSave: () => void;
  onToggleHold?: (patientId: string) => void;
  onGeneratePatient: (difficulty: 'Easy' | 'Hard' | 'Extreme' | 'Extreme Plus') => Promise<void>;
  isGeneratingPatient: boolean;
  onStartTour: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  patients,
  activePatientId,
  openPatientIds,
  activeTabId,
  onSelectTab,
  onClosePatientTab,
  onReorderPatientTabs,
  onSelectPatient,
  activeView,
  onChangeView,
  onOpenAudit,
  auditIssuesCount,
  isAuditClean,
  onSave,
  onToggleHold,
  onGeneratePatient,
  isGeneratingPatient,
  onStartTour
}) => {
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [showModulesMenu, setShowModulesMenu] = useState(false);
  const [showPatientSearch, setShowPatientSearch] = useState(false);
  const [patientSearchQuery, setPatientSearchQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Hard' | 'Extreme' | 'Extreme Plus'>('Extreme Plus');

  const patientSearchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Drag and drop state for reordering tabs
  const [draggedPatientId, setDraggedPatientId] = useState<string | null>(null);
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);
  const [dropPosition, setDropPosition] = useState<'before' | 'after'>('before');
  const isDraggingRef = useRef<boolean>(false);
  const dragStartTimeRef = useRef<number>(0);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, patientId: string) => {
    isDraggingRef.current = false;
    dragStartTimeRef.current = Date.now();
    setDraggedPatientId(patientId);
    e.dataTransfer.setData('text/plain', patientId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    isDraggingRef.current = true;

    if (draggedPatientId && draggedPatientId !== targetId) {
      const rect = e.currentTarget.getBoundingClientRect();
      const midPoint = rect.left + rect.width / 2;
      const position = e.clientX < midPoint ? 'before' : 'after';
      setDropTargetId(targetId);
      setDropPosition(position);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget as Node | null;
    if (!e.currentTarget.contains(related)) {
      if (dropTargetId === targetId) {
        setDropTargetId(null);
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (draggedPatientId && draggedPatientId !== targetId && onReorderPatientTabs) {
      onReorderPatientTabs(draggedPatientId, targetId, dropPosition);
    }
    setDraggedPatientId(null);
    setDropTargetId(null);
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 120);
  };

  const handleDragEnd = () => {
    setDraggedPatientId(null);
    setDropTargetId(null);
    setTimeout(() => {
      isDraggingRef.current = false;
    }, 120);
  };

  const handleTabClick = (patientId: string) => {
    // Avoid switching tabs if user was dragging
    if (isDraggingRef.current || (draggedPatientId && Date.now() - dragStartTimeRef.current < 200)) {
      return;
    }
    onSelectTab(patientId);
  };

  const handleMouseEnterPatientSearch = () => {
    if (patientSearchTimeoutRef.current) {
      clearTimeout(patientSearchTimeoutRef.current);
      patientSearchTimeoutRef.current = null;
    }
    setShowPatientSearch(true);
  };

  const handleMouseLeavePatientSearch = () => {
    if (patientSearchTimeoutRef.current) {
      clearTimeout(patientSearchTimeoutRef.current);
    }
    patientSearchTimeoutRef.current = setTimeout(() => {
      setShowPatientSearch(false);
    }, 150);
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('#patients-search-wrapper')) {
        setShowPatientSearch(false);
      }
    };
    if (showPatientSearch) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (patientSearchTimeoutRef.current) {
        clearTimeout(patientSearchTimeoutRef.current);
      }
    };
  }, [showPatientSearch]);

  const activeIndex = patients.findIndex(p => p.id === activePatientId);
  const activePatient = patients[activeIndex] || patients[0];

  // Tab and strip display: "LastName, FirstName" format
  const patientLabel = activePatient
    ? `${activePatient.lastName}, ${activePatient.firstName}`
    : 'Valicrix Practice';

  // Map open patient IDs to patient objects in openPatients array
  const openPatients = (openPatientIds || [])
    .map(id => patients.find(p => p.id === id))
    .filter((p): p is Patient => Boolean(p));

  const filteredPatients = patients.filter(p => {
    const q = patientSearchQuery.toLowerCase();
    return (
      p.lastName.toLowerCase().includes(q) ||
      p.firstName.toLowerCase().includes(q) ||
      p.mrn.toLowerCase().includes(q) ||
      (p.accountNo && p.accountNo.toLowerCase().includes(q))
    );
  });

  return (
    <div className="w-full font-sans select-none shrink-0 z-30">
      {/* 1. TOPMOST NAVIGATION BAR (SOLID BLACK) */}
      <div className="bg-black text-white px-3 h-[32px] flex items-center justify-between text-xs">
        {/* Left: Valicrix White Logo & Brand Title */}
        <div className="flex items-center gap-2">
          <svg
            className="w-4.5 h-4.5 text-white"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Sharp Geometric Valicrix 'V' Monogram */}
            <path
              d="M3 4L12 20.5L21 4H16.8L12 14.2L7.2 4H3Z"
              fill="currentColor"
            />
            <path
              d="M9.2 4L12 10.2L14.8 4H9.2Z"
              fill="currentColor"
              fillOpacity="0.65"
            />
          </svg>
          <span className="font-bold text-[13px] tracking-tight text-white">
            Valicrix
          </span>
        </div>

        {/* Right: Text Links: Home, Chart, Modules, Reports, Tools */}
        <div className="flex items-center gap-7 text-[12px] font-normal text-slate-200 pr-2">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="hover:text-white cursor-pointer transition-colors"
          >
            Home
          </button>

          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className={`cursor-pointer transition-colors ${
              activeView === 'clinical' ? 'text-white font-bold' : 'hover:text-white text-slate-200'
            }`}
          >
            Chart
          </button>

          {/* Modules Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowModulesMenu(!showModulesMenu);
                setShowToolsMenu(false);
              }}
              className="hover:text-white cursor-pointer flex items-center gap-1 transition-colors"
            >
              <span>Modules</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showModulesMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowModulesMenu(false)}
                />
                <div className="absolute right-0 mt-1.5 w-52 bg-white border border-slate-300 shadow-xl text-slate-800 z-50 py-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeView('clinical');
                      setShowModulesMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 font-medium text-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-blue-600" />
                      <span>Clinical Chart Note</span>
                    </div>
                    {activeView === 'clinical' && <span className="text-blue-700 font-bold">✓</span>}
                  </button>

                  <button
                    type="button"
                    data-tour="billing-module-nav"
                    onClick={() => {
                      onChangeView('chargeSlip');
                      setShowModulesMenu(false);
                    }}
                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 font-medium text-slate-800 flex items-center justify-between cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Billing (Charge Slip)</span>
                    </div>
                    {activeView === 'chargeSlip' && <span className="text-emerald-700 font-bold">✓</span>}
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => {}}
            className="hover:text-white cursor-pointer transition-colors"
          >
            Reports
          </button>

          {/* Tools Menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setShowToolsMenu(!showToolsMenu);
                setShowModulesMenu(false);
              }}
              className="hover:text-white cursor-pointer flex items-center gap-1 transition-colors"
            >
              <span>Tools</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {showToolsMenu && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowToolsMenu(false)}
                />
                <div className="absolute right-0 mt-1.5 w-64 bg-white border border-slate-300 shadow-xl text-slate-800 z-50 py-1 divide-y divide-slate-100 text-xs font-sans">
                  <div className="p-2 bg-slate-50">
                    <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                      Generate Practice Patient:
                    </span>
                    <div className="flex items-center gap-1">
                      <select
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value as any)}
                        className="bg-white border border-slate-300 text-[11px] font-semibold text-slate-800 px-1 py-0.5 rounded-none flex-1"
                      >
                        <option value="Easy">Easy Level</option>
                        <option value="Hard">Hard Level</option>
                        <option value="Extreme">Extreme Level</option>
                        <option value="Extreme Plus">Extreme Plus (CPE/AWV)</option>
                      </select>
                      <button
                        onClick={() => {
                          setShowToolsMenu(false);
                          onGeneratePatient(difficulty);
                        }}
                        disabled={isGeneratingPatient}
                        className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-2 py-0.5 text-[11px] rounded-none cursor-pointer disabled:opacity-50"
                      >
                        {isGeneratingPatient ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Generate'}
                      </button>
                    </div>
                  </div>

                  <div className="p-1">
                    <button
                      onClick={() => {
                        setShowToolsMenu(false);
                        onStartTour();
                      }}
                      className="w-full text-left px-2 py-1.5 hover:bg-slate-100 font-semibold text-slate-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 text-amber-600 fill-amber-600" />
                      <span>Start Guided Tutorial Tour</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. AUTHENTIC SECONDARY TAB BAR (DARK BLUE BACKGROUND) */}
      <div className="bg-[#1b324d] text-white px-2 pt-0.5 flex items-end justify-between border-b border-[#14263b] relative">
        <div className="flex items-end gap-1">
          {/* Patients Search Button with Hover Dropdown */}
          <div
            id="patients-search-wrapper"
            className="relative"
            onMouseEnter={handleMouseEnterPatientSearch}
            onMouseLeave={handleMouseLeavePatientSearch}
          >
            <button
              type="button"
              onClick={() => setShowPatientSearch((prev) => !prev)}
              className={`flex items-center gap-1 px-2 py-1 text-[11px] cursor-pointer select-none transition-colors outline-none focus:outline-none focus:ring-0 ${
                showPatientSearch ? 'text-white bg-[#15273d]/80 rounded-xs' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5 text-slate-300" />
              <span>Patients</span>
            </button>

            {/* Patient Switcher Dropdown */}
            {showPatientSearch && (
              <div
                id="patients-search-dropdown"
                className="absolute left-0 top-full pt-0.5 w-80 z-50 text-slate-800 text-xs font-sans"
                onMouseEnter={handleMouseEnterPatientSearch}
                onMouseLeave={handleMouseLeavePatientSearch}
              >
                <div className="bg-white border border-slate-300 shadow-2xl">
                  <div className="p-2 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5">
                    <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <input
                      type="text"
                      placeholder="Search patient by name or MRN..."
                      value={patientSearchQuery}
                      onChange={(e) => setPatientSearchQuery(e.target.value)}
                      className="w-full bg-white border border-slate-300 px-2 py-0.5 text-xs focus:outline-none"
                    />
                    {patientSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setPatientSearchQuery('')}
                        className="text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100">
                    {filteredPatients.length === 0 ? (
                      <div className="p-3 text-center text-slate-500 italic">No patients found</div>
                    ) : (
                      filteredPatients.map((p) => {
                        const audit = runBillingAudit(p.chargeSlip.billedItems, p);
                        const isSelected = p.id === activePatientId && activeTabId !== 'dashboard';
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              onSelectPatient(p.id);
                              setShowPatientSearch(false);
                              setPatientSearchQuery('');
                            }}
                            className={`w-full text-left px-3 py-1.5 hover:bg-sky-50 flex items-center justify-between cursor-pointer ${
                              isSelected ? 'bg-sky-100/70 font-bold' : ''
                            }`}
                          >
                            <div>
                              <div className="text-slate-900 font-semibold">
                                {p.lastName}, {p.firstName}
                              </div>
                              <div className="text-[10px] text-slate-500 font-mono">
                                MRN: {p.mrn} | DOB: {p.dob} ({p.age}y, {p.gender})
                              </div>
                            </div>
                            <div className="text-right text-[10px]">
                              {audit.isClean && p.chargeSlip.billedItems.length > 0 && (
                                <span className="text-emerald-600 font-bold">✓</span>
                              )}
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Dashboard Tab */}
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className={`text-[11px] px-3 py-1 font-medium border-t border-l border-r rounded-t-xs cursor-pointer transition-colors shrink-0 ${
              activeTabId === 'dashboard'
                ? 'bg-[#386c99] text-white border-[#487ea8] font-semibold shadow-xs'
                : 'bg-[#15273d] hover:bg-[#192f49] text-slate-300 hover:text-white border-[#203a58]'
            }`}
          >
            Dashboard
          </button>

          {/* Dynamic Open Patient Tabs with Drag-and-Drop Reordering */}
          {openPatients.map((p) => {
            const isActive = activeTabId === p.id;
            const isBeingDragged = draggedPatientId === p.id;
            const isTarget = dropTargetId === p.id && !isBeingDragged;

            return (
              <div
                key={p.id}
                draggable={true}
                onDragStart={(e) => handleDragStart(e, p.id)}
                onDragOver={(e) => handleDragOver(e, p.id)}
                onDragLeave={(e) => handleDragLeave(e, p.id)}
                onDrop={(e) => handleDrop(e, p.id)}
                onDragEnd={handleDragEnd}
                onClick={() => handleTabClick(p.id)}
                className={`relative text-[11px] px-2.5 py-1 flex items-center gap-1.5 border-t border-l border-r rounded-t-xs select-none transition-all duration-150 shrink-0 cursor-grab active:cursor-grabbing ${
                  isBeingDragged
                    ? 'opacity-40 scale-95 border-dashed border-sky-400 bg-sky-950/60 shadow-inner text-sky-200'
                    : isActive
                    ? 'bg-[#386c99] text-white font-semibold border-[#487ea8] shadow-xs'
                    : 'bg-[#15273d] hover:bg-[#192f49] text-slate-300 hover:text-white border-[#203a58]'
                }`}
                title="Drag to reorder tabs"
              >
                {/* Drop Position Indicator Line */}
                {isTarget && dropPosition === 'before' && (
                  <div className="absolute -left-1 top-0 bottom-0 w-1 bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)] z-30 pointer-events-none rounded-xs animate-pulse" />
                )}
                {isTarget && dropPosition === 'after' && (
                  <div className="absolute -right-1 top-0 bottom-0 w-1 bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)] z-30 pointer-events-none rounded-xs animate-pulse" />
                )}

                {/* Subtle Grip Drag Handle */}
                <GripVertical className="w-2.5 h-2.5 text-slate-400/60 hover:text-white shrink-0 pointer-events-none" />

                {/* Close (X) Button - Explicitly non-draggable and event-isolated */}
                <button
                  type="button"
                  draggable={false}
                  onDragStart={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onClosePatientTab(p.id);
                  }}
                  className="text-slate-300 hover:text-white hover:bg-black/30 rounded-xs p-0.5 font-bold text-xs leading-none cursor-pointer shrink-0 z-10"
                  title="Close patient tab"
                >
                  <X className="w-3 h-3 pointer-events-none" />
                </button>
                <span className="pointer-events-none">{p.lastName}, {p.firstName}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. AUTHENTIC PATIENT DEMOGRAPHIC STRIP (THIN MEDIUM-BLUE HORIZONTAL STRIP) */}
      <div className="bg-[#3b74a7] text-white px-3 py-1 flex items-center justify-between text-[11.5px] border-b border-[#2e5d86]">
        {/* Left: Patient Demographic Info */}
        <div className="flex items-center gap-1.5 tracking-tight font-sans">
          {activeTabId === 'dashboard' ? (
            <>
              <span className="font-bold">Practice Dashboard</span>
              <span className="text-sky-200 font-light mx-1">|</span>
              <span className="text-white font-normal">
                {openPatients.length} active chart{openPatients.length === 1 ? '' : 's'} open &bull; Valicrix EHR Practice Management
              </span>
            </>
          ) : (
            <>
              <span className="font-bold">{activePatient.lastName}, {activePatient.firstName}</span>
              <span className="text-sky-200 font-light mx-1">|</span>
              <span className="text-white font-normal">
                {activePatient.dob}, {activePatient.age} yrs. , {activePatient.gender}
              </span>
            </>
          )}
        </div>

        {/* Right: Small UI Layout Toggle Icon */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="text-sky-100 hover:text-white p-0.5 rounded cursor-pointer flex items-center gap-0.5 opacity-90 hover:opacity-100"
            title="UI Layout Split Options"
          >
            <div className="w-3.5 h-3.5 border border-white/90 flex divide-x divide-white/90 p-[1px] gap-[1px]">
              <div className="flex-1 bg-white/40"></div>
              <div className="flex-1 bg-white/40"></div>
            </div>
            <ChevronDown className="w-2.5 h-2.5 text-white/90" />
          </button>
        </div>
      </div>
    </div>
  );
};

