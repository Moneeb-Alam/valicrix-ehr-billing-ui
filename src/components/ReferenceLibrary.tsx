import React, { useState } from 'react';
import { DIAGNOSTIC_TESTS_REFERENCE, TestReferenceItem } from '../data/referenceData';
import {
  BookOpen,
  Search,
  Filter,
  Play,
  Pause,
  RotateCcw,
  Stethoscope,
  Activity,
  FileCode,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  Layers,
  Info,
  Tv,
  Microscope,
  ListOrdered,
  Tag,
  FileText
} from 'lucide-react';

export const ReferenceLibrary: React.FC = () => {
  const [subTab, setSubTab] = useState<'dictionary' | 'visuals'>('dictionary');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedTestId, setSelectedTestId] = useState<string>('ekg');

  // Video Simulator Player state for Sub-Tab B
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [videoTime, setVideoTime] = useState<number>(0);

  const categories = ['ALL', 'Cardiovascular Diagnostics', 'Laboratory & Phlebotomy', 'Point-of-Care Diagnostics', 'Pulmonary Diagnostics', 'Behavioral Health & Screening', 'Colorectal Cancer Screening', 'Geriatric & Rehabilitation Assessment'];

  // Filter tests for Sub-Tab A
  const filteredTests = DIAGNOSTIC_TESTS_REFERENCE.filter((test) => {
    const matchesCategory = selectedCategory === 'ALL' || test.category === selectedCategory;
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch =
      !searchTerm ||
      test.title.toLowerCase().includes(searchLower) ||
      test.subtitle.toLowerCase().includes(searchLower) ||
      test.cptBreakdown.commercial.code.includes(searchLower) ||
      test.cptBreakdown.medicare.code.includes(searchLower) ||
      test.icd10Chart.some((icd) => icd.code.toLowerCase().includes(searchLower) || icd.description.toLowerCase().includes(searchLower));

    return matchesCategory && matchesSearch;
  });

  const activeVisualTest = DIAGNOSTIC_TESTS_REFERENCE.find((t) => t.id === selectedTestId) || DIAGNOSTIC_TESTS_REFERENCE[0];

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleResetVideo = () => {
    setIsPlaying(false);
    setVideoTime(0);
  };

  return (
    <div className="flex flex-col h-full bg-slate-100 font-sans text-xs overflow-hidden">
      {/* SECTION HEADER & SUB-TAB NAVIGATOR */}
      <div className="bg-[#1e3a8a] text-white px-4 py-2 flex flex-col md:flex-row md:items-center justify-between border-b border-blue-950 shadow-md">
        <div className="flex items-center gap-2 mb-2 md:mb-0">
          <BookOpen className="w-5 h-5 text-sky-300" />
          <div>
            <h1 className="text-sm font-bold tracking-wide uppercase">Test Reference & Knowledge Base</h1>
            <p className="text-[10px] text-sky-200">
              Interactive EHR Coding Dictionary, Diagnostic Guidelines & Medical Visual Demonstration Portal
            </p>
          </div>
        </div>

        {/* SUB-TAB TOGGLES */}
        <div className="flex bg-blue-950/80 p-0.5 rounded border border-sky-700/50">
          <button
            onClick={() => setSubTab('dictionary')}
            className={`px-3 py-1 font-bold text-xs rounded transition-all flex items-center gap-1.5 ${
              subTab === 'dictionary'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-sky-200 hover:bg-white/10'
            }`}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>Sub-Tab A: Code & Guideline Dictionary</span>
          </button>

          <button
            onClick={() => setSubTab('visuals')}
            className={`px-3 py-1 font-bold text-xs rounded transition-all flex items-center gap-1.5 ${
              subTab === 'visuals'
                ? 'bg-sky-500 text-white shadow-xs'
                : 'text-sky-200 hover:bg-white/10'
            }`}
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Sub-Tab B: Visual Demonstration & Clinical Causes</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB A: CODE & GUIDELINE DICTIONARY */}
      {subTab === 'dictionary' && (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* SEARCH & CATEGORY FILTER BAR */}
          <div className="bg-white border-b border-slate-300 p-3 flex flex-wrap items-center gap-3 shadow-2xs">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by test name, CPT code (e.g. 93000, 87880), ICD-10 code (e.g. R07.89), or keywords..."
                className="w-full bg-slate-50 border border-slate-300 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:border-sky-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-semibold text-slate-600">Category:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-slate-50 border border-slate-300 text-slate-800 font-bold px-2 py-1 rounded focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-slate-500 font-mono text-[11px] bg-slate-100 px-2.5 py-1 rounded border border-slate-200">
              Showing <strong>{filteredTests.length}</strong> / {DIAGNOSTIC_TESTS_REFERENCE.length} Diagnostic Tests
            </div>
          </div>

          {/* CARDS CONTAINER */}
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            {filteredTests.length === 0 ? (
              <div className="bg-white border border-slate-300 p-8 text-center text-slate-500 rounded space-y-2">
                <Search className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-bold text-sm">No diagnostic tests match your filter criteria.</p>
                <p className="text-xs">Try clearing your search term or selecting "ALL" categories.</p>
              </div>
            ) : (
              filteredTests.map((test) => (
                <div
                  key={test.id}
                  className="bg-white border border-slate-300 rounded shadow-xs overflow-hidden hover:border-sky-500 transition-colors"
                >
                  {/* TEST CARD HEADER */}
                  <div className="bg-slate-800 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="bg-sky-600 text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                        {test.category}
                      </span>
                      <h2 className="font-bold text-sm text-sky-100">{test.title}</h2>
                    </div>
                    <span className="text-slate-300 text-xs italic hidden sm:inline">{test.subtitle}</span>
                  </div>

                  {/* 4 DISTINCT SUB-SECTIONS */}
                  <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* SUB-SECTION 1: TEST OVERVIEW & DEFINITION */}
                    <div className="bg-sky-50/60 border border-sky-200 rounded p-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-sky-900 border-b border-sky-200 pb-1.5">
                        <Stethoscope className="w-4 h-4 text-sky-700" />
                        <h3 className="font-bold text-xs uppercase tracking-wide">1. Test Overview & Definition</h3>
                      </div>

                      <div className="space-y-1.5 text-[11px] text-slate-700">
                        <p>
                          <strong className="text-slate-900">What it is:</strong> {test.overview.whatItIs}
                        </p>
                        <p>
                          <strong className="text-slate-900">Why it's done:</strong> {test.overview.whyDone}
                        </p>
                      </div>

                      <div>
                        <span className="font-bold text-sky-900 text-[11px] block mb-1">Underlying Clinical Causes:</span>
                        <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-700 font-medium">
                          {test.overview.clinicalCauses.map((cause, idx) => (
                            <li key={idx} className="leading-snug">{cause}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* SUB-SECTION 2: CPT CODE & MODIFIERS BREAKDOWN */}
                    <div className="bg-slate-50 border border-slate-200 rounded p-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-200 pb-1.5">
                        <Tag className="w-4 h-4 text-indigo-600" />
                        <h3 className="font-bold text-xs uppercase tracking-wide">2. CPT Code & Modifiers Breakdown</h3>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[11px]">
                        {/* Commercial Rules */}
                        <div className="bg-white p-2 border border-blue-200 rounded">
                          <span className="font-bold text-blue-900 text-[10px] uppercase block mb-1">Commercial Payers</span>
                          <div className="font-mono font-bold text-slate-900 text-xs">
                            CPT {test.cptBreakdown.commercial.code}
                            {test.cptBreakdown.commercial.modifier && (
                              <span className="ml-1 text-emerald-600 bg-emerald-50 px-1 rounded border border-emerald-300">
                                {test.cptBreakdown.commercial.modifier}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-600 mt-1 leading-tight">{test.cptBreakdown.commercial.rules}</p>
                        </div>

                        {/* Medicare Rules */}
                        <div className="bg-white p-2 border border-amber-200 rounded">
                          <span className="font-bold text-amber-900 text-[10px] uppercase block mb-1">Medicare Payers</span>
                          <div className="font-mono font-bold text-slate-900 text-xs">
                            {test.cptBreakdown.medicare.code}
                            {test.cptBreakdown.medicare.modifier && (
                              <span className="ml-1 text-amber-700 bg-amber-50 px-1 rounded border border-amber-300">
                                {test.cptBreakdown.medicare.modifier}
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-600 mt-1 leading-tight">{test.cptBreakdown.medicare.rules}</p>
                        </div>
                      </div>

                      <div className="bg-indigo-50/50 p-2 border border-indigo-100 text-[10px] text-indigo-900 rounded font-mono">
                        💡 <strong>Coding Note:</strong> {test.cptBreakdown.notes}
                      </div>
                    </div>

                    {/* SUB-SECTION 3: ICD-10 CODE REFERENCE CHART */}
                    <div className="bg-white border border-slate-200 rounded p-3 space-y-2 lg:col-span-2">
                      <div className="flex items-center gap-1.5 text-slate-800 border-b border-slate-200 pb-1.5">
                        <FileText className="w-4 h-4 text-emerald-600" />
                        <h3 className="font-bold text-xs uppercase tracking-wide">3. ICD-10 Code Reference Chart</h3>
                      </div>

                      <div className="overflow-x-auto">
                        <table className="w-full text-[11px] text-left border-collapse">
                          <thead>
                            <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-300">
                              <th className="p-1.5 w-24">ICD-10 Code</th>
                              <th className="p-1.5">Diagnosis Description</th>
                              <th className="p-1.5 w-48">Category Type</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {test.icd10Chart.map((icd, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="p-1.5 font-mono font-bold text-indigo-900">{icd.code}</td>
                                <td className="p-1.5 text-slate-800">{icd.description}</td>
                                <td className="p-1.5">
                                  <span
                                    className={`inline-block px-1.5 py-0.5 text-[10px] font-semibold rounded ${
                                      icd.categoryType === 'Primary Diagnosis'
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : icd.categoryType === 'Screening / Baseline'
                                        ? 'bg-blue-100 text-blue-800'
                                        : icd.categoryType === 'Risk Factor / Underlying'
                                        ? 'bg-amber-100 text-amber-800'
                                        : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {icd.categoryType}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* SUB-SECTION 4: SELECTION HIERARCHY / RULES */}
                    <div className="bg-amber-50/50 border border-amber-200 rounded p-3 space-y-2 lg:col-span-2">
                      <div className="flex items-center gap-1.5 text-amber-900 border-b border-amber-200 pb-1.5">
                        <ListOrdered className="w-4 h-4 text-amber-700" />
                        <h3 className="font-bold text-xs uppercase tracking-wide">
                          4. Selection Hierarchy / Diagnosis Coding Priority Rules
                        </h3>
                      </div>

                      <div className="space-y-1 text-[11px] text-slate-800">
                        {test.hierarchyRules.map((rule, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-white p-2 rounded border border-amber-200/80">
                            <span className="font-mono font-bold text-amber-800 min-w-[18px] text-center bg-amber-100 rounded px-1 text-[10px]">
                              #{idx + 1}
                            </span>
                            <p className="flex-1">{rule}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB B: VISUAL DEMONSTRATION & CLINICAL CAUSES */}
      {subTab === 'visuals' && (
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* LEFT SELECTOR: List of all 12 diagnostic tests */}
          <div className="w-full md:w-72 bg-slate-800 text-white border-r border-slate-700 flex flex-col min-h-0">
            <div className="p-2.5 bg-slate-900 border-b border-slate-700 font-bold text-xs text-sky-300 uppercase tracking-wide flex items-center justify-between">
              <span>Select Diagnostic Test (12)</span>
              <Microscope className="w-4 h-4 text-sky-400" />
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-700/60 text-xs">
              {DIAGNOSTIC_TESTS_REFERENCE.map((test, index) => {
                const isSelected = test.id === selectedTestId;
                return (
                  <button
                    key={test.id}
                    onClick={() => {
                      setSelectedTestId(test.id);
                      setIsPlaying(false);
                      setVideoTime(0);
                    }}
                    className={`w-full text-left p-2.5 transition-colors flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-sky-700 text-white font-bold border-l-4 border-sky-300'
                        : 'text-slate-300 hover:bg-slate-700/50'
                    }`}
                  >
                    <span className="font-mono text-[10px] bg-slate-900 px-1.5 py-0.5 rounded text-sky-300">
                      #{index + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate text-[11px]">{test.title}</div>
                      <div className="text-[10px] opacity-75 truncate">{test.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CENTER VISUAL CONTAINER */}
          <div className="flex-1 bg-slate-100 overflow-y-auto p-4 space-y-5">
            {/* ACTIVE TEST HEADER */}
            <div className="bg-white border border-slate-300 rounded p-4 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <span className="bg-sky-100 text-sky-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase font-mono">
                  {activeVisualTest.category}
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-1">{activeVisualTest.title}</h2>
                <p className="text-xs text-slate-600">{activeVisualTest.subtitle}</p>
              </div>

              <div className="flex items-center gap-2 bg-slate-50 p-2 rounded border border-slate-200 font-mono text-[11px]">
                <span className="font-bold text-slate-700">CPT:</span>
                <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded font-bold">{activeVisualTest.cptBreakdown.commercial.code}</span>
                <span className="font-bold text-slate-700 ml-2">Medicare:</span>
                <span className="bg-amber-600 text-white px-1.5 py-0.5 rounded font-bold">{activeVisualTest.cptBreakdown.medicare.code}</span>
              </div>
            </div>

            {/* EMBEDDED VIDEO DEMONSTRATION PLAYER PLACEHOLDER */}
            <div className="bg-slate-900 rounded border-2 border-slate-800 text-white overflow-hidden shadow-lg relative">
              <div className="bg-slate-950 px-3 py-1.5 flex items-center justify-between border-b border-slate-800 text-xs">
                <div className="flex items-center gap-2 text-sky-300 font-semibold truncate">
                  <Tv className="w-4 h-4 text-sky-400" />
                  <span className="truncate">{activeVisualTest.visualWalkthrough.videoTitle}</span>
                </div>
                <span className="bg-emerald-900 text-emerald-300 font-mono text-[10px] px-2 py-0.5 rounded border border-emerald-700">
                  HD Clinical Video Simulation
                </span>
              </div>

              {/* VIDEO SIMULATOR SCREEN */}
              <div className="relative aspect-video bg-gradient-to-br from-slate-950 via-slate-900 to-sky-950 flex flex-col items-center justify-center p-6 text-center select-none">
                {/* VIDEO GRAPHIC OVERLAY */}
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />

                <div className="z-10 max-w-md space-y-3">
                  <div className="w-16 h-16 bg-sky-500/20 rounded-full flex items-center justify-center mx-auto border-2 border-sky-400 text-sky-300 animate-pulse">
                    <Microscope className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-sm text-white">{activeVisualTest.visualWalkthrough.videoTitle}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    {isPlaying
                      ? `[SIMULATION PLAYING] Demonstrating clinical procedure: ${activeVisualTest.visualWalkthrough.patientPrep.slice(0, 110)}...`
                      : 'Click Play to launch interactive step-by-step clinical video walkthrough & equipment demonstration.'}
                  </p>
                </div>

                {/* PLAY / PAUSE CONTROLS OVERLAY */}
                <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-xs p-2 rounded border border-slate-800 flex items-center justify-between gap-3 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePlayPause}
                      className="bg-sky-600 hover:bg-sky-500 text-white p-1.5 rounded flex items-center gap-1 font-bold transition-colors"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isPlaying ? 'Pause' : 'Play Video'}</span>
                    </button>

                    <button
                      onClick={handleResetVideo}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-300 p-1.5 rounded transition-colors"
                      title="Reset Video"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 bg-slate-800 h-2 rounded overflow-hidden relative">
                    <div
                      className="bg-sky-400 h-full transition-all duration-300"
                      style={{ width: isPlaying ? '65%' : '0%' }}
                    />
                  </div>

                  <span className="text-slate-400 text-[10px]">
                    {isPlaying ? '02:15 / 03:30' : '00:00 / 03:30'}
                  </span>
                </div>
              </div>
            </div>

            {/* STEP-BY-STEP VISUAL DIAGRAM CARDS */}
            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-sky-700" />
                <span>Interactive Clinical Workflow & Equipment Operation</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* CARD 1: PATIENT PREPARATION */}
                <div className="bg-white border border-slate-300 rounded p-3.5 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-sky-900 text-xs">1. Patient Preparation & Technique</span>
                    <span className="bg-sky-100 text-sky-800 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded">
                      Step 1
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">
                    {activeVisualTest.visualWalkthrough.patientPrep}
                  </p>
                </div>

                {/* CARD 2: HOW EQUIPMENT WORKS */}
                <div className="bg-white border border-slate-300 rounded p-3.5 shadow-2xs space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-indigo-900 text-xs">2. Equipment & Diagnostic Mechanism</span>
                    <span className="bg-indigo-100 text-indigo-800 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded">
                      Step 2
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">
                    {activeVisualTest.visualWalkthrough.equipmentWorking}
                  </p>
                </div>

                {/* CARD 3: MEDICAL INDICATIONS & CAUSES */}
                <div className="bg-white border border-slate-300 rounded p-3.5 shadow-2xs space-y-2 md:col-span-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
                    <span className="font-bold text-emerald-900 text-xs">3. Medical Indications & Clinical Causes</span>
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold px-1.5 py-0.5 rounded">
                      Step 3
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-sans">
                    {activeVisualTest.visualWalkthrough.medicalIndications}
                  </p>
                </div>
              </div>
            </div>

            {/* DIAGRAM STEPS GRID */}
            <div className="bg-white border border-slate-300 rounded p-4 shadow-2xs space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wide text-slate-800 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Procedure Step-by-Step Execution Sequence</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {activeVisualTest.visualWalkthrough.diagramSteps.map((step) => (
                  <div
                    key={step.stepNumber}
                    className="bg-slate-50 border border-slate-200 p-3 rounded flex flex-col justify-between space-y-2 hover:border-sky-400 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="w-5 h-5 bg-sky-700 text-white rounded-full font-mono text-[10px] font-bold flex items-center justify-center">
                          {step.stepNumber}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">Step #{step.stepNumber}</span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900">{step.title}</h4>
                      <p className="text-[11px] text-slate-600 mt-1 leading-snug">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
