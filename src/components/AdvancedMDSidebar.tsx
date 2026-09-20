import React, { useState } from 'react';
import { Patient, TimelineItem } from '../types';
import {
  Flower2,
  ClipboardList,
  Pill,
  Table,
  FileSpreadsheet,
  PenTool,
  FlaskConical,
  Mail,
  Tag,
  FileText,
  AlertTriangle,
  Stethoscope,
  Phone,
  Umbrella,
  Building2,
  Calendar,
  Pencil,
  Clock,
  Folder,
  ChevronsLeft,
  ChevronsRight,
  MoreHorizontal,
  Info,
  Check,
  X
} from 'lucide-react';

interface AdvancedMDSidebarProps {
  patient: Patient;
  activeView: 'clinical' | 'chargeSlip';
  onChangeView: (view: 'clinical' | 'chargeSlip') => void;
  onUpdatePatientDetails?: (updates: Partial<Patient>) => void;
  activeTimelineEventId?: string;
  onSelectTimelineEvent?: (event: TimelineItem) => void;
}

export const AdvancedMDSidebar: React.FC<AdvancedMDSidebarProps> = ({
  patient,
  activeView,
  onChangeView,
  onUpdatePatientDetails,
  activeTimelineEventId = 'tl-1',
  onSelectTimelineEvent,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string>(activeTimelineEventId);
  const [editingPharmacy, setEditingPharmacy] = useState(false);
  const [pharmacyInput, setPharmacyInput] = useState(patient.pharmacy || 'No pharmacy selected');
  const [editingConsent, setEditingConsent] = useState(false);
  const [consentInput, setConsentInput] = useState(patient.consentStatus || 'Patient Consent');
  const [activeInfoTooltip, setActiveInfoTooltip] = useState<string | null>(null);

  // Default timeline events if not defined on patient
  const timelineEvents: TimelineItem[] = patient.timelineEvents && patient.timelineEvents.length > 0
    ? patient.timelineEvents
    : [
        {
          id: 'tl-1',
          year: '2022',
          dateStr: 'APR 25',
          category: 'LABS',
          title: 'APR 25 | LABS',
          type: 'chargeSlip',
          description: 'Routine Venipuncture (36415), CMP (80053), Fasting Lipid Panel (80061)',
          hasInfoDoc: true,
          codesSummary: '36415, 80053, 80061'
        },
        {
          id: 'tl-2',
          year: '2022',
          dateStr: 'APR 22',
          category: 'LABS',
          title: 'APR 22 | LABS',
          type: 'chargeSlip',
          description: 'Urinalysis Auto w/o Scope (81003) & Rapid Strep A (87880)',
          hasInfoDoc: true,
          codesSummary: '81003, 87880'
        },
        {
          id: 'tl-3',
          year: '2022',
          dateStr: 'APR 14',
          category: 'LABS',
          title: 'APR 14 | LABS',
          type: 'chargeSlip',
          description: 'Complete Blood Count w/ Auto Diff (85025)',
          hasInfoDoc: true,
          codesSummary: '85025'
        },
        {
          id: 'tl-4',
          year: '2022',
          dateStr: 'MAR 14',
          category: 'ARTERIAL CONSULT',
          title: 'MAR 14 | ARTERIAL CONSULT',
          type: 'clinical',
          description: 'Cardiovascular Consult & Arterial Waveform Analysis',
          badgeCount: 2
        },
        {
          id: 'tl-5',
          year: '2020',
          dateStr: 'OCT 18',
          category: 'ANNUAL EXAM',
          title: 'OCT 18 | ANNUAL EXAM',
          type: 'clinical',
          description: 'Comprehensive Adult Preventive Medicine Exam (99396)',
          hasInfoDoc: true
        }
      ];

  // Group events by Year
  const groupedEvents: { [year: string]: TimelineItem[] } = {};
  timelineEvents.forEach((ev) => {
    if (!groupedEvents[ev.year]) {
      groupedEvents[ev.year] = [];
    }
    groupedEvents[ev.year].push(ev);
  });

  const years = Object.keys(groupedEvents).sort((a, b) => Number(b) - Number(a));

  // Financial Link: routes immediately to Billing Module / Charge Slip
  const handleFinancialEncounterClick = (ev: TimelineItem) => {
    setSelectedEventId(ev.id);
    if (onSelectTimelineEvent) {
      onSelectTimelineEvent({ ...ev, type: 'chargeSlip' });
    }
    onChangeView('chargeSlip');
  };

  // Clinical Link: routes immediately to Chart Note (SOAP / Vitals)
  const handleClinicalChartNoteClick = (ev: TimelineItem) => {
    setSelectedEventId(ev.id);
    if (onSelectTimelineEvent) {
      onSelectTimelineEvent({ ...ev, type: 'clinical' });
    }
    onChangeView('clinical');
  };

  const handleSavePharmacy = () => {
    if (onUpdatePatientDetails) {
      onUpdatePatientDetails({ pharmacy: pharmacyInput });
    }
    setEditingPharmacy(false);
  };

  const handleSaveConsent = () => {
    if (onUpdatePatientDetails) {
      onUpdatePatientDetails({ consentStatus: consentInput });
    }
    setEditingConsent(false);
  };

  // Gender glyph
  const genderSymbol = patient.gender === 'F' ? '♀' : patient.gender === 'M' ? '♂' : '⚧';
  const mrnDisplay = patient.mrn ? patient.mrn.replace('MRN-', '') : 'AD914';
  const accountDisplay = patient.accountNo ? patient.accountNo.replace('ACT-', '') : '992';

  return (
    <aside
      aria-label="AdvancedMD Patient Chart & Timeline Sidebar"
      className="h-full flex flex-row shrink-0 bg-white border-r border-[#cbd5e1] font-sans text-xs select-none shadow-xs z-20"
    >
      {/* 1. FAR-LEFT ADVANCEDMD VERTICAL UTILITY ICON BAR */}
      <div className="w-[34px] bg-[#f8fafc] border-r border-[#cbd5e1] flex flex-col items-center py-2 space-y-2 shrink-0 z-30">
        {/* Flower icon (Dashboard) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-emerald-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Patient Dashboard & Demographics"
          >
            <Flower2 className="w-4 h-4 text-[#65a30d]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Patient Dashboard &amp; Demographics
            </div>
          </div>
        </div>

        {/* Orange Clipboard (Allergies & Tasks) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-amber-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Allergies & Clinical Tasks"
          >
            <ClipboardList className="w-4 h-4 text-[#ea580c]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Allergies &amp; Clinical Tasks
            </div>
          </div>
        </div>

        {/* Yellow Pill (Medications) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-amber-500 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Active Medications & e-Prescriptions"
          >
            <Pill className="w-4 h-4 text-[#eab308]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Active Medications &amp; e-Rx
            </div>
          </div>
        </div>

        {/* Teal Grid (Problems / ICD-10) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-teal-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Problem List & ICD-10 Diagnoses"
          >
            <Table className="w-4 h-4 text-[#0d9488]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Problem List &amp; ICD-10
            </div>
          </div>
        </div>

        {/* Purple Note with Paperclip (Documents / Notes) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-purple-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Clinical Notes & Encounter Documents"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#9333ea]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Clinical Documents &amp; Notes
            </div>
          </div>
        </div>

        {/* Blue Pen (SOAP Charting) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className={`p-1 rounded transition-colors cursor-pointer ${
              activeView === 'clinical' ? 'bg-sky-100 text-sky-700' : 'text-sky-600 hover:bg-slate-200'
            }`}
            title="SOAP Clinical Chart Note"
          >
            <PenTool className="w-4 h-4 text-[#2563eb]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              SOAP Clinical Charting
            </div>
          </div>
        </div>

        {/* Teal Flask (Labs & Diagnostic Tests) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-teal-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Laboratory Orders & Diagnostic Tests"
          >
            <FlaskConical className="w-4 h-4 text-[#06b6d4]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Laboratory Orders &amp; CLIA
            </div>
          </div>
        </div>

        {/* Blue Dollar / Mail (Billing & Charge Slip) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('chargeSlip')}
            className={`p-1 rounded transition-colors cursor-pointer ${
              activeView === 'chargeSlip' ? 'bg-blue-100 text-blue-700 ring-1 ring-blue-500' : 'text-blue-600 hover:bg-slate-200'
            }`}
            title="Billing Module & Charge Slip Encounter"
          >
            <Mail className="w-4 h-4 text-[#0284c7]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Billing &amp; Charge Slip
            </div>
          </div>
        </div>

        {/* Gold Tag (Fee Schedule & Superbill) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('chargeSlip')}
            className="p-1 rounded text-amber-500 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Fee Schedule & Superbill CPT / RVU"
          >
            <Tag className="w-4 h-4 text-[#ca8a04]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Fee Schedule &amp; CPT Codes
            </div>
          </div>
        </div>

        {/* Green Document (Scans & Files) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-emerald-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Clinical Scans & Attached Files"
          >
            <FileText className="w-4 h-4 text-[#16a34a]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Clinical Scans &amp; Media
            </div>
          </div>
        </div>

        {/* Pink Warning Triangle (Risk Factors) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-rose-500 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Clinical Risk Factors & High Risk Alerts"
          >
            <AlertTriangle className="w-4 h-4 text-[#e11d48]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Risk Factors &amp; Alerts
            </div>
          </div>
        </div>

        {/* Green Stethoscope (Vitals & Physical Exam) */}
        <div className="relative group/iconbtn flex items-center justify-center">
          <button
            type="button"
            onClick={() => onChangeView('clinical')}
            className="p-1 rounded text-emerald-600 hover:bg-slate-200 transition-colors cursor-pointer"
            title="Physical Vitals & Biometrics"
          >
            <Stethoscope className="w-4 h-4 text-[#059669]" />
          </button>
          <div className="absolute left-full ml-1.5 top-1/2 -translate-y-1/2 hidden group-hover/iconbtn:flex items-center z-50 pointer-events-none">
            <div className="bg-slate-900 text-white text-[10.5px] font-medium px-2 py-0.5 whitespace-nowrap shadow-md border border-slate-700">
              Physical Vitals &amp; Biometrics
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN ADVANCEDMD SIDEBAR PANEL (PATIENT DETAILS + TIMELINE) */}
      {!isCollapsed ? (
        <div className="w-[272px] flex flex-col h-full bg-[#f8fafc] overflow-hidden">
          {/* TOP SECTION: PATIENT DETAILS */}
          <div className="p-3 bg-[#f8fafc] border-b border-[#cbd5e1] shrink-0">
            <div className="flex items-start gap-2.5">
              {/* Left Column: Silhouette Profile Image + ID numbers */}
              <div className="flex flex-col items-center shrink-0">
                <div
                  className="w-[58px] h-[58px] rounded-full bg-[#e2e8f0] border border-[#cbd5e1] flex items-center justify-center overflow-hidden shadow-2xs"
                  title="Patient Profile Image"
                >
                  {/* Exact silhouette icon matching AdvancedMD style */}
                  <svg
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full text-[#94a3b8]"
                  >
                    <path
                      d="M32 10C24.8 10 19 15.8 19 23C19 30.2 24.8 36 32 36C39.2 36 45 30.2 45 23C45 15.8 39.2 10 32 10ZM32 40C20.9 40 8 45.6 8 56.7V60H56V56.7C56 45.6 43.1 40 32 40Z"
                      fill="currentColor"
                    />
                  </svg>
                </div>
                <div className="text-[10.5px] text-[#64748b] italic mt-1 font-sans tracking-tight text-center">
                  {accountDisplay} / AD{mrnDisplay}
                </div>
              </div>

              {/* Right Column: Demographics, Contact, Insurance, Pharmacy, Consent */}
              <div className="flex-1 min-w-0 space-y-1 text-[11px] text-[#334155] leading-snug">
                {/* Row 1: Demographics icon + DOB, Age, Gender */}
                <div className="flex items-center gap-1.5 font-medium text-[#1e293b]">
                  {/* ID card outline glyph */}
                  <svg
                    className="w-3.5 h-3.5 text-[#3b82f6] shrink-0"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <line x1="2" x2="22" y1="10" y2="10" />
                  </svg>
                  <span className="truncate">
                    {patient.dob},{patient.age} yrs. ,{patient.gender}
                  </span>
                </div>

                {/* Row 2: Gender symbol */}
                <div className="pl-5 text-[12px] font-bold text-[#475569] leading-none">
                  {genderSymbol}
                </div>

                {/* Row 3: Phone Number */}
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                  <span className="font-sans text-[#1e293b] font-medium">
                    {patient.phone || '(989) 898-9888'}
                  </span>
                </div>

                {/* Row 4: Insurance Provider */}
                <div className="flex items-center gap-1.5">
                  <Umbrella className="w-3.5 h-3.5 text-[#0369a1] shrink-0" />
                  <span
                    className="font-bold text-[#0f172a] text-[10.5px] uppercase truncate tracking-tight"
                    title={patient.primaryInsurance.name}
                  >
                    {patient.primaryInsurance.name}
                  </span>
                </div>

                {/* Row 5: Pharmacy with edit pencil */}
                <div className="flex items-center justify-between group pt-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Building2 className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                    <span
                      onClick={() => setEditingPharmacy(true)}
                      className="text-[#2563eb] hover:underline cursor-pointer truncate font-medium"
                      title={patient.pharmacy || 'No pharmacy selected'}
                    >
                      {patient.pharmacy || 'No pharmacy selected'}
                    </span>
                  </div>
                  <button
                    onClick={() => setEditingPharmacy(true)}
                    className="text-[#94a3b8] hover:text-[#2563eb] p-0.5 transition-colors shrink-0 ml-1"
                    title="Edit Pharmacy"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>

                {/* Pharmacy inline edit modal/popover */}
                {editingPharmacy && (
                  <div className="p-1.5 bg-white border border-[#93c5fd] shadow-sm rounded-xs space-y-1">
                    <input
                      type="text"
                      value={pharmacyInput}
                      onChange={(e) => setPharmacyInput(e.target.value)}
                      className="w-full text-[10px] p-1 border border-slate-300 rounded-none focus:outline-none"
                      placeholder="e.g. CVS Pharmacy #4821"
                    />
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditingPharmacy(false)}
                        className="p-0.5 text-slate-500 hover:text-slate-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <button
                        onClick={handleSavePharmacy}
                        className="p-0.5 bg-blue-600 text-white rounded-xs"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Row 6: Patient Consent with edit pencil */}
                <div className="flex items-center justify-between group">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-[#0284c7] shrink-0" />
                    <span
                      onClick={() => setEditingConsent(true)}
                      className="text-[#2563eb] hover:underline cursor-pointer truncate font-medium"
                      title={patient.consentStatus || 'Patient Consent'}
                    >
                      {patient.consentStatus || 'Patient Consent'}
                    </span>
                  </div>
                  <button
                    onClick={() => setEditingConsent(true)}
                    className="text-[#94a3b8] hover:text-[#2563eb] p-0.5 transition-colors shrink-0 ml-1"
                    title="Edit Consent Status"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>

                {/* Consent inline edit */}
                {editingConsent && (
                  <div className="p-1.5 bg-white border border-[#93c5fd] shadow-sm rounded-xs space-y-1">
                    <input
                      type="text"
                      value={consentInput}
                      onChange={(e) => setConsentInput(e.target.value)}
                      className="w-full text-[10px] p-1 border border-slate-300 rounded-none focus:outline-none"
                      placeholder="e.g. Patient Consent (Signed)"
                    />
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => setEditingConsent(false)}
                        className="p-0.5 text-slate-500 hover:text-slate-800"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <button
                        onClick={handleSaveConsent}
                        className="p-0.5 bg-blue-600 text-white rounded-xs"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Row 7: Last & Next Appointment */}
                <div className="flex items-center gap-1.5 text-[10.5px] text-[#475569] pt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-[#64748b] shrink-0" />
                  <span className="truncate font-sans font-medium">
                    Last: {patient.lastAppointmentDate || '04/25/22'} Next:{' '}
                    {patient.nextAppointmentDate || '_ / _ / _'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* DIVIDER & TAB ACTION BAR */}
          <div className="bg-[#e4eaf2] border-b border-[#cbd5e1] px-2.5 py-1 flex items-center justify-between shrink-0">
            {/* Left circular buttons: Clock (Timeline) & Folder (Documents) */}
            <div className="flex items-center gap-1.5">
              <button
                className="w-5 h-5 rounded-full bg-[#1e40af] text-white flex items-center justify-center shadow-2xs hover:bg-[#1d4ed8] transition-colors"
                title="View Timeline"
              >
                <Clock className="w-3 h-3" />
              </button>

              <button
                onClick={() => onChangeView('reference')}
                className="w-5 h-5 rounded-full bg-[#93c5fd] text-white flex items-center justify-center shadow-2xs hover:bg-[#60a5fa] transition-colors"
                title="Patient Documents & Folders"
              >
                <Folder className="w-3 h-3" />
              </button>
            </div>

            {/* Collapse toggle chevron */}
            <button
              onClick={() => setIsCollapsed(true)}
              className="text-[#64748b] hover:text-[#0f172a] p-0.5 rounded transition-colors"
              title="Collapse Panel"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
          </div>

          {/* TIMELINE TAB HEADER */}
          <div className="bg-[#f1f5f9] border-b border-[#cbd5e1] px-3 py-1 flex items-center justify-between shrink-0">
            <div className="px-2.5 py-0.5 bg-white border border-[#cbd5e1] text-[11px] font-bold text-[#1e293b] shadow-2xs">
              Timeline
            </div>
            <button
              className="text-[#64748b] hover:text-[#1e293b] p-0.5 transition-colors"
              title="Timeline Filters & Options"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* BOTTOM SECTION: CHRONOLOGICAL TIMELINE */}
          <div className="flex-1 overflow-y-auto min-h-0 px-3 py-2 bg-[#f8fafc]">
            {years.map((year) => {
              const events = groupedEvents[year];
              return (
                <div key={year} className="mb-4">
                  {/* Year Header */}
                  <div className="font-bold text-[12px] text-[#1e40af] mb-1.5 pl-1">
                    {year}
                  </div>

                  {/* Vertical Chronological Spine */}
                  <div className="relative pl-3.5 space-y-3.5">
                    {/* Continuous vertical connecting line */}
                    <div className="absolute left-[8px] top-1.5 bottom-1.5 w-[3.5px] bg-[#60a5fa] rounded-full" />

                    {events.map((ev) => {
                      const isFinancialActive =
                        (selectedEventId === ev.id && activeView === 'chargeSlip') ||
                        (activeView === 'chargeSlip' && !selectedEventId && ev.id === 'tl-1');
                      const isClinicalActive =
                        (selectedEventId === ev.id && activeView === 'clinical') ||
                        (activeView === 'clinical' && !selectedEventId && ev.id === 'tl-4');

                      return (
                        <div
                          key={ev.id}
                          className="relative group p-1.5 -ml-1.5 rounded-none transition-colors duration-150 hover:bg-[#eaf0f6] border border-transparent hover:border-slate-300/70"
                        >
                          {/* Event Header: Calendar Icon + Blue Text (The Financial Link) */}
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleFinancialEncounterClick(ev)}
                              className="flex items-center gap-1.5 text-left group/fink cursor-pointer focus:outline-none"
                              title={`Encounter Link: Open Billing Module (Encounter) for ${ev.title}`}
                            >
                              <Calendar className="w-3.5 h-3.5 text-[#2563eb] shrink-0 z-10 bg-white group-hover/fink:text-[#1d4ed8]" />
                              <span
                                className={`font-bold text-[11px] uppercase tracking-tight transition-colors ${
                                  isFinancialActive
                                    ? 'text-[#1d4ed8] underline decoration-2'
                                    : 'text-[#1e40af] group-hover/fink:text-[#2563eb] group-hover/fink:underline'
                                }`}
                              >
                                {ev.title}
                              </span>
                            </button>
                          </div>

                          {/* Branch connector & Distinct Dual Targets */}
                          <div className="flex items-center mt-1 pl-1">
                            {/* Connected Line: The Financial Link Target */}
                            <button
                              type="button"
                              onClick={() => handleFinancialEncounterClick(ev)}
                              className="w-5 h-[3px] bg-[#93c5fd] hover:bg-[#1d4ed8] transition-colors cursor-pointer"
                              title={`Financial Line: Open Billing Module / Charge Slip for ${ev.title}`}
                            />

                            {/* The Clinical Link: Small Round Yellow Circular Document Icon attached to timeline node */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleClinicalChartNoteClick(ev);
                              }}
                              className={`relative flex items-center justify-center w-5 h-5 rounded-full bg-[#fef3c7] border border-[#d97706] text-[#b45309] shadow-2xs hover:bg-[#fde68a] hover:border-[#b45309] hover:scale-110 active:scale-95 transition-all cursor-pointer ml-1 ${
                                isClinicalActive
                                  ? 'ring-2 ring-amber-500 ring-offset-1 bg-[#fde68a]'
                                  : ''
                              }`}
                              title={`Chart Note Link: Open Clinical Note (SOAP / Vitals) for ${ev.title}`}
                            >
                              <FileText className="w-3 h-3 text-[#b45309]" />
                              {ev.badgeCount ? (
                                <span className="absolute -top-1 -right-1 bg-[#2563eb] text-white text-[8px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center leading-none border border-white">
                                  {ev.badgeCount}
                                </span>
                              ) : null}
                            </button>

                            {/* Document Summary Info Tooltip (ℹ️) */}
                            <div className="relative ml-1.5">
                              <button
                                type="button"
                                onClick={() => handleFinancialEncounterClick(ev)}
                                onMouseEnter={() => setActiveInfoTooltip(ev.id)}
                                onMouseLeave={() => setActiveInfoTooltip(null)}
                                className="p-0.5 border border-[#93c5fd] bg-white rounded-xs shadow-2xs hover:bg-[#eff6ff] text-[#2563eb] flex items-center justify-center transition-colors cursor-pointer"
                                title="Encounter Summary"
                              >
                                <div className="relative">
                                  <FileText className="w-3.5 h-3.5 text-[#3b82f6]" />
                                  <Info className="w-2.5 h-2.5 text-[#1e40af] absolute -bottom-1 -right-1 bg-white rounded-full" />
                                </div>
                              </button>

                              {/* Contextual Drill-Down Guidance Tooltip */}
                              {activeInfoTooltip === ev.id && (
                                <div className="absolute left-6 top-0 z-50 w-56 bg-[#1e293b] text-white p-2 rounded-xs shadow-xl text-[10px] space-y-1 font-mono pointer-events-none">
                                  <div className="font-bold text-[#60a5fa] flex items-center justify-between">
                                    <span>{ev.title}</span>
                                    <span className="text-[9px] text-slate-300 font-normal">Date: {ev.dateStr}</span>
                                  </div>
                                  <div className="text-slate-300">{ev.description}</div>
                                  {ev.codesSummary && (
                                    <div className="text-emerald-300">CPTs: {ev.codesSummary}</div>
                                  )}
                                  <div className="border-t border-slate-700 pt-1 text-[9px] space-y-0.5">
                                    <div className="text-sky-300">
                                      • Click Blue Text / Line: Billing Module
                                    </div>
                                    <div className="text-amber-300">
                                      • Click Yellow Icon: Chart Note (SOAP)
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Collapsed minimal state */
        <div className="w-8 bg-[#f8fafc] border-r border-[#cbd5e1] flex flex-col items-center py-2 shrink-0">
          <button
            onClick={() => setIsCollapsed(false)}
            className="text-[#64748b] hover:text-[#0f172a] p-1 rounded transition-colors"
            title="Expand Patient Details & Timeline"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </aside>
  );
};
