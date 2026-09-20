import React, { useState, useEffect } from 'react';
import { Patient, SOAPNote, BilledItem, TestStatus } from './types';
import { INITIAL_PATIENTS } from './data/patients';
import { HeaderBar } from './components/HeaderBar';
import { ClinicalDashboard } from './components/ClinicalDashboard';
import { ChargeSlipView } from './components/ChargeSlipView';
import { AdvancedMDSidebar } from './components/AdvancedMDSidebar';
import { AuditModal } from './components/AuditModal';
import { GeminiChatbot } from './components/GeminiChatbot';
import { GuidedTourOverlay } from './components/GuidedTourOverlay';
import { runBillingAudit, autoFixBilledItems } from './utils/auditRules';
import { CheckCircle2, ArrowRight, Search, Users, FolderOpen, AlertCircle, FileText } from 'lucide-react';

export default function App() {
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [openPatientIds, setOpenPatientIds] = useState<string[]>(['pat-000', 'pat-001']);
  const [activeTabId, setActiveTabId] = useState<string>('pat-000');
  const [activePatientId, setActivePatientId] = useState<string>('pat-000');
  const [activeView, setActiveView] = useState<'clinical' | 'chargeSlip'>('clinical');
  const [isAuditOpen, setIsAuditOpen] = useState<boolean>(false);
  const [showNextPatientModal, setShowNextPatientModal] = useState<boolean>(false);
  const [dashboardSearchQuery, setDashboardSearchQuery] = useState<string>('');

  // AI Intelligence States
  const [isGeneratingPatient, setIsGeneratingPatient] = useState<boolean>(false);
  const [isInspectActive, setIsInspectActive] = useState<boolean>(false);
  const [inspectContext, setInspectContext] = useState<{ title: string; description: string } | null>(null);
  const [isTourActive, setIsTourActive] = useState<boolean>(false);
  const [tourMessage, setTourMessage] = useState<string | null>(null);

  // Active Patient reference
  const activePatientIndex = patients.findIndex((p) => p.id === activePatientId);
  const activePatient = patients[activePatientIndex] || patients[0];

  // Run AI Audit on active patient's charge slip items with full patient context
  const auditResult = runBillingAudit(activePatient.chargeSlip.billedItems, activePatient);

  // Count clean completed claims
  const cleanCount = patients.filter(p => {
    const res = runBillingAudit(p.chargeSlip.billedItems, p);
    return res.isClean && p.chargeSlip.billedItems.length > 0;
  }).length;

  // Inspect UI Mode Global Click Interceptor
  useEffect(() => {
    if (!isInspectActive) return;

    const handleGlobalClick = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const target = e.target as HTMLElement;
      if (!target) return;

      const title =
        target.getAttribute('data-inspect-name') ||
        target.getAttribute('title') ||
        target.innerText?.slice(0, 40) ||
        target.tagName;

      const description =
        target.getAttribute('data-inspect-desc') ||
        `UI Component: <${target.tagName.toLowerCase()}> with class "${target.className?.slice(0, 60)}"`;

      setInspectContext({
        title: title.trim() || 'UI Element',
        description: description,
      });

      setIsInspectActive(false);
    };

    window.addEventListener('click', handleGlobalClick, true);
    return () => {
      window.removeEventListener('click', handleGlobalClick, true);
    };
  }, [isInspectActive]);

  // Handle Dynamic Patient Generation from Gemini API
  const handleGeneratePatient = async (difficulty: 'Easy' | 'Hard' | 'Extreme' | 'Extreme Plus') => {
    setIsGeneratingPatient(true);
    try {
      const res = await fetch('/api/generate-patient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          difficulty,
          patientNumber: patients.length + 1,
        }),
      });

      const data = await res.json();
      if (data.error || !data.patient) {
        throw new Error(data.error || 'Failed to generate AI patient record');
      }

      const newPat: Patient = data.patient;

      setPatients((prev) => [newPat, ...prev]);
      setOpenPatientIds((prev) => (prev.includes(newPat.id) ? prev : [...prev, newPat.id]));
      setActivePatientId(newPat.id);
      setActiveTabId(newPat.id);
    } catch (err: any) {
      console.error('Patient Generation Error:', err);
    } finally {
      setIsGeneratingPatient(false);
    }
  };

  // Guided Tour Step Action Handlers
  const handleTourStepAction = async (stepIndex: number) => {
    if (stepIndex === 0) {
      // Step 1: Generate AI patient (Extreme Plus level)
      await handleGeneratePatient('Extreme Plus');
    } else if (stepIndex === 1) {
      // Step 2: Switch to Charge Slip
      setActiveView('chargeSlip');
    } else if (stepIndex === 2) {
      // Step 3: Auto-apply rules
      handleAutoFix();
    } else if (stepIndex === 3) {
      // Step 4: Open audit
      setIsAuditOpen(true);
    }
  };

  // Handle SOAP note updates in memory for active patient
  const handleUpdateSoapNote = (updatedNote: SOAPNote) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatientId ? { ...p, soapNote: updatedNote } : p
      )
    );
  };

  // Handle Billed Items updates in memory for active patient
  const handleUpdateBilledItems = (items: BilledItem[]) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatientId
          ? {
              ...p,
              chargeSlip: {
                ...p.chargeSlip,
                billedItems: items
              }
            }
          : p
      )
    );
  };

  // Handle Charge Slip Note update
  const handleUpdateChargeNote = (note: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatientId
          ? {
              ...p,
              chargeSlip: {
                ...p.chargeSlip,
                chargeSlipNote: note
              }
            }
          : p
      )
    );
  };

  // Handle Vitals update
  const handleUpdateVitals = (updatedVitals: Partial<Patient['vitals']>) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatientId
          ? {
              ...p,
              vitals: {
                ...p.vitals,
                ...updatedVitals
              }
            }
          : p
      )
    );
  };

  // Handle Appointment Time update
  const handleUpdateAppointmentTime = (time: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatientId ? { ...p, appointmentTime: time } : p
      )
    );
  };

  // Handle Toggle Test Code from Vitals Checkboxes
  const handleToggleTestCode = (cptCode: string, testName: string, isChecked: boolean) => {
    const bloodWorkSubtypeCpts = ['85025', '80053', '80061', '83036'];

    setPatients((prev) =>
      prev.map((p) => {
        if (p.id !== activePatientId) return p;

        const currentItems = p.chargeSlip.billedItems;
        let newItems = [...currentItems];
        const primaryDx = currentItems[0]?.linkedIcd10s[0] || 'Z00.00';

        if (isChecked) {
          // If checking a blood work panel subtype, remove any other blood work panel subtype
          if (bloodWorkSubtypeCpts.includes(cptCode)) {
            newItems = newItems.filter((item) => !bloodWorkSubtypeCpts.includes(item.cptCode));
          }
          if (!newItems.some((item) => item.cptCode === cptCode)) {
            newItems.push({
              id: `vital-cpt-${Date.now()}-${cptCode}`,
              cptCode: cptCode,
              description: testName.toUpperCase() || cptCode,
              modifier: ['81003', '87880', '87804', '82274', '83036'].includes(cptCode) ? 'QW' : '',
              pos: '11',
              units: 1,
              fee: 0,
              linkedIcd10s: [primaryDx]
            });
          }
        } else {
          newItems = newItems.filter((item) => item.cptCode !== cptCode);
        }

        return {
          ...p,
          chargeSlip: {
            ...p.chargeSlip,
            billedItems: newItems
          }
        };
      })
    );
  };
  const handleUpdateTestStatus = (testId: string, newStatus: TestStatus) => {
    setPatients((prev) =>
      prev.map((p) => {
        if (p.id === activePatientId) {
          const updatedTests = p.clinicalTests.map(t =>
            t.id === testId ? { ...t, status: newStatus } : t
          );
          return { ...p, clinicalTests: updatedTests };
        }
        return p;
      })
    );
  };

  // Handle Toggle Claim Hold
  const handleToggleHold = (patientId: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === patientId ? { ...p, isHold: !p.isHold } : p
      )
    );
  };

  // Handle Charge Slip Template update
  const handleUpdateTemplateName = (templateName: string) => {
    setPatients((prev) =>
      prev.map((p) =>
        p.id === activePatientId
          ? {
              ...p,
              chargeSlip: {
                ...p.chargeSlip,
                templateName
              }
            }
          : p
      )
    );
  };

  // AI Auto-Fix All Errors handler
  const handleAutoFix = () => {
    const fixedItems = autoFixBilledItems(
      activePatient.chargeSlip.billedItems,
      activePatient,
      activePatient.chargeSlip.billedItems[0]?.linkedIcd10s[0] || 'Z00.00'
    );
    handleUpdateBilledItems(fixedItems);
  };

  // Save Record
  const handleSaveRecord = () => {
    try {
      localStorage.setItem('ehr_simulator_patients', JSON.stringify(patients));
    } catch (err) {
      console.log('Saved to memory state');
    }
  };

  // Handle Demographics & Details update from Sidebar
  const handleUpdatePatientDetails = (updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === activePatientId ? { ...p, ...updates } : p))
    );
  };

  // Handle Multi-Tab Actions
  const handleSelectPatient = (id: string) => {
    setOpenPatientIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setActivePatientId(id);
    setActiveTabId(id);
    setShowNextPatientModal(false);
  };

  const handleSelectTab = (tabId: string) => {
    setActiveTabId(tabId);
    if (tabId !== 'dashboard') {
      setActivePatientId(tabId);
    }
  };

  const handleClosePatientTab = (idToClose: string) => {
    const idx = openPatientIds.indexOf(idToClose);
    const nextOpen = openPatientIds.filter((id) => id !== idToClose);
    setOpenPatientIds(nextOpen);

    // If closing the currently active tab, route to next available or dashboard
    if (activeTabId === idToClose) {
      if (nextOpen.length === 0) {
        setActiveTabId('dashboard');
      } else {
        const nextActiveId = idx < nextOpen.length ? nextOpen[idx] : nextOpen[nextOpen.length - 1];
        setActiveTabId(nextActiveId);
        setActivePatientId(nextActiveId);
      }
    }
  };

  // Drag and Drop Tab Reordering
  const handleReorderPatientTabs = (draggedId: string, targetId: string, position: 'before' | 'after' = 'before') => {
    if (draggedId === targetId) return;
    setOpenPatientIds((prev) => {
      const fromIdx = prev.indexOf(draggedId);
      if (fromIdx === -1) return prev;
      const listWithout = prev.filter((id) => id !== draggedId);
      let targetIdx = listWithout.indexOf(targetId);
      if (targetIdx === -1) return prev;
      if (position === 'after') {
        targetIdx += 1;
      }
      listWithout.splice(targetIdx, 0, draggedId);
      return listWithout;
    });
  };

  // Proceed to next patient
  const handleProceedNext = () => {
    const nextIdx = (activePatientIndex + 1) % patients.length;
    const nextId = patients[nextIdx].id;
    setOpenPatientIds((prev) => (prev.includes(nextId) ? prev : [...prev, nextId]));
    setActivePatientId(nextId);
    setActiveTabId(nextId);
    setShowNextPatientModal(false);
  };

  // Filter for Practice Management Dashboard worklist
  const dashboardFilteredPatients = patients.filter((p) => {
    const q = dashboardSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      p.lastName.toLowerCase().includes(q) ||
      p.firstName.toLowerCase().includes(q) ||
      p.mrn.toLowerCase().includes(q) ||
      p.provider.toLowerCase().includes(q) ||
      p.visitCategory.toLowerCase().includes(q) ||
      (p.primaryInsurance.name && p.primaryInsurance.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="flex flex-col h-screen w-full max-w-full overflow-hidden bg-slate-200 select-none font-sans text-xs">
      {/* Top Header & Patient Toolbar */}
      <HeaderBar
        patients={patients}
        activePatientId={activePatientId}
        openPatientIds={openPatientIds}
        activeTabId={activeTabId}
        onSelectTab={handleSelectTab}
        onClosePatientTab={handleClosePatientTab}
        onReorderPatientTabs={handleReorderPatientTabs}
        onSelectPatient={handleSelectPatient}
        activeView={activeView}
        onChangeView={(view) => setActiveView(view)}
        onOpenAudit={() => setIsAuditOpen(true)}
        auditIssuesCount={auditResult.issues.length}
        isAuditClean={auditResult.isClean}
        onSave={handleSaveRecord}
        onToggleHold={handleToggleHold}
        onGeneratePatient={handleGeneratePatient}
        isGeneratingPatient={isGeneratingPatient}
        onStartTour={() => setIsTourActive(true)}
      />

      {/* Main Content Area: Left Sidebar (Patient Details + Timeline) + View Area OR Dashboard */}
      <main className="flex-1 min-h-0 flex flex-row overflow-hidden">
        {activeTabId === 'dashboard' ? (
          /* AUTHENTIC 2010s PRACTICE DASHBOARD WORKLIST */
          <div className="flex-1 h-full flex flex-col bg-[#e8ecf1] overflow-hidden">
            {/* Practice Dashboard Top Control Bar */}
            <div className="bg-[#1e3f5c] text-white px-3 py-2 flex items-center justify-between border-b border-[#14263b] shrink-0">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-sky-300" />
                <span className="font-bold text-xs uppercase tracking-wide">
                  Practice Management Clinical Worklist &amp; Chart Queue
                </span>
                <span className="text-sky-300 text-[11px] ml-2 font-normal">
                  ({patients.length} Total Patients | {openPatientIds.length} Open In Tabs)
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1.5" />
                  <input
                    type="text"
                    placeholder="Filter worklist..."
                    value={dashboardSearchQuery}
                    onChange={(e) => setDashboardSearchQuery(e.target.value)}
                    className="bg-white text-slate-800 text-xs pl-7 pr-2 py-1 rounded-none border border-slate-400 w-56 focus:outline-none"
                  />
                  {dashboardSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setDashboardSearchQuery('')}
                      className="absolute right-1.5 top-1 text-slate-400 hover:text-slate-600 font-bold"
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Metric Strip */}
            <div className="bg-[#f0f4f8] border-b border-slate-300 px-4 py-1.5 flex items-center gap-6 text-[11px] shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">Date:</span>
                <span className="font-bold text-slate-800 font-mono">08/04/2026</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">Open Charts:</span>
                <span className="font-bold text-sky-700 bg-sky-100 px-1.5 py-0.2 border border-sky-300">
                  {openPatientIds.length} Active
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">Billing Audit Clean:</span>
                <span className="font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 border border-emerald-300">
                  {cleanCount} / {patients.length} Clean
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-medium">Pending Documentation:</span>
                <span className="font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 border border-amber-300">
                  {patients.length - cleanCount} Pending
                </span>
              </div>
            </div>

            {/* Patients Worklist Table */}
            <div className="flex-1 min-h-0 overflow-auto bg-white">
              <table className="w-full text-left text-[11px] border-collapse">
                <thead className="bg-[#dfe7ef] text-[#1e3f5c] sticky top-0 z-10 border-b border-slate-300">
                  <tr>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-8 text-center">#</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-24">Status</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-44">Patient Name</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-36">DOB / Age</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-28">MRN</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-32">Category</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold w-44">Primary Insurance</th>
                    <th className="py-1 px-2 border-r border-slate-300 font-bold">Attending Provider</th>
                    <th className="py-1 px-2 font-bold w-32 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {dashboardFilteredPatients.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-6 text-center text-slate-500 italic">
                        No patients matching filter.
                      </td>
                    </tr>
                  ) : (
                    dashboardFilteredPatients.map((p, idx) => {
                      const isOpen = openPatientIds.includes(p.id);
                      const audit = runBillingAudit(p.chargeSlip.billedItems, p);
                      const isClean = audit.isClean && p.chargeSlip.billedItems.length > 0;
                      return (
                        <tr
                          key={p.id}
                          className={`hover:bg-sky-50 transition-colors ${
                            idx % 2 === 1 ? 'bg-[#f9fafb]' : 'bg-white'
                          }`}
                        >
                          <td className="py-1.5 px-2 border-r border-slate-200 text-center font-mono text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200">
                            {isClean ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-1 py-0.5 border border-emerald-200 text-[10px]">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                Clean
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-slate-600 font-normal bg-slate-100 px-1 py-0.5 border border-slate-200 text-[10px]">
                                In Review
                              </span>
                            )}
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 font-bold text-slate-900">
                            {p.lastName}, {p.firstName}
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 text-slate-700">
                            {p.dob} ({p.age}y, {p.gender})
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 font-mono text-slate-600">
                            {p.mrn}
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 text-slate-800">
                            <span className="bg-slate-100 px-1.5 py-0.5 border border-slate-200 text-[10px]">
                              {p.visitCategory}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 text-slate-700 truncate max-w-[170px]" title={p.primaryInsurance.name}>
                            {p.primaryInsurance.name}
                          </td>
                          <td className="py-1.5 px-2 border-r border-slate-200 text-slate-700">
                            {p.provider}
                          </td>
                          <td className="py-1.5 px-2 text-center">
                            {isOpen ? (
                              <button
                                type="button"
                                onClick={() => handleSelectTab(p.id)}
                                className="bg-[#386c99] hover:bg-[#2e5d86] text-white px-2 py-0.5 font-semibold text-[10.5px] cursor-pointer shadow-2xs"
                              >
                                View Tab
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleSelectPatient(p.id)}
                                className="bg-[#1e3f5c] hover:bg-[#152e44] text-white px-2 py-0.5 font-semibold text-[10.5px] cursor-pointer shadow-2xs"
                              >
                                Open Chart
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* ACTIVE PATIENT WORKSPACE (SIDEBAR + CLINICAL DASHBOARD / CHARGE SLIP) */
          <>
            {/* Exact AdvancedMD Patient Details & Timeline Sidebar */}
            <AdvancedMDSidebar
              patient={activePatient}
              activeView={activeView}
              onChangeView={(view) => setActiveView(view)}
              onUpdatePatientDetails={handleUpdatePatientDetails}
              onSelectTimelineEvent={(ev) => {
                if (ev.type === 'chargeSlip') {
                  setActiveView('chargeSlip');
                } else {
                  setActiveView('clinical');
                }
              }}
            />

            {/* View Content (Chart Note Workspace vs. Billing Module Encounter) */}
            <div className="flex-1 min-w-0 h-full flex flex-col overflow-hidden">
              {activeView === 'clinical' ? (
                <ClinicalDashboard
                  patient={activePatient}
                  onUpdateSoapNote={handleUpdateSoapNote}
                  onUpdateTestStatus={handleUpdateTestStatus}
                  onUpdateVitals={handleUpdateVitals}
                  onToggleTestCode={handleToggleTestCode}
                  onChangeView={(view) => setActiveView(view)}
                  onOpenAudit={() => setIsAuditOpen(true)}
                  onSave={handleSaveRecord}
                />
              ) : (
                <ChargeSlipView
                  patient={activePatient}
                  onUpdateBilledItems={handleUpdateBilledItems}
                  onUpdateNote={handleUpdateChargeNote}
                  onOpenAudit={() => setIsAuditOpen(true)}
                  onUpdatePatientAppointment={handleUpdateAppointmentTime}
                  onUpdateVitals={handleUpdateVitals}
                  onToggleTestCode={handleToggleTestCode}
                  onChangeView={(view) => setActiveView(view)}
                  onUpdateTemplateName={handleUpdateTemplateName}
                />
              )}
            </div>
          </>
        )}
      </main>

      {/* AI Billing Assistant Audit Modal */}
      <AuditModal
        isOpen={isAuditOpen}
        onClose={() => setIsAuditOpen(false)}
        auditResult={auditResult}
        billedItems={activePatient.chargeSlip.billedItems}
        patientName={`${activePatient.lastName}, ${activePatient.firstName}`}
        insuranceName={activePatient.primaryInsurance.name}
        onAutoFix={handleAutoFix}
        onClaimSubmitted={() => {
          setIsAuditOpen(false);
          setShowNextPatientModal(true);
        }}
      />

      {/* Billing Good / Next Patient Success Modal */}
      {showNextPatientModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-emerald-600 shadow-2xl rounded-none w-full max-w-md p-5 text-center font-sans space-y-4">
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base">Billing Approved for Patient #{activePatientIndex + 1}!</h3>
              <p className="text-emerald-700 font-semibold text-xs mt-1">
                AI Audit confirms: "Billing is Good" (0 Errors / Clean Claim)
              </p>
              <p className="text-slate-500 text-[11px] mt-1">
                Patient {activePatient.lastName}, {activePatient.firstName} ({activePatient.visitCategory}) claim transmitted successfully.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-2 text-[11px] text-slate-600 font-mono">
              Completed Practice Progress: <strong>{cleanCount} / {patients.length} Patients</strong> Clean
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowNextPatientModal(false)}
                className="flex-1 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded text-xs"
              >
                Stay on Patient
              </button>
              <button
                onClick={handleProceedNext}
                className="flex-1 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded text-xs flex items-center justify-center gap-1.5"
              >
                <span>Next Patient →</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Guided Tour Interactive Mouse Cursor Overlay */}
      <GuidedTourOverlay
        isActive={isTourActive}
        patient={activePatient}
        onFinish={() => {
          setIsTourActive(false);
          window.scrollTo({ left: 0, top: 0 });
          if (document.documentElement) document.documentElement.scrollLeft = 0;
          if (document.body) document.body.scrollLeft = 0;
        }}
        onChangeView={(view) => setActiveView(view)}
        onUpdateBilledItems={handleUpdateBilledItems}
        onUpdatePatientAppointment={handleUpdateAppointmentTime}
        onStepMessage={(msg) => setTourMessage(msg)}
        onOpenAudit={() => setIsAuditOpen(true)}
      />

      {/* Native Gemini AI Medical Billing Chatbot */}
      <GeminiChatbot
        isInspectActive={isInspectActive}
        onToggleInspect={() => setIsInspectActive(!isInspectActive)}
        inspectContext={inspectContext}
        onClearInspect={() => setInspectContext(null)}
        onStartTour={() => setIsTourActive(true)}
        tourMessage={tourMessage}
      />
    </div>
  );
}
