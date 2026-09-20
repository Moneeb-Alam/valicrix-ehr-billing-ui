import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Patient, BilledItem, CPTCode, Vitals } from '../types';
import { CPT_CODES, ICD10_CODES } from '../data/codes';
import { AdvancedMDRightSidebar } from './AdvancedMDRightSidebar';
import {
  Search,
  Plus,
  Trash2,
  Check,
  ShieldAlert,
  Zap,
  AlertCircle,
  Info,
  Eraser,
  Clock,
  Calculator,
  ShieldCheck,
  AlertTriangle,
  GripVertical,
  ListOrdered,
  Sparkles,
  ArrowDownUp,
  Loader2,
  RotateCcw,
  MessageSquare,
  Mail,
  Calendar,
  Folder,
  MinusCircle,
  Menu,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  CheckCircle2,
  X,
  ArrowDownToLine
} from 'lucide-react';
import { runBillingAudit } from '../utils/auditRules';
import { autoSequenceClaim } from '../utils/sequencingEngine';

const MAX_ICD_LIMIT = 12;

const PROBLEM_ORIENTED_EM_CODES = [
  '99202', '99203', '99204', '99205',
  '99211', '99212', '99213', '99214', '99215'
];

const PREVENTATIVE_EM_CODES = [
  '99381', '99382', '99383', '99384', '99385', '99386', '99387',
  '99391', '99392', '99393', '99394', '99395', '99396', '99397'
];

const isProblemOrientedEm = (cptCode: string): boolean => {
  return PROBLEM_ORIENTED_EM_CODES.includes(cptCode.trim().toUpperCase());
};

const isPreventativeEm = (cptCode: string): boolean => {
  return PREVENTATIVE_EM_CODES.includes(cptCode.trim().toUpperCase());
};

const isRoutineExamZCode = (icd: string): boolean => {
  return /^Z00(\.|$)/i.test(icd.trim());
};

const isNonRoutineZCode = (icd: string): boolean => {
  const norm = icd.trim().toUpperCase();
  return norm.startsWith('Z') && !isRoutineExamZCode(norm);
};

interface ToastAlert {
  id: string;
  type: 'error' | 'warning' | 'info';
  title: string;
  message: string;
}

interface ChargeSlipViewProps {
  patient: Patient;
  onUpdateBilledItems: (items: BilledItem[]) => void;
  onUpdateNote: (note: string) => void;
  onOpenAudit: () => void;
  onUpdatePatientAppointment?: (time: string) => void;
  onUpdateVitals?: (updated: Partial<Vitals>) => void;
  onToggleTestCode?: (cptCode: string, testName: string, isChecked: boolean) => void;
  onChangeView?: (view: 'clinical' | 'chargeSlip') => void;
  onUpdateTemplateName?: (template: string) => void;
}

export const ChargeSlipView: React.FC<ChargeSlipViewProps> = ({
  patient,
  onUpdateBilledItems,
  onUpdateNote,
  onOpenAudit,
  onUpdatePatientAppointment,
  onUpdateVitals,
  onToggleTestCode,
  onChangeView,
  onUpdateTemplateName
}) => {
  const [cptSearch, setCptSearch] = useState('');
  const [icdSearch, setIcdSearch] = useState('');
  const [icdResults, setIcdResults] = useState<{ code: string; description: string; isUnspecified?: boolean }[]>([]);
  const [isSearchingIcd, setIsSearchingIcd] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'charge_slip' | 'appointment'>('appointment');
  const [providerValue, setProviderValue] = useState<string>('ZUCKER - ZUCKERMAN,CHRISTINA,PA');
  const [refProviderValue, setRefProviderValue] = useState<string>('ROSENFELD,BORIS');
  const [isHold, setIsHold] = useState<boolean>(false);
  const [isHighPriority, setIsHighPriority] = useState<boolean>(false);
  const [templateName, setTemplateName] = useState<string>(patient.chargeSlip.templateName || 'INTERNAL');
  const [isTxHistoryOpen, setIsTxHistoryOpen] = useState<boolean>(true);
  const [activeCardId, setActiveCardId] = useState<string | null>(
    patient.chargeSlip.billedItems[0]?.id || null
  );
  const [isSummaryDragOver, setIsSummaryDragOver] = useState<boolean>(false);

  // Modern Error UI & Toast Notifications
  const [activeToast, setActiveToast] = useState<ToastAlert | null>(null);
  const [isRedAlertActive, setIsRedAlertActive] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const shakeTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const alertTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const toastTimeoutRef = useRef<NodeJS.Timeout | null>(null);


  // Parse patient's documented diagnoses from assessment for quick linking & dragging
  const patientDiagnoses = useMemo(() => {
    const text = patient.soapNote?.assessment || '';
    const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
    const result: { code: string; description: string }[] = [];
    for (const line of lines) {
      const match = line.match(/^([A-TV-Z][0-9][0-9A-Z]?(?:\.[0-9A-Z]{1,4})?)\s+(.+)$/);
      if (match) {
        result.push({ code: match[1], description: match[2] });
      }
    }
    return result;
  }, [patient.soapNote?.assessment]);

  // Synchronize templateName when switching patients
  useEffect(() => {
    if (patient.chargeSlip?.templateName) {
      setTemplateName(patient.chargeSlip.templateName);
    }
  }, [patient.id, patient.chargeSlip?.templateName]);

  // Expandable sections for PHYSICAL THERAPY Procedure Panel
  const [ptGroupsExpanded, setPtGroupsExpanded] = useState<Record<string, boolean>>({
    evaluations: true,
    therapeutic: true,
    modalities: true
  });
  const togglePtGroup = (group: string) => {
    setPtGroupsExpanded((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  // Expandable sections for NCV Procedure Panel
  const [ncvProcExpanded, setNcvProcExpanded] = useState<Record<string, boolean>>({
    ncs: true,
    emg: true
  });
  const toggleNcvProc = (group: string) => {
    setNcvProcExpanded((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  // Expandable sections for NCV Diagnosis Panel (Dark Blue Accordion Headers)
  const [ncvDxExpanded, setNcvDxExpanded] = useState<Record<string, boolean>>({
    carpal_neuropathy: true,
    radiculopathy: true
  });
  const toggleNcvDx = (group: string) => {
    setNcvDxExpanded((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  // Pre-populated NCV ICD-10 Lists
  const ncvCarpalNeuropathyCodes = [
    { code: 'G56.00', description: 'CARPAL TUNNEL SYNDROME, UNSPECIFIED UPPER LIMB' },
    { code: 'G56.01', description: 'CARPAL TUNNEL SYNDROME, RIGHT UPPER LIMB' },
    { code: 'G56.02', description: 'CARPAL TUNNEL SYNDROME, LEFT UPPER LIMB' },
    { code: 'G62.9', description: 'POLYNEUROPATHY, UNSPECIFIED' },
    { code: 'G60.9', description: 'HEREDITARY AND IDIOPATHIC NEUROPATHY, UNSPECIFIED' },
    { code: 'G57.00', description: 'LESION OF SCIATIC NERVE, UNSPECIFIED LOWER LIMB' }
  ];

  const ncvRadiculopathyCodes = [
    { code: 'M54.14', description: 'RADICULOPATHY, THORACIC REGION' },
    { code: 'M54.16', description: 'RADICULOPATHY, LUMBAR REGION' },
    { code: 'M54.12', description: 'RADICULOPATHY, CERVICAL REGION' },
    { code: 'M54.17', description: 'RADICULOPATHY, LUMBOSACRAL REGION' },
    { code: 'M54.10', description: 'RADICULOPATHY, SITE UNSPECIFIED' }
  ];

  // Drag & Drop state for CPT cards and ICD pills
  const cptCardsContainerRef = useRef<HTMLDivElement>(null);
  const [draggedCptIndex, setDraggedCptIndex] = useState<number | null>(null);
  const [dragOverCptIndex, setDragOverCptIndex] = useState<number | null>(null);
  const [draggedIcdState, setDraggedIcdState] = useState<{ cardId: string; icdIndex: number } | null>(null);
  const [dragOverIcdState, setDragOverIcdState] = useState<{ cardId: string; icdIndex: number } | null>(null);
  const [sequenceNotice, setSequenceNotice] = useState<string | null>(null);
  const [showAddLinkedMenu, setShowAddLinkedMenu] = useState<boolean>(false);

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
      if (!target.closest('#add-linked-billing-container')) {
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

  const billedItems = patient.chargeSlip.billedItems;
  const auditResult = runBillingAudit(billedItems, patient);

  // Global unique ICD-10 diagnosis codes across entire Charge Slip (CMS-1500 claim level)
  const globalUniqueIcds = useMemo(() => {
    const set = new Set<string>();
    billedItems.forEach((item) => {
      (item.linkedIcd10s || []).forEach((dx) => {
        const clean = dx.trim().toUpperCase();
        if (clean) set.add(clean);
      });
    });
    return Array.from(set);
  }, [billedItems]);

  const usedIcdSlots = globalUniqueIcds.length;
  const remainingIcdSlots = Math.max(0, MAX_ICD_LIMIT - usedIcdSlots);

  // Trigger error alert with red border, brief shake animation, and modern toast
  const triggerErrorAlert = (
    message: string,
    type: 'error' | 'warning' | 'info' = 'error',
    title?: string
  ) => {
    setIsRedAlertActive(true);
    setIsShaking(true);

    if (shakeTimeoutRef.current) clearTimeout(shakeTimeoutRef.current);
    shakeTimeoutRef.current = setTimeout(() => {
      setIsShaking(false);
    }, 600);

    if (alertTimeoutRef.current) clearTimeout(alertTimeoutRef.current);
    alertTimeoutRef.current = setTimeout(() => {
      setIsRedAlertActive(false);
    }, 3800);

    setActiveToast({
      id: `toast-${Date.now()}`,
      type,
      title:
        title ||
        (type === 'error'
          ? 'CMS-1500 Limit Error'
          : type === 'warning'
          ? 'Coding Rule Alert'
          : 'Billing Notice'),
      message
    });

    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setActiveToast(null);
    }, 4800);
  };

  // Cross-validation and 12-ICD limit validator
  const validateIcdAddition = (
    icdCode: string,
    _targetCardId?: string | null
  ): { allowed: boolean; reason?: 'limit_reached' | 'em_z00_conflict' | 'preventative_z_conflict'; message?: string } => {
    const normIcd = icdCode.trim().toUpperCase();
    if (!normIcd) return { allowed: false };

    // Rule A (Problem-Oriented E/M):
    // If the Charge Slip contains a standard E/M code (e.g., 99213, 99214, 99215),
    // strictly block the addition of any Preventative/Routine Z-code starting with Z00. (e.g., Z00.00).
    const hasProblemOriented = billedItems.some((item) => isProblemOrientedEm(item.cptCode));
    if (hasProblemOriented && isRoutineExamZCode(normIcd)) {
      return {
        allowed: false,
        reason: 'em_z00_conflict',
        message: 'Routine exam codes (Z00.XXX) cannot be billed with problem-oriented E/M.'
      };
    }

    // Rule B (Preventative Visits):
    // If the Charge Slip contains a Preventative E/M (e.g., 99395, 99396, 99397), allow Z00.XXX codes.
    // However, strictly block any other Z-series codes from being added, as per the custom practice rule.
    const hasPreventative = billedItems.some((item) => isPreventativeEm(item.cptCode));
    if (hasPreventative && isNonRoutineZCode(normIcd)) {
      return {
        allowed: false,
        reason: 'preventative_z_conflict',
        message: 'Preventative visits only permit routine Z-codes (Z00.XXX). Other Z-series codes are blocked by practice rule.'
      };
    }

    // Maximum 12 ICD Limit:
    // If code is not already part of the claim and claim reached 12 codes:
    const isAlreadyOnClaim = globalUniqueIcds.includes(normIcd);
    if (!isAlreadyOnClaim && globalUniqueIcds.length >= MAX_ICD_LIMIT) {
      return {
        allowed: false,
        reason: 'limit_reached',
        message: 'CMS-1500 Limit Reached: Maximum 12 ICD-10 codes allowed.'
      };
    }

    return { allowed: true };
  };

  const appointmentTime = patient.appointmentTime || '09:15 AM';
  const dosDate = patient.dosDate || '08/04/2026';


  // Live NIH Clinical Tables ICD-10 API Fetch with 300ms Debounce
  useEffect(() => {
    const query = icdSearch.trim();
    if (!query) {
      setIcdResults([]);
      setIsSearchingIcd(false);
      return;
    }

    setIsSearchingIcd(true);
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(query)}&maxList=50`
        );
        if (response.ok) {
          const data = await response.json();
          // NLM API response format: [totalCount, [codes], extra, [[code, description], ...]]
          const rawPairs: [string, string][] = data[3] || [];
          const formatted = rawPairs.map(([code, name]) => ({
            code,
            description: name,
            isUnspecified: name.toLowerCase().includes('unspecified')
          }));
          setIcdResults(formatted);
        } else {
          // Fallback to local filtering
          const fallback = ICD10_CODES.filter(
            (icd) =>
              icd.code.toLowerCase().includes(query.toLowerCase()) ||
              icd.description.toLowerCase().includes(query.toLowerCase())
          );
          setIcdResults(fallback);
        }
      } catch (err) {
        console.error('Error fetching ICD-10 codes from NIH API:', err);
        const fallback = ICD10_CODES.filter(
          (icd) =>
            icd.code.toLowerCase().includes(query.toLowerCase()) ||
            icd.description.toLowerCase().includes(query.toLowerCase())
        );
        setIcdResults(fallback);
      } finally {
        setIsSearchingIcd(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [icdSearch]);

  // Categories list
  const categories = [
    'ALL',
    'EM VISIT',
    'PREVENTIVE / CPE',
    'AWV / WELLNESS',
    'INJECTIONS',
    'PHYSICAL THERAPY',
    'CLIA WAIVED / LABS',
    'REPORTING CODES',
    'PAIN ASSESSMENT'
  ];

  // Filtered CPT Codes
  const filteredCpts = CPT_CODES.filter((cpt) => {
    const matchesCategory = selectedCategory === 'ALL' || cpt.category === selectedCategory;
    const matchesSearch =
      cpt.code.toLowerCase().includes(cptSearch.toLowerCase()) ||
      cpt.description.toLowerCase().includes(cptSearch.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Filtered ICD10 Codes
  const filteredIcds = ICD10_CODES.filter((icd) =>
    icd.code.toLowerCase().includes(icdSearch.toLowerCase()) ||
    icd.description.toLowerCase().includes(icdSearch.toLowerCase())
  );

  // Auto-Sequence Claim Handler (CPT Hierarchy + ICD Sequencing)
  const handleAutoSequence = () => {
    if (billedItems.length === 0) return;
    const sequenced = autoSequenceClaim(billedItems);
    onUpdateBilledItems(sequenced);
    setSequenceNotice('Claim Auto-Sequenced! (CPT Hierarchy & ICD Rules Applied)');
    setTimeout(() => setSequenceNotice(null), 3500);
  };

  // Add CPT to charge slip (Inherits ICD-10s from Top CPT if slip is not empty)
  const handleAddCpt = (cpt: CPTCode) => {
    const existing = billedItems.find((b) => b.cptCode === cpt.code);
    if (existing) {
      setActiveCardId(existing.id);
      return;
    }

    // Top CPT ICD Inheritance logic:
    // 1. If slip is empty (billedItems.length === 0), start with empty array []
    // 2. If slip is not empty, copy ICD-10s array from top CPT (billedItems[0])
    const inheritedIcds = billedItems.length > 0 ? [...billedItems[0].linkedIcd10s] : [];

    const newItem: BilledItem = {
      id: `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      cptCode: cpt.code,
      description: cpt.description,
      modifier: cpt.isCliaWaived ? 'QW' : '',
      pos: '11',
      units: 1,
      fee: cpt.defaultFee || 0,
      linkedIcd10s: inheritedIcds
    };

    const updated = [...billedItems, newItem];
    onUpdateBilledItems(updated);
    setActiveCardId(newItem.id);
  };

  // Add custom searched CPT if not found in list (Inherits ICD-10s from Top CPT if slip is not empty)
  const handleAddCustomCpt = () => {
    if (!cptSearch.trim()) return;
    const codeClean = cptSearch.trim().toUpperCase();

    const inheritedIcds = billedItems.length > 0 ? [...billedItems[0].linkedIcd10s] : [];

    const newItem: BilledItem = {
      id: `item-custom-${Date.now()}`,
      cptCode: codeClean,
      description: `SEARCHED PROCEDURE (${codeClean})`,
      modifier: '',
      pos: '11',
      units: 1,
      fee: 100,
      linkedIcd10s: inheritedIcds
    };
    onUpdateBilledItems([...billedItems, newItem]);
    setActiveCardId(newItem.id);
    setCptSearch('');
  };

  // Helper to lookup or construct CPT object
  const getCptDetails = (code: string): CPTCode => {
    const found = CPT_CODES.find((c) => c.code.toUpperCase() === code.toUpperCase());
    if (found) return found;

    const fallbackMap: Record<string, { description: string; fee: number }> = {
      'G0009': { description: 'ADMINISTRATION OF PNEUMOCOCCAL VACCINE', fee: 35 },
      '2010F': { description: 'VITAL SIGNS DOCUMENTED AND REVIEWED', fee: 0 },
      '3008F': { description: 'BODY MASS INDEX DOCD', fee: 0 },
      'G8417': { description: 'BMI DOC ABV NML PARAM & F/U PLN DOCD', fee: 0 },
      'G8418': { description: 'BMI DOC BLW NML PARAM & F/U PLN DOCD', fee: 0 },
      'G8419': { description: 'BMI DOCUMENTED OUTSIDE NORMAL PARAMETERS', fee: 0 },
      '2000F': { description: 'BLOOD PRESSURE MEASURED', fee: 0 },
      '3074F': { description: 'SYST BP LT 130 MM HG', fee: 0 },
      '3075F': { description: 'SYST BP GE 130 - 139MM HG', fee: 0 },
      '3077F': { description: 'SYST BP >= 140 MM HG', fee: 0 },
      '3078F': { description: 'DIAST BP LT 80 MM HG', fee: 0 },
      '3080F': { description: 'DIAST BP >= 90 MM HG', fee: 0 },
      '1159F': { description: 'MEDICATION LIST DOCUMENTED IN MEDICAL RECORD', fee: 0 },
      '1160F': { description: 'RVW MEDS BY RX/DR IN RCRD', fee: 0 },
      '99213': { description: 'OFFICE/OUTPATIENT VISIT EST', fee: 145 },
      'G0558': { description: 'ADVANCED PRIMARY CARE MANAGEMENT', fee: 85 },
      '99497': { description: 'FIVE WISHES / ADVANCE CARE PLANNING', fee: 95 },
      'G0557': { description: 'ADVANCED PRIMARY CARE MANAGEMENT', fee: 105 },
      'G0537': { description: 'ADMINISTRATION OF A STANDARDIZED ASSESSMENT', fee: 40 },
      '94010': { description: 'BREATHING CAPACITY TEST', fee: 88 },
      '90471': { description: 'IMMUNIZATION ADMIN', fee: 32 },
      'G0136': { description: 'SOCIAL DETERMINATE', fee: 45 },
      'G0444': { description: 'ANNUAL DEPRESSION SCR 5 TO 15 MN', fee: 38 },
      'G0538': { description: 'ATHEROSCLEROTIC CARDIOVASCULAR RISK', fee: 65 },
      'G0442': { description: 'ALCOHOL SCREEN', fee: 35 },
      'G0556': { description: 'ADVANCED PRIMARY CARE MANAGEMENT', fee: 125 },
      '93000': { description: 'ROUTINE EKG 12 LEAD', fee: 110 },
      '96127': { description: 'BRIEF EMOTIONAL/BEHAV ASSESS', fee: 15 },
      '99051': { description: 'MED SERV EVE/WKEND/HOLIDAY', fee: 40 },
      'G0328': { description: 'COLOREC CA SCR; FOB TST IMMUNO 1-3', fee: 30 },
      '87426': { description: 'RAPID COVID TEST', fee: 42 },
      '87804': { description: 'INFLUENZA ASSAY W/OPTIC', fee: 48 },
      '87880': { description: 'STREP A ASSAY W/OPTIC', fee: 36 },
      '99000': { description: 'SPECIMEN HANDLING OFFICE-LAB', fee: 15 },
      '36415': { description: 'ROUTINE VENIPUNCTURE', fee: 25 },
      '81003': { description: 'URINALYSIS AUTO W/O SCOPE', fee: 18 },
      '3017F': { description: 'COLORECTAL CANCER SCREENING RESULTS DOCUMENTED', fee: 0 },
      '3023F': { description: 'SPIROMETRY RESULTS DOCUMENTED', fee: 0 },
      '3011F': { description: 'LIPID PANEL RESULTS DOCUMENTED', fee: 0 },
      '1125F': { description: 'AMNT PAIN NOTED PAIN PRSNT', fee: 0 },
      '1126F': { description: 'AMNT PAIN NOTED NONE PRSNT', fee: 0 },
      '85025': { description: 'COMPLETE BLOOD COUNT W/ AUTO DIFF (CBC)', fee: 40 },
      '80053': { description: 'COMPREHENSIVE METABOLIC PANEL (CMP)', fee: 65 },
      '80061': { description: 'LIPID PANEL (CHOLESTEROL, TRIG, HDL, LDL)', fee: 55 },
      '83036': { description: 'RAPID POC HBA1C TEST', fee: 35 },
      'J3420': { description: 'INJECTION VITAMIN B-12 CYANCOBALAMIN', fee: 20 },
      'J1100': { description: 'INJECTION DEXAMETHASONE SODIUM PHOSPHATE', fee: 25 },
      'J1885': { description: 'INJECTION KETOROLAC TROMETHAMINE', fee: 30 },
      // PHYSICAL THERAPY
      '97161': { description: 'PT EVALUATION LOW COMPLEXITY (30 MIN)', fee: 140 },
      '97162': { description: 'PT EVALUATION MOD COMPLEXITY (45 MIN)', fee: 175 },
      '97163': { description: 'PT EVALUATION HIGH COMPLEXITY (60 MIN)', fee: 210 },
      '97110': { description: 'THERAPEUTIC EXERCISES (EACH 15 MIN)', fee: 55 },
      '97112': { description: 'NEUROMUSCULAR RE-EDUCATION (EACH 15 MIN)', fee: 60 },
      '97140': { description: 'MANUAL THERAPY TECHNIQUES (EACH 15 MIN)', fee: 50 },
      '97530': { description: 'THERAPEUTIC ACTIVITIES (EACH 15 MIN)', fee: 65 },
      '97010': { description: 'HOT / COLD PACKS THERAPY', fee: 25 },
      '97014': { description: 'ELECTRICAL STIMULATION (UNATTENDED)', fee: 30 },
      '97032': { description: 'ELECTRICAL STIMULATION (MANUAL, EACH 15 MIN)', fee: 40 },
      // NCV / EMG
      '95907': { description: 'NERVE CONDUCTION STUDIES 1-2 STUDIES', fee: 120 },
      '95908': { description: 'NERVE CONDUCTION STUDIES 3-4 STUDIES', fee: 165 },
      '95909': { description: 'NERVE CONDUCTION STUDIES 5-6 STUDIES', fee: 210 },
      '95910': { description: 'NERVE CONDUCTION STUDIES 7-8 STUDIES', fee: 260 },
      '95911': { description: 'NERVE CONDUCTION STUDIES 9-10 STUDIES', fee: 310 },
      '95912': { description: 'NERVE CONDUCTION STUDIES 11-12 STUDIES', fee: 360 },
      '95913': { description: 'NERVE CONDUCTION STUDIES 13+ STUDIES', fee: 420 },
      '95885': { description: 'NEEDLE EMG EA EXTR SPEC TEST W/NERVE CONDUCTION', fee: 145 },
      '95886': { description: 'NEEDLE EMG COMPL NON-EXTR SPEC W/NERVE CONDUCTION', fee: 195 }
    };

    const fb = fallbackMap[code.toUpperCase()];
    return {
      code: code.toUpperCase(),
      description: fb?.description || `PROCEDURE (${code.toUpperCase()})`,
      category: 'REPORTING CODES',
      defaultFee: fb?.fee || 0
    };
  };

  // Toggle CPT code on/off charge slip
  const handleToggleCptCode = (code: string) => {
    const upperCode = code.toUpperCase();
    const bloodWorkSubtypeCpts = ['85025', '80053', '80061', '83036'];
    const existing = billedItems.find((b) => b.cptCode.toUpperCase() === upperCode);

    if (existing) {
      const updated = billedItems.filter((b) => b.id !== existing.id);
      onUpdateBilledItems(updated);
      if (activeCardId === existing.id) {
        setActiveCardId(updated[0]?.id || null);
      }
    } else {
      let updatedItems = [...billedItems];

      // If adding a blood work panel subtype (CBC, CMP, Lipid, HbA1c), enforce single subtype:
      if (bloodWorkSubtypeCpts.includes(upperCode)) {
        updatedItems = updatedItems.filter((b) => !bloodWorkSubtypeCpts.includes(b.cptCode.toUpperCase()));

        // Auto-add Venipuncture (36415) if missing
        if (!updatedItems.some((b) => b.cptCode.toUpperCase() === '36415')) {
          const veniObj = getCptDetails('36415');
          const primaryDx = updatedItems[0]?.linkedIcd10s[0] || 'Z00.00';
          updatedItems.push({
            id: `cpt-36415-${Date.now()}`,
            cptCode: '36415',
            description: veniObj.description,
            modifier: '',
            pos: '11',
            units: 1,
            fee: veniObj.defaultFee,
            linkedIcd10s: [primaryDx],
          });
        }
      }

      const cptObj = getCptDetails(upperCode);
      const primaryDx = updatedItems[0]?.linkedIcd10s[0] || 'Z00.00';
      const newItem: BilledItem = {
        id: `cpt-${upperCode.toLowerCase()}-${Date.now()}`,
        cptCode: upperCode,
        description: cptObj.description,
        modifier: ['81003', '87880', '87804', '82274', '83036'].includes(upperCode) ? 'QW' : '',
        pos: '11',
        units: 1,
        fee: cptObj.defaultFee,
        linkedIcd10s: [primaryDx],
      };

      updatedItems.push(newItem);
      onUpdateBilledItems(updatedItems);
      setActiveCardId(newItem.id);
    }
  };

  // Helper renderer for CPT buttons with hover states and pointer cursor (standard click to add)
  const renderCptButton = (code: string, customLabel?: string) => {
    const cptObj = getCptDetails(code);
    const isBilled = billedItems.some((b) => b.cptCode.toUpperCase() === code.toUpperCase());
    const label = customLabel || cptObj.description;

    return (
      <button
        key={code}
        type="button"
        onClick={() => handleToggleCptCode(code)}
        className={`w-full text-left px-2 py-1 flex items-center text-[10px] font-sans transition-all duration-150 rounded-xs border mb-0.5 cursor-pointer select-none group ${
          isBilled
            ? 'bg-[#a3b8d0] hover:bg-[#92a9c4] border-[#5578a0] text-slate-950 font-bold shadow-2xs'
            : 'bg-white hover:bg-slate-100 hover:border-slate-300 text-slate-800 hover:text-slate-950 shadow-2xs'
        }`}
        title={`Click to add to Charge Slip Summary: ${cptObj.code} - ${cptObj.description}`}
      >
        <div className="flex items-center gap-1.5 min-w-0 pr-1 w-full">
          <span className="w-3 text-center shrink-0 font-bold text-sky-900">
            {isBilled ? '✓' : ''}
          </span>
          <span className="font-mono font-bold shrink-0 text-slate-900 group-hover:text-blue-900">{code}</span>
          <span className="truncate text-[10px] uppercase text-slate-700 group-hover:text-slate-900">{label}</span>
        </div>
      </button>
    );
  };

  // Add custom searched ICD-10 code globally to all CPT cards
  const handleAddCustomIcd = () => {
    if (!icdSearch.trim()) return;
    const dxCode = icdSearch.trim().toUpperCase();
    handleGlobalApplyIcd(dxCode);
    setIcdSearch('');
  };

  // Clear all items from charge slip
  const handleClearSlip = () => {
    onUpdateBilledItems([]);
    setActiveCardId(null);
  };

  // Remove CPT from charge slip
  const handleRemoveCpt = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = billedItems.filter((item) => item.id !== id);
    onUpdateBilledItems(updated);
    if (activeCardId === id) {
      setActiveCardId(updated[0]?.id || null);
    }
  };

  // CPT Card Drag & Drop Handlers (HTML5 Drag and Drop API)
  const handleCptDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', `cpt:${index}`);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedCptIndex(index);
  };

  const handleCptDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverCptIndex !== index) {
      setDragOverCptIndex(index);
    }
    handleCardsContainerDragOver(e as React.DragEvent<HTMLDivElement>);
  };

  const handleCptDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleCptDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedCptIndex === null || draggedCptIndex === targetIndex) {
      setDraggedCptIndex(null);
      setDragOverCptIndex(null);
      return;
    }
    const updated = [...billedItems];
    const [moved] = updated.splice(draggedCptIndex, 1);
    updated.splice(targetIndex, 0, moved);
    onUpdateBilledItems(updated);
    setDraggedCptIndex(null);
    setDragOverCptIndex(null);
  };

  const handleCptDragEnd = () => {
    setDraggedCptIndex(null);
    setDragOverCptIndex(null);
  };

  // Auto-scroll handler for CPT cards container during drag-and-drop
  const handleCardsContainerDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const container = cptCardsContainerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const offsetY = e.clientY - rect.top;
    const containerHeight = rect.height;

    const edgeThreshold = 70; // 70px detection zone from top and bottom edges

    if (offsetY < edgeThreshold) {
      // Near top edge - scroll container upwards
      const intensity = Math.max(0.25, (edgeThreshold - offsetY) / edgeThreshold);
      container.scrollTop -= Math.ceil(14 * intensity);
    } else if (offsetY > containerHeight - edgeThreshold) {
      // Near bottom edge - scroll container downwards
      const intensity = Math.max(0.25, (offsetY - (containerHeight - edgeThreshold)) / edgeThreshold);
      container.scrollTop += Math.ceil(14 * intensity);
    }
  };

  // ICD-10 Pill Drag & Drop Handlers inside a specific CPT card
  const handleIcdDragStart = (e: React.DragEvent, cardId: string, icdIndex: number) => {
    e.stopPropagation(); // Stop propagation so CPT card drag isn't triggered
    e.dataTransfer.setData('text/plain', `icd:${cardId}:${icdIndex}`);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedIcdState({ cardId, icdIndex });
  };

  const handleIcdDragOver = (e: React.DragEvent, cardId: string, icdIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (!dragOverIcdState || dragOverIcdState.cardId !== cardId || dragOverIcdState.icdIndex !== icdIndex) {
      setDragOverIcdState({ cardId, icdIndex });
    }
  };

  const handleIcdDrop = (e: React.DragEvent, cardId: string, targetIcdIndex: number) => {
    e.preventDefault();
    e.stopPropagation();
    if (!draggedIcdState || draggedIcdState.cardId !== cardId) {
      setDraggedIcdState(null);
      setDragOverIcdState(null);
      return;
    }
    const fromIndex = draggedIcdState.icdIndex;
    if (fromIndex === targetIcdIndex) {
      setDraggedIcdState(null);
      setDragOverIcdState(null);
      return;
    }
    const updated = billedItems.map((item) => {
      if (item.id === cardId) {
        const icds = [...item.linkedIcd10s];
        const [moved] = icds.splice(fromIndex, 1);
        icds.splice(targetIcdIndex, 0, moved);
        return { ...item, linkedIcd10s: icds };
      }
      return item;
    });
    onUpdateBilledItems(updated);
    setDraggedIcdState(null);
    setDragOverIcdState(null);
  };

  const handleIcdDragEnd = (e: React.DragEvent) => {
    e.stopPropagation();
    setDraggedIcdState(null);
    setDragOverIcdState(null);
  };

  // GLOBAL ICD APPLICATION (CASCADE DOWN TO ALL CPT CARDS)
  const handleGlobalApplyIcd = (icdCode: string) => {
    const normIcd = icdCode.trim().toUpperCase();
    if (!normIcd) return;

    if (billedItems.length === 0) {
      triggerErrorAlert(
        `Please select a CPT procedure code first before linking diagnosis ${normIcd}.`,
        'info',
        'Procedure Required'
      );
      return;
    }

    // Check if ALL CPT cards already contain this ICD-10 code
    const allHaveIt = billedItems.every((item) =>
      (item.linkedIcd10s || []).some((code) => code.trim().toUpperCase() === normIcd)
    );

    if (allHaveIt) {
      // Remove from all CPT cards if already present in all
      const updated = billedItems.map((item) => ({
        ...item,
        linkedIcd10s: item.linkedIcd10s.filter((code) => code.trim().toUpperCase() !== normIcd)
      }));
      onUpdateBilledItems(updated);
      setSequenceNotice(`Unlinked diagnosis ${normIcd} from all procedures`);
      setTimeout(() => setSequenceNotice(null), 2500);
      return;
    }

    // Validate addition against 12-ICD limit and cross-validation coding rules
    const validation = validateIcdAddition(normIcd);
    if (!validation.allowed) {
      triggerErrorAlert(
        validation.message || 'Diagnosis code cannot be added due to billing rules.',
        validation.reason === 'limit_reached' ? 'error' : 'warning',
        validation.reason === 'limit_reached' ? 'CMS-1500 Limit Reached' : 'Coding Rule Alert'
      );
      return;
    }

    // Push ICD-10 code into linkedIcd10s of EVERY CPT card (if not already present)
    const updated = billedItems.map((item) => {
      if (item.linkedIcd10s.some((code) => code.trim().toUpperCase() === normIcd)) {
        return item;
      }
      return {
        ...item,
        linkedIcd10s: [...item.linkedIcd10s, normIcd]
      };
    });

    onUpdateBilledItems(updated);
    setSequenceNotice(`Linked diagnosis ${normIcd} across claim`);
    setTimeout(() => setSequenceNotice(null), 2500);
  };

  // Unlink specific ICD from card
  const handleUnlinkIcd = (cardId: string, icdCode: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const normIcd = icdCode.trim().toUpperCase();
    const updated = billedItems.map((item) => {
      if (item.id === cardId) {
        return {
          ...item,
          linkedIcd10s: item.linkedIcd10s.filter((c) => c.trim().toUpperCase() !== normIcd)
        };
      }
      return item;
    });
    onUpdateBilledItems(updated);
  };

  // Link specific ICD to single card
  const handleLinkIcdToCard = (cardId: string, icdCode: string) => {
    const normIcd = icdCode.trim().toUpperCase();
    if (!normIcd) return;

    const target = billedItems.find((b) => b.id === cardId);
    if (!target) return;

    if (target.linkedIcd10s.some((c) => c.trim().toUpperCase() === normIcd)) {
      return; // Already linked to this card
    }

    // Validate addition
    const validation = validateIcdAddition(normIcd, cardId);
    if (!validation.allowed) {
      triggerErrorAlert(
        validation.message || 'Diagnosis code cannot be linked.',
        validation.reason === 'limit_reached' ? 'error' : 'warning',
        validation.reason === 'limit_reached' ? 'CMS-1500 Limit Reached' : 'Coding Rule Alert'
      );
      return;
    }

    const updated = billedItems.map((item) => {
      if (item.id === cardId) {
        return {
          ...item,
          linkedIcd10s: [...item.linkedIcd10s, normIcd]
        };
      }
      return item;
    });

    onUpdateBilledItems(updated);
    setSequenceNotice(`Linked ${normIcd} to ${target.cptCode}`);
    setTimeout(() => setSequenceNotice(null), 2500);
  };

  // Handle drops onto Charge Slip Summary container or empty dropzone
  const handleSummaryDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsSummaryDragOver(false);
    const textData = e.dataTransfer.getData('text/plain');

    // 1. CPT code dragged from procedure library
    if (textData.startsWith('cpt_code:')) {
      const code = textData.replace('cpt_code:', '').trim();
      if (code) {
        const existing = billedItems.find((b) => b.cptCode.toUpperCase() === code.toUpperCase());
        if (!existing) {
          handleToggleCptCode(code);
          setSequenceNotice(`Added procedure ${code} to charge slip`);
          setTimeout(() => setSequenceNotice(null), 2500);
        } else {
          setActiveCardId(existing.id);
          setSequenceNotice(`Selected existing procedure ${code}`);
          setTimeout(() => setSequenceNotice(null), 2000);
        }
      }
      return;
    }

    // 2. ICD code dragged from diagnosis library
    if (textData.startsWith('icd_code:')) {
      const code = textData.replace('icd_code:', '').trim();
      if (code) {
        if (billedItems.length > 0) {
          if (activeCardId) {
            handleLinkIcdToCard(activeCardId, code);
            const activeCard = billedItems.find((b) => b.id === activeCardId);
            setSequenceNotice(`Linked diagnosis ${code} to ${activeCard?.cptCode || 'selected procedure'}`);
          } else {
            handleGlobalApplyIcd(code);
            setSequenceNotice(`Linked diagnosis ${code} to charge slip`);
          }
        } else {
          setSequenceNotice(`Please add a CPT procedure first before linking diagnosis ${code}`);
        }
        setTimeout(() => setSequenceNotice(null), 3000);
      }
      return;
    }

    // 3. Existing CPT card reorder dropped on container
    if (textData.startsWith('cpt:')) {
      const sourceIndex = parseInt(textData.replace('cpt:', ''), 10);
      if (!isNaN(sourceIndex) && sourceIndex >= 0 && sourceIndex < billedItems.length) {
        handleCptDrop(e, billedItems.length - 1);
      }
      return;
    }
  };

  // Move CPT card up or down
  const handleMoveCpt = (index: number, direction: -1 | 1, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= billedItems.length) return;
    const updated = [...billedItems];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    onUpdateBilledItems(updated);
  };

  // Global toolbar actions
  const handleSave = () => {
    setSequenceNotice('Encounter & Charge Slip Saved Successfully');
    setTimeout(() => setSequenceNotice(null), 3500);
  };

  const handleCancel = () => {
    setSequenceNotice('Changes Reverted to Last Saved State');
    setTimeout(() => setSequenceNotice(null), 3000);
  };

  const handleSign = () => {
    setSequenceNotice('Encounter Signed by Provider (ZUCKERMAN,CHRISTINA,PA)');
    setTimeout(() => setSequenceNotice(null), 3500);
  };

  const handleAddLinked = () => {
    if (activeCardId) {
      const active = billedItems.find(b => b.id === activeCardId);
      if (active) {
        // Prompt or link next available diagnosis from patient
        const availableIcd = patient.diagnosisList.find(d => !active.linkedIcd10s.some(code => code.toUpperCase() === d.code.toUpperCase()));
        if (availableIcd) {
          handleLinkIcdToCard(activeCardId, availableIcd.code);
          return;
        }
      }
    }
    setSequenceNotice('Select a CPT card and click a diagnosis code on the left to link');
    setTimeout(() => setSequenceNotice(null), 3500);
  };

  const handlePrint = () => {
    window.print();
  };

  // Update card fields (Modifier, POS, Units)
  const handleUpdateCardField = (id: string, field: keyof BilledItem, value: any) => {
    const updated = billedItems.map((item) => {
      if (item.id === id) {
        return { ...item, [field]: value };
      }
      return item;
    });
    onUpdateBilledItems(updated);
  };

  // Quick Auto-Apply Rules Buttons
  const applyAfterHoursCode = () => {
    if (billedItems.some(b => b.cptCode === '99051')) return;
    const primaryDx = billedItems[0]?.linkedIcd10s[0] || 'Z00.00';
    onUpdateBilledItems([
      ...billedItems,
      {
        id: `cpt-99051-${Date.now()}`,
        cptCode: '99051',
        description: 'SERVICE PROVIDED IN OFFICE DURING EVENING/WEEKEND HOURS',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 40,
        linkedIcd10s: [primaryDx]
      }
    ]);
  };

  const applyBmiQualityCPTs = () => {
    const primaryDx = billedItems.flatMap(i => i.linkedIcd10s).find(dx => dx.startsWith('Z68')) || 'Z68.32';
    const hasI10 = billedItems.flatMap(i => i.linkedIcd10s).includes('I10');
    const hasE66 = billedItems.flatMap(i => i.linkedIcd10s).some(dx => dx.startsWith('E66'));

    const dx2010 = [primaryDx, ...(hasI10 ? ['I10'] : [])];
    const dx3008 = [primaryDx, ...(hasE66 ? ['E66.9'] : [])];

    let newItems = [...billedItems];

    if (!newItems.some(b => b.cptCode === '2010F')) {
      newItems.push({
        id: `cpt-2010f-${Date.now()}`,
        cptCode: '2010F',
        description: 'VITAL SIGNS DOCUMENTED AND REVIEWED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: dx2010
      });
    }

    if (!newItems.some(b => b.cptCode === '3008F')) {
      newItems.push({
        id: `cpt-3008f-${Date.now()}`,
        cptCode: '3008F',
        description: 'BODY MASS INDEX DOCD',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: dx3008
      });
    }

    if (!newItems.some(b => b.cptCode === 'G0147')) {
      newItems.push({
        id: `cpt-g0147-${Date.now()}`,
        cptCode: 'G0147',
        description: 'BMI COUNSELING & FOLLOW-UP PLAN DOCUMENTED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [primaryDx]
      });
    }

    onUpdateBilledItems(newItems);
  };

  const applyBPQualityCPTs = () => {
    let newItems = [...billedItems];
    const sys = patient.vitals.bpSystolic;
    const dia = patient.vitals.bpDiastolic;

    const sysCode = sys >= 140 ? '3077F' : sys >= 130 ? '3075F' : '3074F';
    const diaCode = dia >= 90 ? '3080F' : dia >= 80 ? '3079F' : '3078F';

    if (!newItems.some(b => b.cptCode === '2000F')) {
      newItems.push({
        id: `cpt-2000f-${Date.now()}`,
        cptCode: '2000F',
        description: 'BLOOD PRESSURE MEASURED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }

    if (!newItems.some(b => ['3074F', '3075F', '3077F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-sys-${Date.now()}`,
        cptCode: sysCode,
        description: `SYST BP RECORDED (${sys} mmHg)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }

    if (!newItems.some(b => ['3078F', '3079F', '3080F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-dia-${Date.now()}`,
        cptCode: diaCode,
        description: `DIAST BP RECORDED (${dia} mmHg)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }

    onUpdateBilledItems(newItems);
  };

  const applyLdlQualityCPT = () => {
    let newItems = [...billedItems];
    const ldlLab = patient.labs.find(l => /ldl|cholesterol/i.test(l.testName));
    const ldlVal = ldlLab ? parseInt(ldlLab.value) || 120 : 120;

    const ldlCode = ldlVal >= 130 ? '3050F' : ldlVal >= 100 ? '3049F' : '3048F';
    const hldDx = billedItems.flatMap(i => i.linkedIcd10s).find(dx => dx.startsWith('E78') || dx.startsWith('E11')) || 'E78.2';

    if (!newItems.some(b => ['3048F', '3049F', '3050F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-ldl-${Date.now()}`,
        cptCode: ldlCode,
        description: `LDL-C RESULT RECORDED (${ldlVal} mg/dL)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [hldDx]
      });
    }

    onUpdateBilledItems(newItems);
  };

  const applyHbA1cQualityCPT = () => {
    let newItems = [...billedItems];
    const a1cLab = patient.labs.find(l => /hba1c|a1c/i.test(l.testName));
    const a1cVal = a1cLab ? parseFloat(a1cLab.value) || 7.5 : 7.5;

    const a1cCode = a1cVal > 9.0 ? '3046F' : a1cVal >= 7.0 ? '3051F' : '3044F';
    const dmDx = billedItems.flatMap(i => i.linkedIcd10s).find(dx => dx.startsWith('E11') || dx.startsWith('E10')) || 'E11.9';

    if (!newItems.some(b => ['3044F', '3051F', '3046F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-a1c-${Date.now()}`,
        cptCode: a1cCode,
        description: `MOST RECENT HBA1C LEVEL (${a1cVal}%)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [dmDx]
      });
    }

    onUpdateBilledItems(newItems);
  };

  // Check if time is outside standard 9:00 AM - 5:00 PM range
  const isTimeOutside9to5 = (timeStr: string): boolean => {
    if (!timeStr) return false;
    const upper = timeStr.toUpperCase().trim();
    if (upper.includes('SAT') || upper.includes('SUN') || upper.includes('WEEKEND') || upper.includes('AFTER')) {
      return true;
    }
    const match = upper.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/);
    if (!match) return false;
    let hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const ampm = match[3] || (upper.includes('PM') ? 'PM' : upper.includes('AM') ? 'AM' : '');

    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    const totalMinutes = hours * 60 + minutes;
    return totalMinutes < 540 || totalMinutes > 1020; // 9:00 AM (540m) - 5:00 PM (1020m)
  };

  const isAfterHours = isTimeOutside9to5(appointmentTime);

  // Handle appointment time change + auto-inject 99051 code if outside 9am-5pm
  const handleAppointmentTimeChange = (newTime: string) => {
    if (onUpdatePatientAppointment) {
      onUpdatePatientAppointment(newTime);
    }
    if (isTimeOutside9to5(newTime)) {
      const has99051 = billedItems.some(b => b.cptCode === '99051');
      if (!has99051) {
        const primaryDx = billedItems[0]?.linkedIcd10s[0] || 'Z00.00';
        onUpdateBilledItems([
          ...billedItems,
          {
            id: `cpt-99051-${Date.now()}`,
            cptCode: '99051',
            description: 'MED SERV EVE/WKEND/HOLIDAY',
            modifier: '',
            pos: '11',
            units: 1,
            fee: 40.00,
            linkedIcd10s: [primaryDx]
          }
        ]);
      }
    }
  };

  // Auto-Apply Quality Rules (BMI, BP, LDL, HbA1c) + Auto-Sequence Claim
  const handleAutoApplyQualityRulesAndSequence = () => {
    let newItems = [...billedItems];

    // 1. BMI Quality (Age >= 18)
    if (patient.age >= 18) {
      if (!newItems.some(b => b.cptCode === '2010F')) {
        newItems.push({
          id: `cpt-2010f-${Date.now()}`,
          cptCode: '2010F',
          description: 'VITAL SIGNS DOCUMENTED AND REVIEWED',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: ['Z00.00']
        });
      }
      if (!newItems.some(b => b.cptCode === '3008F')) {
        newItems.push({
          id: `cpt-3008f-${Date.now()}`,
          cptCode: '3008F',
          description: `BODY MASS INDEX DOCD (${patient.vitals.bmi})`,
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: ['Z00.00']
        });
      }
      const bmiVal = parseFloat(patient.vitals.bmi) || 24;
      if ((bmiVal > 25 || bmiVal < 18.5) && !newItems.some(b => b.cptCode === 'G0147')) {
        newItems.push({
          id: `cpt-g0147-${Date.now()}`,
          cptCode: 'G0147',
          description: 'COUNSELING AND BEHAVIOR MODIFICATION FOR WEIGHT CONTROL',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 35,
          linkedIcd10s: [bmiVal > 25 ? 'E66.9' : 'R63.6']
        });
      }
    }

    // 2. BP Quality
    const sys = patient.vitals.bpSystolic;
    const dia = patient.vitals.bpDiastolic;
    const sysCode = sys >= 140 ? '3077F' : sys >= 130 ? '3075F' : '3074F';
    const diaCode = dia >= 90 ? '3080F' : '3078F';

    if (!newItems.some(b => b.cptCode === '2000F')) {
      newItems.push({
        id: `cpt-2000f-${Date.now()}`,
        cptCode: '2000F',
        description: 'BLOOD PRESSURE MEASURED',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }
    if (!newItems.some(b => ['3074F', '3075F', '3077F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-sys-${Date.now()}`,
        cptCode: sysCode,
        description: `SYST BP RECORDED (${sys} mmHg)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }
    if (!newItems.some(b => ['3078F', '3079F', '3080F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-dia-${Date.now()}`,
        cptCode: diaCode,
        description: `DIAST BP RECORDED (${dia} mmHg)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: ['I10']
      });
    }

    // 3. LDL Cholesterol Quality
    const ldlLab = patient.labs.find(l => /ldl|cholesterol/i.test(l.testName));
    const ldlVal = ldlLab ? parseInt(ldlLab.value) || 120 : 120;
    const ldlCode = ldlVal >= 130 ? '3050F' : ldlVal >= 100 ? '3049F' : '3048F';
    const hldDx = newItems.flatMap(i => i.linkedIcd10s).find(dx => dx.startsWith('E78') || dx.startsWith('E11')) || 'E78.2';

    if (!newItems.some(b => ['3048F', '3049F', '3050F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-ldl-${Date.now()}`,
        cptCode: ldlCode,
        description: `LDL-C RESULT RECORDED (${ldlVal} mg/dL)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [hldDx]
      });
    }

    // 4. HbA1c Diabetes Quality
    const a1cLab = patient.labs.find(l => /hba1c|a1c/i.test(l.testName));
    const a1cVal = a1cLab ? parseFloat(a1cLab.value) || 7.5 : 7.5;
    const a1cCode = a1cVal > 9.0 ? '3046F' : a1cVal >= 7.0 ? '3051F' : '3044F';
    const dmDx = newItems.flatMap(i => i.linkedIcd10s).find(dx => dx.startsWith('E11') || dx.startsWith('E10')) || 'E11.9';

    if (!newItems.some(b => ['3044F', '3051F', '3046F'].includes(b.cptCode))) {
      newItems.push({
        id: `cpt-a1c-${Date.now()}`,
        cptCode: a1cCode,
        description: `MOST RECENT HBA1C LEVEL (${a1cVal}%)`,
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [dmDx]
      });
    }

    // 5. Smoking Cessation Counseling & Quality Tracking
    const smokingData = patient.smokingCessation;
    const planText = patient.soapNote?.plan || '';
    const assessText = patient.soapNote?.assessment || '';
    const isScenarioA = smokingData?.scenario === 'A' ||
      /greater than 3 minutes up to 10 minutes/i.test(planText) ||
      (!smokingData && assessText.includes('F17.200'));
    const isScenarioB = smokingData?.scenario === 'B' ||
      /greater than 10 minutes/i.test(planText) ||
      (!smokingData && assessText.includes('F17.210'));

    if (isScenarioA) {
      const smokingIcd = 'F17.200';
      if (!newItems.some(b => b.cptCode === '99406')) {
        newItems.push({
          id: `cpt-99406-${Date.now()}`,
          cptCode: '99406',
          description: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTERMEDIATE 3-10 MIN',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 35.00,
          linkedIcd10s: [smokingIcd],
        });
      }
      if (!newItems.some(b => b.cptCode === '4000F')) {
        newItems.push({
          id: `cpt-4000f-${Date.now()}`,
          cptCode: '4000F',
          description: 'TOBACCO USE CESSATION INTERVENTION, COUNSELING',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [smokingIcd],
        });
      }
      if (!newItems.some(b => b.cptCode === '1034F')) {
        newItems.push({
          id: `cpt-1034f-${Date.now()}`,
          cptCode: '1034F',
          description: 'CURRENT TOBACCO SMOKER SCREENED (INTERMEDIATE)',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [smokingIcd],
        });
      }
    } else if (isScenarioB) {
      const smokingIcd = 'F17.210';
      if (!newItems.some(b => b.cptCode === '99407')) {
        newItems.push({
          id: `cpt-99407-${Date.now()}`,
          cptCode: '99407',
          description: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTENSIVE >10 MIN',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 65.00,
          linkedIcd10s: [smokingIcd],
        });
      }
      if (!newItems.some(b => b.cptCode === '4004F')) {
        newItems.push({
          id: `cpt-4004f-${Date.now()}`,
          cptCode: '4004F',
          description: 'TOBACCO USE CESSATION INTERVENTION, PHARMACOTHERAPY',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [smokingIcd],
        });
      }
      if (!newItems.some(b => b.cptCode === '1036F')) {
        newItems.push({
          id: `cpt-1036f-${Date.now()}`,
          cptCode: '1036F',
          description: 'CURRENT TOBACCO SMOKER SCREENED (INTENSIVE)',
          modifier: '',
          pos: '11',
          units: 1,
          fee: 0,
          linkedIcd10s: [smokingIcd],
        });
      }
    }

    // Auto sequence final claim
    const sequenced = autoSequenceClaim(newItems);
    onUpdateBilledItems(sequenced);
    setSequenceNotice('Quality Rules Applied & Claim Auto-Sequenced!');
    setTimeout(() => setSequenceNotice(null), 3500);
  };

  const activeCard = billedItems.find((item) => item.id === activeCardId);

  const renderChargeSlipSummaryGrid = () => (
    <div data-tour="charge-slip-grid" className="w-[320px] shrink-0 flex flex-col h-full overflow-hidden border border-slate-300 bg-white rounded-none shadow-2xs">
      {/* Header */}
      <div className="bg-[#b8d2eb] text-slate-800 px-2 py-0.5 font-bold flex items-center justify-between text-xs border-b border-slate-300 shrink-0">
        <span className="flex items-center gap-1.5">
          <span>Charge Slip Summary</span>
          <span className="bg-slate-200 text-slate-800 text-[10px] px-1.5 py-0.2 rounded-none border border-slate-400 font-mono font-bold">
            {billedItems.length} items
          </span>
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={handleAutoSequence}
            className="bg-white hover:bg-slate-100 text-slate-800 font-bold px-1.5 py-0.5 rounded-none flex items-center gap-1 text-[10px] border border-slate-300 shadow-2xs transition-colors cursor-pointer"
            title="Auto-sequence CPT hierarchy & ICD primary rules"
          >
            <ListOrdered className="w-3 h-3 text-blue-700" />
            <span>Auto-Sequence</span>
          </button>

          <button
            onClick={onOpenAudit}
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-1.5 py-0.5 rounded-none flex items-center gap-1 text-[10px] shadow-2xs transition-colors cursor-pointer"
          >
            <Zap className="w-3 h-3 text-amber-100" />
            <span>Save & Audit</span>
          </button>
        </div>
      </div>

      {/* Drag & Drop Quick Help Strip */}
      <div className="bg-[#e4ebf2] border-b border-slate-300 px-1.5 py-0.5 text-[9px] text-slate-700 flex items-center justify-between shadow-2xs shrink-0">
        <span className="flex items-center gap-1 font-semibold">
          <GripVertical className="w-3 h-3 text-slate-500 shrink-0" />
          <span>Drag cards or ICD pills to reorder</span>
        </span>
        {billedItems[0] && (
          <span className="bg-amber-100 text-amber-900 border border-amber-300 px-1 py-0.1 rounded-none font-bold text-[9px]">
            Primary: {billedItems[0].cptCode}
          </span>
        )}
      </div>

      {/* Cards Scrollable Body & Dropzone */}
      <div
        ref={cptCardsContainerRef}
        onDragEnter={(e) => {
          e.preventDefault();
          setIsSummaryDragOver(true);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          setIsSummaryDragOver(true);
          handleCardsContainerDragOver(e);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setIsSummaryDragOver(false);
          }
        }}
        onDrop={handleSummaryDrop}
        className={`flex-1 overflow-y-auto p-1 space-y-1 transition-colors duration-150 ${
          isSummaryDragOver ? 'bg-blue-50/70 ring-1 ring-blue-300' : 'bg-[#d8e2ee]/50'
        }`}
      >
        {billedItems.length === 0 ? (
          /* Empty Dropzone Area with subtle dashed border and light blue hover tint */
          <div
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              setIsSummaryDragOver(true);
            }}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setIsSummaryDragOver(false);
              }
            }}
            onDrop={handleSummaryDrop}
            className={`m-2 p-8 border-2 border-dashed rounded-md flex flex-col items-center justify-center text-center transition-all duration-200 min-h-[240px] cursor-default ${
              isSummaryDragOver
                ? 'border-blue-500 bg-blue-50/90 text-blue-950 ring-2 ring-blue-300 shadow-inner'
                : 'border-slate-300 bg-white/70 hover:border-slate-400 text-slate-500'
            }`}
          >
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                isSummaryDragOver ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'
              }`}
            >
              {isSummaryDragOver ? (
                <ArrowDownToLine className="w-5 h-5 animate-bounce text-blue-700" />
              ) : (
                <Plus className="w-5 h-5 text-slate-400" />
              )}
            </div>
            <p className="font-bold text-xs text-slate-800 mb-0.5">
              {isSummaryDragOver ? 'Drop Code to Add to Charge Slip' : 'Charge Slip Summary is Empty'}
            </p>
            <p className="text-[10px] text-slate-500 max-w-[210px] leading-relaxed">
              {isSummaryDragOver
                ? 'Release to add procedure (CPT) or diagnosis (ICD-10) code to this encounter'
                : 'Drag and drop CPT or ICD codes from the left column here, or click codes to build claim.'}
            </p>
            <div className="mt-3 flex items-center gap-1.5 text-[9px] font-mono">
              <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-900 border border-blue-200 font-bold">
                CPT Procedures
              </span>
              <span className="text-slate-400">+</span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 font-bold">
                ICD-10 Diagnoses
              </span>
            </div>
          </div>
        ) : (
          billedItems.map((item, index) => {
            const isActive = item.id === activeCardId;
            const isCardDragged = draggedCptIndex === index;
            const isCardDragOver = dragOverCptIndex === index;

            return (
              <div
                key={item.id}
                onClick={() => setActiveCardId(item.id)}
                draggable={true}
                onDragStart={(e) => handleCptDragStart(e, index)}
                onDragOver={(e) => handleCptDragOver(e, index)}
                onDragLeave={handleCptDragLeave}
                onDrop={(e) => {
                  e.preventDefault();
                  const textData = e.dataTransfer.getData('text/plain');
                  if (textData.startsWith('icd_code:')) {
                    e.stopPropagation();
                    const code = textData.replace('icd_code:', '').trim();
                    if (code) {
                      handleLinkIcdToCard(item.id, code);
                      setSequenceNotice(`Linked diagnosis ${code} to ${item.cptCode}`);
                      setTimeout(() => setSequenceNotice(null), 2500);
                    }
                    return;
                  }
                  handleCptDrop(e, index);
                }}
                onDragEnd={handleCptDragEnd}
                className={`border transition-all bg-white rounded-none cursor-pointer relative mb-1 text-xs ${
                  isCardDragged
                    ? 'opacity-30 border-dashed border-sky-500 bg-sky-50/70 scale-[0.98]'
                    : isCardDragOver
                    ? 'border-2 border-sky-600 bg-sky-50 ring-2 ring-sky-400 shadow-md'
                    : isActive
                    ? 'border-[#4d73a5] ring-1 ring-[#4d73a5] shadow-2xs'
                    : 'border-slate-300 hover:border-slate-400'
                }`}
              >
                {/* CPT Header (gray background) with CPT code rendered as a modern rounded pill */}
                <div className="bg-[#e4ebf2] border-b border-slate-300 px-1.5 py-0.5 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-slate-900 min-w-0 pr-1">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-100 text-blue-900 border border-blue-300 shadow-2xs shrink-0">
                      {item.cptCode}
                    </span>
                    <span className="text-[10px] text-slate-800 font-semibold truncate max-w-[130px]" title={item.description}>
                      {item.description}
                    </span>
                    {index === 0 && (
                      <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[8px] font-bold px-1.5 py-0.2 rounded-full shrink-0">
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Menu className="w-3 h-3 text-slate-400 cursor-grab hover:text-slate-700" title="Drag to reorder" />
                    <button
                      onClick={(e) => handleRemoveCpt(item.id, e)}
                      className="text-red-500 hover:text-red-700 p-0.5 cursor-pointer"
                      title="Remove procedure"
                    >
                      <MinusCircle className="w-3.5 h-3.5 text-red-500 hover:text-red-700" />
                    </button>
                  </div>
                </div>

                {/* Card Body: dense compact inputs & linked ICD-10 pills */}
                <div className="p-1 space-y-1 bg-white text-[10px]">
                  {/* Inputs for Mod, POS, Units placed closely together */}
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <span className="text-slate-600 font-bold">Mod:</span>
                      <input
                        type="text"
                        value={item.modifier}
                        onChange={(e) => handleUpdateCardField(item.id, 'modifier', e.target.value)}
                        placeholder=""
                        className="w-10 bg-white border border-slate-300 px-1 py-0 h-4 text-[10px] font-mono focus:outline-none focus:border-sky-600 rounded-none"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-slate-600 font-bold">POS:</span>
                      <select
                        value={item.pos}
                        onChange={(e) => handleUpdateCardField(item.id, 'pos', e.target.value)}
                        className="bg-white border border-slate-300 px-1 py-0 h-4 text-[10px] font-mono rounded-none focus:outline-none"
                      >
                        <option value="11">11</option>
                        <option value="21">21</option>
                        <option value="22">22</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-slate-600 font-bold">Units:</span>
                      <input
                        type="number"
                        min={1}
                        value={item.units}
                        onChange={(e) => handleUpdateCardField(item.id, 'units', parseInt(e.target.value) || 1)}
                        className="w-9 bg-white border border-slate-300 px-1 py-0 h-4 text-[10px] font-mono text-center focus:outline-none focus:border-sky-600 rounded-none"
                      />
                    </div>
                  </div>

                  {/* Diagnosis ICD-10 linked pills (modern rounded pills with subtle green background) */}
                  <div className="flex flex-wrap items-center gap-1 pt-0.5">
                    {item.linkedIcd10s.length === 0 ? (
                      <span className="text-[10px] text-red-600 font-medium italic flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        No ICD-10 linked (Drag Dx from left)
                      </span>
                    ) : (
                      item.linkedIcd10s.map((icd, icdIndex) => {
                        const isPillDragged =
                          draggedIcdState?.cardId === item.id && draggedIcdState?.icdIndex === icdIndex;
                        const isPillDragOver =
                          dragOverIcdState?.cardId === item.id && dragOverIcdState?.icdIndex === icdIndex;

                        return (
                          <div
                            key={`${icd}-${icdIndex}`}
                            draggable={true}
                            onDragStart={(e) => handleIcdDragStart(e, item.id, icdIndex)}
                            onDragOver={(e) => handleIcdDragOver(e, item.id, icdIndex)}
                            onDrop={(e) => handleIcdDrop(e, item.id, icdIndex)}
                            onDragEnd={handleIcdDragEnd}
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all duration-150 shadow-2xs cursor-grab active:cursor-grabbing select-none ${
                              isPillDragged
                                ? 'opacity-30 border-dashed border-emerald-500 bg-emerald-50'
                                : isPillDragOver
                                ? 'border-emerald-600 bg-emerald-100 ring-2 ring-emerald-400 font-bold scale-105 text-emerald-950'
                                : 'bg-emerald-50 text-emerald-900 border border-emerald-300 hover:bg-emerald-100 hover:border-emerald-400'
                            }`}
                            title={`Drag to reorder ICD priority, or click X to unlink ${icd}`}
                          >
                            <GripVertical className="w-2.5 h-2.5 text-emerald-600/70 shrink-0 cursor-grab" />
                            <span>{icd}</span>
                            <button
                              type="button"
                              onClick={(e) => handleUnlinkIcd(item.id, icd, e)}
                              title={`Unlink diagnosis ${icd}`}
                              className="text-emerald-700 hover:text-red-700 ml-0.5 cursor-pointer rounded-full hover:bg-red-50 p-0.5 transition-colors"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Bottom Charge Slip Note */}
      <div className="p-1 bg-slate-100 border-t border-slate-300 space-y-1 text-[11px] shrink-0">
        <label className="font-bold text-slate-700 block text-[10px]">Charge Slip Note:</label>
        <textarea
          value={patient.chargeSlip.chargeSlipNote}
          onChange={(e) => onUpdateNote(e.target.value)}
          rows={2}
          placeholder="Enter encounter billing remarks..."
          className="w-full p-1 border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:border-sky-500 font-mono rounded-none resize-none"
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-[#d8e2ee] font-sans text-xs relative">
      {/* Modern Error UI / Toast Notification */}
      {activeToast && (
        <div
          role="alert"
          className={`fixed top-4 right-6 z-50 flex items-start gap-3 p-3 rounded-lg border shadow-2xl transition-all duration-300 max-w-md backdrop-blur-md animate-fade-in ${
            activeToast.type === 'error'
              ? 'bg-red-50/95 border-[#ef4444] text-red-950 shadow-red-500/25 ring-1 ring-[#ef4444]/30'
              : activeToast.type === 'warning'
              ? 'bg-amber-50/95 border-amber-500 text-amber-950 shadow-amber-500/25 ring-1 ring-amber-400/30'
              : 'bg-sky-50/95 border-sky-500 text-sky-950 shadow-sky-500/25 ring-1 ring-sky-400/30'
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {activeToast.type === 'error' ? (
              <ShieldAlert className="w-5 h-5 text-[#ef4444] animate-pulse" />
            ) : activeToast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-600" />
            ) : (
              <Info className="w-5 h-5 text-sky-600" />
            )}
          </div>
          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center gap-1.5 font-bold text-xs">
              <span className={activeToast.type === 'error' ? 'text-red-900 font-extrabold' : 'text-slate-900'}>
                {activeToast.title}
              </span>
              <span className="text-[9px] px-1.5 py-0.2 rounded font-mono font-bold bg-white/90 border border-slate-300 text-slate-700">
                CMS-1500
              </span>
            </div>
            <p className="text-[11px] font-medium leading-relaxed mt-0.5 text-slate-800">
              {activeToast.message}
            </p>
          </div>
          <button
            onClick={() => setActiveToast(null)}
            className="shrink-0 text-slate-400 hover:text-slate-700 p-0.5 rounded cursor-pointer transition-colors"
            title="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. GLOBAL ADVANCEDMD TOOLBAR */}
      <div className="bg-[#e4ebf2] border-b border-slate-300 px-2 py-1 text-xs shrink-0">
        {/* Row 1: Actions with vertical pipe separators */}
        <div className="flex items-center justify-between pb-1 border-b border-slate-200/90">
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-700">
            <button onClick={handleSave} className="hover:text-blue-900 cursor-pointer font-bold text-slate-800">Save</button>
            <span className="text-slate-400">|</span>
            <button onClick={handleCancel} className="hover:text-blue-900 cursor-pointer text-slate-700">Cancel</button>
            <span className="text-slate-400">|</span>
            <button onClick={onOpenAudit} className="hover:text-blue-900 cursor-pointer font-bold text-blue-800">Review</button>
            <span className="text-slate-400">|</span>
            <button onClick={handleSign} className="hover:text-blue-900 cursor-pointer text-slate-700">Sign</button>
            <span className="text-slate-400">|</span>
            <button onClick={handleClearSlip} className="hover:text-red-700 cursor-pointer text-slate-600">Delete</button>
            <span className="text-slate-400">|</span>

            {/* Add Linked Dropdown with Hover & Click */}
            <div
              id="add-linked-billing-container"
              className="relative inline-block"
              onMouseEnter={handleMouseEnterAddLinked}
              onMouseLeave={handleMouseLeaveAddLinked}
            >
              <button
                type="button"
                onClick={() => setShowAddLinkedMenu((prev) => !prev)}
                className="hover:text-blue-900 cursor-pointer font-bold text-sky-800 flex items-center gap-1 py-0.5"
              >
                <span>Add Linked</span>
                <ChevronDown className="w-3 h-3 text-sky-700" />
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
                          onChangeView?.('clinical');
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-sky-50 font-bold text-sky-900 flex items-center justify-between cursor-pointer"
                      >
                        <span>New Chart Note</span>
                        <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-300 px-1 font-mono font-bold">Clinical</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowAddLinkedMenu(false);
                          setSequenceNotice('Opened Clinical Order dialog (Labs / Diagnostics)');
                          setTimeout(() => setSequenceNotice(null), 3000);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                      >
                        New Order
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowAddLinkedMenu(false);
                          setSequenceNotice('Opened New Prescription (e-Rx) order window');
                          setTimeout(() => setSequenceNotice(null), 3000);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                      >
                        New Prescription
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowAddLinkedMenu(false);
                          setSequenceNotice('Opened Specialty Referral form');
                          setTimeout(() => setSequenceNotice(null), 3000);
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
                          setSequenceNotice('Appended encounter addendum section');
                          setTimeout(() => setSequenceNotice(null), 3000);
                        }}
                        className="w-full text-left px-3 py-1.5 hover:bg-slate-100 text-slate-700 font-medium cursor-pointer"
                      >
                        Addendum / Subnote
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowAddLinkedMenu(false);
                          setSequenceNotice('Patient Education materials generated');
                          setTimeout(() => setSequenceNotice(null), 3000);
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

            <span className="text-slate-400">|</span>
            <button onClick={handlePrint} className="hover:text-blue-900 cursor-pointer text-slate-700">Print</button>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            {sequenceNotice && (
              <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-bold px-2 py-0.2 text-[10px] flex items-center gap-1 rounded-none shadow-2xs">
                <Sparkles className="w-3 h-3 text-emerald-700" />
                <span>{sequenceNotice}</span>
              </span>
            )}

            <button
              data-tour="auto-apply-rules-btn"
              onClick={handleAutoApplyQualityRulesAndSequence}
              className="bg-[#5c85b5] hover:bg-[#4d73a5] text-white font-bold px-2 py-0.5 border border-[#3b629b] text-[10px] flex items-center gap-1 rounded-none shadow-2xs cursor-pointer"
              title="Auto-apply BMI, BP, LDL & HbA1c Quality Rules and sequence claim"
            >
              <Calculator className="w-3 h-3 text-amber-300" />
              <span>Auto-Apply Rules</span>
            </button>

            <button onClick={() => setSequenceNotice('Encounter Audit Log Loaded')} title="History Log" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            </button>
            <button onClick={() => setSequenceNotice('No New Messages')} title="Messages / Chat" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
            </button>
            <button onClick={() => setSequenceNotice('Secure Mailbox Opened')} title="Mail / Messages" className="hover:text-slate-900 p-0.5 cursor-pointer">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        </div>

        {/* Row 2: Providers, Ref. Provider, Search icon, Hold & High Priority */}
        <div className="flex items-center justify-between pt-1 text-[11px]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-700">Provider:</span>
              <select
                value={providerValue}
                onChange={(e) => setProviderValue(e.target.value)}
                className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 rounded-none focus:outline-none"
              >
                <option value="ZUCKER - ZUCKERMAN,CHRISTINA,PA">ZUCKER - ZUCKERMAN,CHRISTINA,PA</option>
                <option value="JONES - JONES,CAME">JONES - JONES,CAME</option>
                <option value="LGOROSTIETA - GOROSTIETA, L, MD">LGOROSTIETA - GOROSTIETA, L, MD</option>
              </select>
            </div>

            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-700">Ref. Provider:</span>
              <div className="flex items-center">
                <input
                  type="text"
                  value={refProviderValue}
                  onChange={(e) => setRefProviderValue(e.target.value)}
                  className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 rounded-none focus:outline-none w-36"
                />
                <button className="bg-slate-200 hover:bg-slate-300 border-t border-r border-b border-slate-300 px-1 py-1 cursor-pointer">
                  <Search className="w-3 h-3 text-slate-600" />
                </button>
              </div>
            </div>

            <label className="flex items-center gap-1 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isHold}
                onChange={(e) => setIsHold(e.target.checked)}
                className="rounded-none text-sky-700 focus:ring-0 w-3 h-3"
              />
              <span>Hold</span>
            </label>

            <label className="flex items-center gap-1 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isHighPriority}
                onChange={(e) => setIsHighPriority(e.target.checked)}
                className="rounded-none text-red-700 focus:ring-0 w-3 h-3"
              />
              <span>High Priority</span>
            </label>
          </div>
        </div>
      </div>

      {/* 3. TABBED NAVIGATION BAR (BLUE STRIP) */}
      <div className="bg-[#41729f] px-2 pt-1 border-b border-[#366189] flex items-center justify-between shrink-0 select-none">
        <div className="flex items-end gap-1">
          <button
            type="button"
            data-tour="appointment-tab"
            onClick={() => setActiveTab('appointment')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeTab === 'appointment'
                ? 'bg-white text-slate-900 border-[#41729f]'
                : 'bg-[#8faecc] hover:bg-[#9fbedc] text-slate-900 border-[#366189]'
            }`}
          >
            Appointment
          </button>
          <button
            type="button"
            data-tour="charge-slip-subtab"
            onClick={() => setActiveTab('charge_slip')}
            className={`px-3 py-1 font-bold text-[11px] border-t border-l border-r rounded-t-xs cursor-pointer transition-colors ${
              activeTab === 'charge_slip'
                ? 'bg-white text-slate-900 border-[#41729f]'
                : 'bg-[#8faecc] hover:bg-[#9fbedc] text-slate-900 border-[#366189]'
            }`}
          >
            Charge Slip
          </button>
        </div>
      </div>

      {/* 4. SUB-HEADER ROW (ONLY IN CHARGE SLIP VIEW) */}
      {activeTab === 'charge_slip' && (
        <div className="bg-[#d8e2ee] border-b border-slate-300 px-3 py-1 flex items-center gap-4 text-xs font-sans shrink-0">
          <div className="flex items-center gap-1">
            <span className="font-bold text-slate-700 text-[11px]">Charge Slip Template:</span>
            <select
              value={templateName}
              onChange={(e) => {
                const newTpl = e.target.value;
                setTemplateName(newTpl);
                onUpdateTemplateName?.(newTpl);
              }}
              className="bg-white border border-slate-300 px-2 py-0.5 text-[11px] font-semibold text-slate-800 rounded-none focus:outline-none cursor-pointer"
            >
              <option value="INTERNAL">INTERNAL</option>
              <option value="PHYSICAL THERAPY">PHYSICAL THERAPY</option>
              <option value="NCV">NCV</option>
              <option value="CPE PREVENTIVE">CPE PREVENTIVE</option>
              <option value="PEDIATRIC">PEDIATRIC</option>
            </select>
            <span className="text-slate-500 cursor-pointer text-xs" title="Template Details">ⓘ</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="font-bold text-slate-700 text-[11px]">Primary Insurance:</span>
            <div className="bg-[#e4ebf2] border border-slate-300 px-2 py-0.5 text-[11px] font-bold text-slate-800 min-w-[120px]">
              {patient.primaryInsurance?.name || 'HEALTHFIRST'}
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="font-bold text-slate-700 text-[11px]">Secondary Insurance:</span>
            <div className="bg-[#e4ebf2] border border-slate-300 px-2 py-0.5 text-[11px] text-slate-400 min-w-[120px]">
              {patient.secondaryInsurance?.name || ''}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'charge_slip' ? (
        /* 3 Column Main Flex Layout */
        <div className="flex flex-row h-full gap-1 p-1 flex-1 min-h-0 overflow-hidden">
        
        {/* LEFT COLUMN: CPT & ICD Code Libraries (flex-1 min-w-0) */}
        <div className="flex-1 min-w-0 flex flex-col gap-1 h-full overflow-hidden">
          {/* Procedure Codes Section */}
          <div className="border border-slate-300 bg-white flex-1 flex flex-col min-h-0 rounded-none shadow-2xs">
            {/* Procedure Codes Header */}
            <div className="bg-[#4d73a5] text-white px-2 py-1 font-bold flex items-center justify-between text-xs border-b border-slate-400">
              <span className="flex items-center gap-1.5 text-white">
                <span>Procedure Codes</span>
              </span>
              <div className="flex items-center gap-2">
                <div className="relative w-56">
                  <input
                    type="text"
                    placeholder="Procedure Search"
                    value={cptSearch}
                    onChange={(e) => setCptSearch(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCustomCpt()}
                    className="w-full bg-white text-slate-900 text-[11px] px-2 py-0.5 pr-6 rounded-none border border-slate-300 font-sans transition-all duration-150 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-400/50 focus:shadow-[0_0_8px_rgba(37,99,235,0.25)]"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute right-1.5 top-1" />
                </div>
              </div>
            </div>

            {/* Main Procedure Grid Body - STRICT SINGLE-COLUMN VERTICAL LIST */}
            <div className="flex-1 overflow-y-auto p-1 text-[10px] bg-[#f0f4f8]">
              {cptSearch.trim() !== '' ? (
                <div className="space-y-1 p-1">
                  <div className="text-[11px] font-bold text-sky-900 bg-sky-100 p-1 border border-sky-300 flex justify-between items-center">
                    <span>Search Results for "{cptSearch}" ({filteredCpts.length} found):</span>
                    <button
                      onClick={() => setCptSearch('')}
                      className="text-[10px] text-sky-700 underline font-normal hover:text-sky-900"
                    >
                      Clear Search
                    </button>
                  </div>
                  <div className="flex flex-col space-y-0.5">
                    {filteredCpts.map((cpt) => renderCptButton(cpt.code, cpt.description))}
                    {filteredCpts.length === 0 && (
                      <div className="text-center py-4 text-slate-600 bg-white border border-slate-200">
                        <p>No prebuilt CPT code found for "{cptSearch}".</p>
                        <button
                          onClick={handleAddCustomCpt}
                          className="mt-1 bg-sky-800 hover:bg-sky-900 text-white px-2 py-1 rounded-none text-xs font-bold"
                        >
                          + Add Custom CPT "{cptSearch.toUpperCase()}"
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : templateName === 'PHYSICAL THERAPY' ? (
                /* PHYSICAL THERAPY TEMPLATE UI: Dense Expandable Blue Headers */
                <div className="grid grid-cols-3 gap-1 divide-x divide-slate-200 h-full min-h-[300px] w-full">
                  {/* GROUP 1: EVALUATIONS */}
                  <div className="space-y-1 pr-0.5">
                    <div>
                      <div
                        onClick={() => togglePtGroup('evaluations')}
                        className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase cursor-pointer select-none hover:bg-[#b8cde4]"
                      >
                        <span className="w-full text-center truncate font-bold">EVALUATIONS</span>
                        <span className="text-[9px] text-[#2c4e7c] font-mono">{ptGroupsExpanded.evaluations ? '▼' : '►'}</span>
                      </div>
                      {ptGroupsExpanded.evaluations && (
                        <div className="space-y-0.5">
                          {renderCptButton('97161', 'PT EVALUATION LOW COMPLEXITY (30 MIN)')}
                          {renderCptButton('97162', 'PT EVALUATION MOD COMPLEXITY (45 MIN)')}
                          {renderCptButton('97163', 'PT EVALUATION HIGH COMPLEXITY (60 MIN)')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GROUP 2: THERAPEUTIC PROCEDURES */}
                  <div className="space-y-1 pl-1 pr-0.5">
                    <div>
                      <div
                        onClick={() => togglePtGroup('therapeutic')}
                        className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase cursor-pointer select-none hover:bg-[#b8cde4]"
                      >
                        <span className="w-full text-center truncate font-bold">THERAPEUTIC PROCEDURES</span>
                        <span className="text-[9px] text-[#2c4e7c] font-mono">{ptGroupsExpanded.therapeutic ? '▼' : '►'}</span>
                      </div>
                      {ptGroupsExpanded.therapeutic && (
                        <div className="space-y-0.5">
                          {renderCptButton('97110', 'THERAPEUTIC EXERCISES (EACH 15 MIN)')}
                          {renderCptButton('97112', 'NEUROMUSCULAR RE-EDUCATION (EACH 15 MIN)')}
                          {renderCptButton('97140', 'MANUAL THERAPY TECHNIQUES (EACH 15 MIN)')}
                          {renderCptButton('97530', 'THERAPEUTIC ACTIVITIES (EACH 15 MIN)')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GROUP 3: MODALITIES */}
                  <div className="space-y-1 pl-1">
                    <div>
                      <div
                        onClick={() => togglePtGroup('modalities')}
                        className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase cursor-pointer select-none hover:bg-[#b8cde4]"
                      >
                        <span className="w-full text-center truncate font-bold">MODALITIES</span>
                        <span className="text-[9px] text-[#2c4e7c] font-mono">{ptGroupsExpanded.modalities ? '▼' : '►'}</span>
                      </div>
                      {ptGroupsExpanded.modalities && (
                        <div className="space-y-0.5">
                          {renderCptButton('97010', 'HOT / COLD PACKS THERAPY')}
                          {renderCptButton('97014', 'ELECTRICAL STIMULATION (UNATTENDED)')}
                          {renderCptButton('97032', 'ELECTRICAL STIMULATION (MANUAL, EACH 15 MIN)')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : templateName === 'NCV' ? (
                /* NCV (EMG / NERVE CONDUCTION VELOCITY) TEMPLATE UI: Dense Expandable Blue Headers */
                <div className="grid grid-cols-2 gap-1.5 divide-x divide-slate-200 h-full min-h-[300px] w-full">
                  {/* GROUP 1: NERVE CONDUCTION STUDIES */}
                  <div className="space-y-1 pr-1">
                    <div>
                      <div
                        onClick={() => toggleNcvProc('ncs')}
                        className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase cursor-pointer select-none hover:bg-[#b8cde4]"
                      >
                        <span className="w-full text-center truncate font-bold">NERVE CONDUCTION STUDIES</span>
                        <span className="text-[9px] text-[#2c4e7c] font-mono">{ncvProcExpanded.ncs ? '▼' : '►'}</span>
                      </div>
                      {ncvProcExpanded.ncs && (
                        <div className="space-y-0.5">
                          {renderCptButton('95907', '1-2 STUDIES')}
                          {renderCptButton('95908', '3-4 STUDIES')}
                          {renderCptButton('95909', '5-6 STUDIES')}
                          {renderCptButton('95910', '7-8 STUDIES')}
                          {renderCptButton('95911', '9-10 STUDIES')}
                          {renderCptButton('95912', '11-12 STUDIES')}
                          {renderCptButton('95913', '13+ STUDIES')}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GROUP 2: NEEDLE EMG */}
                  <div className="space-y-1 pl-1">
                    <div>
                      <div
                        onClick={() => toggleNcvProc('emg')}
                        className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase cursor-pointer select-none hover:bg-[#b8cde4]"
                      >
                        <span className="w-full text-center truncate font-bold">NEEDLE EMG</span>
                        <span className="text-[9px] text-[#2c4e7c] font-mono">{ncvProcExpanded.emg ? '▼' : '►'}</span>
                      </div>
                      {ncvProcExpanded.emg && (
                        <div className="space-y-0.5">
                          {renderCptButton('95885', 'NEEDLE EMG EA EXTR SPEC TEST')}
                          {renderCptButton('95886', 'NEEDLE EMG COMPL NON-EXTR SPEC')}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                /* 3-Column Grid Layout with Exact Column Sequencing (INTERNAL / DEFAULT) */
                <div className="grid grid-cols-3 gap-1 divide-x divide-slate-200 h-full min-h-[300px] w-full">
                  {/* COLUMN 1 */}
                  <div className="space-y-1 pr-0.5">
                    {/* VACCINE Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">VACCINE</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('G0009', 'ADMINISTRATION OF PNEUMOCOCCAL...')}
                    </div>

                    {/* REPORTING CODES Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">REPORTING CODES</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('2010F', 'VITAL SIGNS DOCUMENTED AND REVI...')}
                      {renderCptButton('3008F', 'BODY MASS INDEX DOCD')}
                      {renderCptButton('G8417', 'BMI DOC ABV NML PARAM & F/U PLN D...')}
                      {renderCptButton('G8418', 'BMI DOC BLW NML PARAM & F/U PLN D...')}
                      {renderCptButton('G8419', 'BMI DOCUMENTED OUTSIDE NORMAL ...')}
                    </div>

                    {/* BP REPORTING CODES Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">BP REPORTING CODES</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('2000F', 'BLOOD PRESSURE MEASURED')}
                      {renderCptButton('3074F', 'SYST BP LT 130 MM HG')}
                      {renderCptButton('3075F', 'SYST BP GE 130 - 139MM HG')}
                      {renderCptButton('3077F', 'SYST BP >= 140 MM HG')}
                      {renderCptButton('3078F', 'DIAST BP LT 80 MM HG')}
                    </div>

                    {/* MEDICATION ASSESSMENT Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">MEDICATION ASSESSMENT</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('1159F', 'MEDICATION LIST DOCUMENTED IN ME...')}
                    </div>
                  </div>

                  {/* COLUMN 2 */}
                  <div className="space-y-1 pl-1 pr-0.5">
                    {/* START OF COLUMN 2 */}
                    {renderCptButton('1160F', 'RVW MEDS BY RX/DR IN RCRD')}

                    {/* RVU BASED Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">RVU BASED</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('99213', 'OFFICE/OUTPATIENT VISIT EST')}
                      {renderCptButton('G0558', 'ADVANCED PRIMARY CARE MANAGEM...')}
                      {renderCptButton('99497', 'FIVE WISHES')}
                      {renderCptButton('G0557', 'ADVANCED PRIMARY CARE MANAGEM...')}
                      {renderCptButton('G0537', 'ADMINISTRATION OF A STANDARDIZE...')}
                      {renderCptButton('94010', 'BREATHING CAPACITY TEST')}
                      {renderCptButton('90471', 'IMMUNIZATION ADMIN')}
                      {renderCptButton('G0136', 'SOCIAL DETERMINATE')}
                      {renderCptButton('G0538', 'ATHEROSCLEROTIC CARDIOVASCULA...')}
                      {renderCptButton('G0442', 'ALCOHOL SCREEN')}
                      {renderCptButton('G0556', 'ADVANCED PRIMARY CARE MANAGEM...')}
                      {renderCptButton('93000', 'ROUTINE EKG 12 LEAD')}
                      {renderCptButton('96127', 'BRIEF EMOTIONAL/BEHAV ASSESS')}
                    </div>
                  </div>

                  {/* COLUMN 3 */}
                  <div className="space-y-1 pl-1">
                    {/* START OF COLUMN 3 */}
                    {renderCptButton('99051', 'MED SERV EVE/WKEND/HOLIDAY')}
                    {renderCptButton('G0328', 'COLOREC CA SCR; FOB TST IMMUNO 1-3')}
                    {renderCptButton('87426', 'RAPID COVID TEST')}
                    {renderCptButton('87804', 'INFLUENZA ASSAY W/OPTIC')}
                    {renderCptButton('87880', 'STREP A ASSAY W/OPTIC')}
                    {renderCptButton('99000', 'SPECIMEN HANDLING OFFICE-LAB')}
                    {renderCptButton('36415', 'ROUTINE VENIPUNCTURE')}
                    {renderCptButton('81003', 'URINALYSIS AUTO W/O SCOPE')}
                    {renderCptButton('3017F', 'COLORECTAL CANCER SCREENING R...')}
                    {renderCptButton('3023F', 'SPIROMETRY RESULTS DOCUMENTED...')}
                    {renderCptButton('3011F', 'LIPID PANEL RESULTS DOCUMENTED...')}

                    {/* PAIN ASSESSMENT Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">PAIN ASSESSMENT</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('1125F', 'AMNT PAIN NOTED PAIN PRSNT')}
                      {renderCptButton('1126F', 'AMNT PAIN NOTED NONE PRSNT')}
                    </div>

                    {/* INJECTION Section */}
                    <div>
                      <div className="bg-[#cbd8e8] border border-[#a4beea] text-[#1c3a63] font-bold px-1.5 py-0.5 text-center flex items-center justify-between text-[10px] mb-0.5 uppercase">
                        <span className="w-full text-center truncate">INJECTION</span>
                        <span className="text-[9px] text-[#2c4e7c]">▼</span>
                      </div>
                      {renderCptButton('J3420', 'INJECTION VITAMIN B-12')}
                      {renderCptButton('J1100', 'INJECTION DEXAMETHASONE SODIUM...')}
                      {renderCptButton('J1885', 'INJECTION KETOROLAC TROMETHAMINE')}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Diagnosis Codes Section */}
          <div
            id="diagnosis-codes-panel"
            style={isRedAlertActive ? { borderColor: '#ef4444' } : undefined}
            className={`border flex flex-col rounded-none shadow-2xs transition-all duration-200 ${
              templateName === 'NCV' ? 'h-64' : 'h-48'
            } ${
              isRedAlertActive
                ? 'border-[#ef4444] ring-2 ring-[#ef4444]/40 bg-red-50/20'
                : 'border-slate-300 bg-white'
            } ${isShaking ? 'animate-shake' : ''}`}
          >
            {/* Diagnosis Codes Header */}
            <div
              className={`px-2 py-1 font-bold flex items-center justify-between text-xs border-b transition-colors duration-200 ${
                isRedAlertActive
                  ? 'bg-[#ef4444] text-white border-red-600'
                  : 'bg-[#4d73a5] text-white border-slate-400'
              }`}
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <span>Diagnosis Codes (ICD-10)</span>
                <span
                  className={`text-[9px] px-1.5 py-0.2 rounded-full font-mono font-bold tracking-wide border transition-colors ${
                    usedIcdSlots >= MAX_ICD_LIMIT
                      ? 'bg-red-950 text-white border-red-300'
                      : 'bg-sky-950/70 text-sky-100 border-sky-400/40 font-normal'
                  }`}
                  title="CMS-1500 allows up to 12 diagnosis codes across the claim"
                >
                  {usedIcdSlots >= MAX_ICD_LIMIT
                    ? '12/12 MAX REACHED'
                    : `${usedIcdSlots}/12 SLOTS USED (${remainingIcdSlots} LEFT)`}
                </span>
                <span className="hidden sm:inline-block text-[9px] bg-sky-950/50 text-sky-100 px-1 py-0.2 rounded font-normal opacity-85">
                  {templateName === 'NCV' ? 'NCV' : 'NIH Live API'}
                </span>
              </div>
              <div className="relative w-64">
                <input
                  type="text"
                  placeholder={
                    usedIcdSlots >= MAX_ICD_LIMIT
                      ? 'CMS-1500 Max 12 Reached (0 slots left)'
                      : templateName === 'NCV'
                      ? 'Search or filter NCV Dx...'
                      : 'Search 70k+ ICD-10 (e.g. I10, E11.9, M54.5)'
                  }
                  value={icdSearch}
                  onChange={(e) => setIcdSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddCustomIcd()}
                  className={`w-full bg-white text-slate-800 text-[11px] px-2 py-0.5 pr-6 rounded-none border font-sans transition-all duration-150 focus:outline-none ${
                    isRedAlertActive
                      ? 'border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/50'
                      : 'border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-400/50 focus:shadow-[0_0_8px_rgba(37,99,235,0.25)]'
                  }`}
                />
                {isSearchingIcd ? (
                  <Loader2 className="w-3.5 h-3.5 text-sky-600 animate-spin absolute right-1.5 top-1" />
                ) : (
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute right-1.5 top-1" />
                )}
              </div>
            </div>

            {/* Diagnosis Search Body */}
            <div className="flex-1 overflow-y-auto p-1 text-[11px]">
              {isSearchingIcd && icdResults.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-3 text-sky-700 bg-sky-50/50">
                  <Loader2 className="w-5 h-5 text-sky-600 animate-spin mb-1" />
                  <p className="font-semibold text-slate-700">Searching NIH Clinical Tables Database...</p>
                  <p className="text-[10px] text-slate-500 mt-0.5">Fetching matching ICD-10-CM codes...</p>
                </div>
              ) : icdSearch.trim() === '' ? (
                templateName === 'NCV' ? (
                  /* NCV PRE-POPULATED DIAGNOSIS LIST WITH DARK BLUE ACCORDION HEADERS */
                  <div className="space-y-1 p-0.5">
                    {/* ACCORDION 1: CARPAL TUNNEL / NEUROPATHY */}
                    <div className="border border-slate-300 bg-white">
                      <div
                        onClick={() => toggleNcvDx('carpal_neuropathy')}
                        className="bg-[#244265] hover:bg-[#1b3452] text-white px-2 py-0.5 font-bold flex items-center justify-between text-[10px] uppercase cursor-pointer select-none border-b border-[#14263b]"
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="text-[8px] font-mono">{ncvDxExpanded.carpal_neuropathy ? '▼' : '►'}</span>
                          <span>CARPAL TUNNEL / NEUROPATHY</span>
                        </span>
                        <span className="text-[9px] text-sky-200 font-normal">
                          {ncvCarpalNeuropathyCodes.length} CODES
                        </span>
                      </div>
                      {ncvDxExpanded.carpal_neuropathy && (
                        <div className="divide-y divide-slate-100">
                          {ncvCarpalNeuropathyCodes.map((dx, idx) => {
                            const isLinkedToAll = billedItems.length > 0 && billedItems.every((item) => item.linkedIcd10s.includes(dx.code));
                            const isLinkedToSome = billedItems.some((item) => item.linkedIcd10s.includes(dx.code));
                            return (
                              <div
                                key={dx.code}
                                draggable={true}
                                onDragStart={(e) => {
                                  e.dataTransfer.setData('text/plain', `icd_code:${dx.code}`);
                                  e.dataTransfer.effectAllowed = 'copy';
                                }}
                                onClick={() => handleGlobalApplyIcd(dx.code)}
                                className={`px-2 py-1 flex items-center justify-between text-[10px] font-sans transition-colors cursor-pointer select-none ${
                                  isLinkedToAll
                                    ? 'bg-[#d2e4f7] text-slate-950 font-bold'
                                    : isLinkedToSome
                                    ? 'bg-[#e4effa] text-slate-900 font-semibold'
                                    : idx % 2 === 0
                                    ? 'bg-white hover:bg-slate-100 text-slate-800'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                                }`}
                                title={`Click or drag to link/unlink ${dx.code} to charge slip`}
                              >
                                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                                  <span className="w-3.5 h-3.5 border border-slate-400 bg-white flex items-center justify-center text-[9px] font-bold text-sky-900 shrink-0 rounded-none">
                                    {isLinkedToSome ? '✓' : ''}
                                  </span>
                                  <span className="font-mono font-bold shrink-0 text-slate-900 w-14">{dx.code}</span>
                                  <span className="truncate text-[10px] uppercase text-slate-700">{dx.description}</span>
                                </div>
                                <GripVertical className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* ACCORDION 2: RADICULOPATHY */}
                    <div className="border border-slate-300 bg-white">
                      <div
                        onClick={() => toggleNcvDx('radiculopathy')}
                        className="bg-[#244265] hover:bg-[#1b3452] text-white px-2 py-0.5 font-bold flex items-center justify-between text-[10px] uppercase cursor-pointer select-none border-b border-[#14263b]"
                      >
                        <span className="flex items-center gap-1.5">
                          <span className="text-[8px] font-mono">{ncvDxExpanded.radiculopathy ? '▼' : '►'}</span>
                          <span>RADICULOPATHY</span>
                        </span>
                        <span className="text-[9px] text-sky-200 font-normal">
                          {ncvRadiculopathyCodes.length} CODES
                        </span>
                      </div>
                      {ncvDxExpanded.radiculopathy && (
                        <div className="divide-y divide-slate-100">
                          {ncvRadiculopathyCodes.map((dx, idx) => {
                            const isLinkedToAll = billedItems.length > 0 && billedItems.every((item) => item.linkedIcd10s.includes(dx.code));
                            const isLinkedToSome = billedItems.some((item) => item.linkedIcd10s.includes(dx.code));
                            return (
                              <div
                                key={dx.code}
                                draggable={true}
                                onDragStart={(e) => {
                                  e.dataTransfer.setData('text/plain', `icd_code:${dx.code}`);
                                  e.dataTransfer.effectAllowed = 'copy';
                                }}
                                onClick={() => handleGlobalApplyIcd(dx.code)}
                                className={`px-2 py-1 flex items-center justify-between text-[10px] font-sans transition-colors cursor-pointer select-none ${
                                  isLinkedToAll
                                    ? 'bg-[#d2e4f7] text-slate-950 font-bold'
                                    : isLinkedToSome
                                    ? 'bg-[#e4effa] text-slate-900 font-semibold'
                                    : idx % 2 === 0
                                    ? 'bg-white hover:bg-slate-100 text-slate-800'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800'
                                }`}
                                title={`Click or drag to link/unlink ${dx.code} to charge slip`}
                              >
                                <div className="flex items-center gap-1.5 min-w-0 pr-1">
                                  <span className="w-3.5 h-3.5 border border-slate-400 bg-white flex items-center justify-center text-[9px] font-bold text-sky-900 shrink-0 rounded-none">
                                    {isLinkedToSome ? '✓' : ''}
                                  </span>
                                  <span className="font-mono font-bold shrink-0 text-slate-900 w-14">{dx.code}</span>
                                  <span className="truncate text-[10px] uppercase text-slate-700">{dx.description}</span>
                                </div>
                                <GripVertical className="w-3 h-3 text-slate-400 shrink-0 opacity-60" />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4 text-slate-400">
                    <p className="text-xs font-medium text-slate-500">Search 70,000+ ICD-10 Diagnosis Codes</p>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[280px]">
                      Use the search bar above to look up codes by name or code (e.g. I10, E11.9, M54.5) to drag or add to CPT cards.
                    </p>
                  </div>
                )
              ) : (
                <div className="space-y-1">
                  {/* NCV Preset Matches if query matches any */}
                  {templateName === 'NCV' && (
                    (() => {
                      const q = icdSearch.trim().toLowerCase();
                      const ncvMatches = [...ncvCarpalNeuropathyCodes, ...ncvRadiculopathyCodes].filter(
                        (c) => c.code.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)
                      );
                      if (ncvMatches.length === 0) return null;
                      return (
                        <div className="mb-1 border border-[#244265] bg-white">
                          <div className="bg-[#244265] text-white px-2 py-0.5 text-[10px] font-bold uppercase flex justify-between items-center">
                            <span>NCV Preset Matches ({ncvMatches.length})</span>
                          </div>
                          <div className="divide-y divide-slate-100">
                            {ncvMatches.map((dx, idx) => {
                              const isLinkedToAll = billedItems.length > 0 && billedItems.every((item) => item.linkedIcd10s.includes(dx.code));
                              const isLinkedToSome = billedItems.some((item) => item.linkedIcd10s.includes(dx.code));
                              return (
                                <div
                                  key={dx.code}
                                  onClick={() => handleGlobalApplyIcd(dx.code)}
                                  className={`px-2 py-0.5 flex items-center justify-between text-[10px] font-sans transition-colors cursor-pointer select-none ${
                                    isLinkedToAll
                                      ? 'bg-[#d2e4f7] text-slate-950 font-bold'
                                      : isLinkedToSome
                                      ? 'bg-[#e4effa] text-slate-900 font-semibold'
                                      : idx % 2 === 0
                                      ? 'bg-white hover:bg-sky-50/80 text-slate-800'
                                      : 'bg-slate-50 hover:bg-sky-50/80 text-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 min-w-0 pr-1">
                                    <span className="w-3.5 h-3.5 border border-slate-400 bg-white flex items-center justify-center text-[9px] font-bold text-sky-900 shrink-0 rounded-none">
                                      {isLinkedToSome ? '✓' : ''}
                                    </span>
                                    <span className="font-mono font-bold shrink-0 text-slate-900 w-14">{dx.code}</span>
                                    <span className="truncate text-[10px] uppercase text-slate-700">{dx.description}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()
                  )}

                  {/* NIH Clinical Tables API Results */}
                  {icdResults.length === 0 && !isSearchingIcd ? (
                    <div className="text-center py-4 text-slate-500">
                      <p>No NIH live diagnosis code found for "{icdSearch}".</p>
                      <button
                        onClick={handleAddCustomIcd}
                        className="mt-1 bg-emerald-700 hover:bg-emerald-800 text-white px-2 py-1 rounded-none text-xs font-bold"
                      >
                        + Apply Custom ICD "{icdSearch.toUpperCase()}" to ALL CPT Cards
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {icdResults.map((icd) => {
                        const isLinkedToAll = billedItems.length > 0 && billedItems.every((item) => item.linkedIcd10s.includes(icd.code));
                        const isLinkedToSome = billedItems.some((item) => item.linkedIcd10s.includes(icd.code));
                        const validation = (!isLinkedToSome && !isLinkedToAll) ? validateIcdAddition(icd.code) : { allowed: true };
                        const isBlocked = !validation.allowed;

                        return (
                          <div
                            key={icd.code}
                            draggable={!isBlocked}
                            onDragStart={(e) => {
                              if (isBlocked) {
                                e.preventDefault();
                                triggerErrorAlert(validation.message || 'Code cannot be added due to billing limits.', 'error');
                                return;
                              }
                              e.dataTransfer.setData('text/plain', `icd_code:${icd.code}`);
                              e.dataTransfer.effectAllowed = 'copy';
                            }}
                            onClick={() => handleGlobalApplyIcd(icd.code)}
                            className={`p-1 cursor-pointer flex items-center justify-between transition-colors select-none ${
                              isLinkedToAll
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 font-bold'
                                : isLinkedToSome
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold'
                                : isBlocked
                                ? 'bg-red-50/40 hover:bg-red-50 text-slate-600'
                                : 'hover:bg-slate-100 text-slate-700'
                            }`}
                            title={
                              isBlocked
                                ? validation.message
                                : `Click or drag to link ${icd.code} to charge slip`
                            }
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <span
                                className={`font-mono font-bold px-1 py-0.2 text-[10px] rounded-none ${
                                  isLinkedToAll
                                    ? 'bg-emerald-700 text-white'
                                    : isLinkedToSome
                                    ? 'bg-amber-600 text-white'
                                    : isBlocked
                                    ? 'bg-red-200 text-red-900 border border-red-300'
                                    : icd.isUnspecified
                                    ? 'bg-red-100 text-red-800 border border-red-300'
                                    : 'bg-slate-200 text-slate-800'
                                }`}
                              >
                                {icd.code}
                              </span>
                              <span className="truncate text-[11px]">{icd.description}</span>
                              {icd.isUnspecified && (
                                <span className="text-[9px] bg-red-100 text-red-800 px-1 border border-red-300 font-bold shrink-0">
                                  Unspecified Red Code
                                </span>
                              )}
                              {isBlocked && (
                                <span className="text-[9px] bg-red-100 text-red-900 px-1.5 py-0.2 rounded border border-red-300 font-bold shrink-0">
                                  {validation.reason === 'limit_reached' ? 'Max 12 Limit' : 'Rule Blocked'}
                                </span>
                              )}
                            </div>

                            <span className="text-[10px] text-slate-500 shrink-0 font-semibold flex items-center gap-1">
                              {isLinkedToAll
                                ? 'Applied to All ✓'
                                : isLinkedToSome
                                ? '+ Apply to All'
                                : isBlocked
                                ? 'Blocked'
                                : '+ Apply Global'}
                              <GripVertical className={`w-3 h-3 ${isBlocked ? 'text-red-300' : 'text-slate-400 opacity-60'}`} />
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: Charge Slip Summary Grid (w-[320px] shrink-0) */}
        {renderChargeSlipSummaryGrid()}

        {/* RIGHT COLUMN: AdvancedMD Clinical Sidebar docked tightly to right (sticky pinned) */}
        <div
          className="w-[270px] shrink-0 sticky top-0 self-start flex flex-col h-full max-h-full overflow-hidden border-l border-slate-300 z-10"
          style={{ position: 'sticky', top: 0 }}
        >
          <AdvancedMDRightSidebar
            patient={patient}
            onUpdateVitals={onUpdateVitals}
            onToggleTestCode={onToggleTestCode}
          />
        </div>

      </div>
      ) : (
        /* APPOINTMENT TAB VIEW (1:1 AdvancedMD Appointment layout) */
        <div className="flex flex-row h-full gap-1 p-1 flex-1 min-h-0 overflow-hidden">
          {/* LEFT COLUMN: Appointment Information & Visit Transaction History (flex-1 min-w-0) */}
          <div className="flex-1 min-w-0 flex flex-col gap-1 h-full overflow-y-auto pr-0.5">
            {/* Appointment Information Card */}
            <div className="bg-white border border-slate-300 rounded-none shadow-2xs">
              <div className="bg-[#b8d2eb] text-slate-800 px-2.5 py-1 font-bold text-xs border-b border-slate-300 flex justify-between items-center">
                <span>Appointment Information</span>
              </div>

              <div className="p-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] font-sans">
                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Date :</label>
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={dosDate}
                      readOnly
                      className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 w-24"
                    />
                    <span className="bg-slate-100 border-t border-r border-b border-slate-300 px-1 py-1 text-slate-500 text-xs">📅</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Status :</label>
                  <span className="font-semibold text-slate-900">Booked</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Time :</label>
                  <select
                    value={appointmentTime}
                    onChange={(e) => handleAppointmentTimeChange(e.target.value)}
                    className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 focus:outline-none"
                  >
                    <option value="6:03PM">6:03PM</option>
                    <option value="09:15 AM">09:15 AM</option>
                    <option value="11:30 AM">11:30 AM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="05:30 PM">05:30 PM</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Facility :</label>
                  <select className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 focus:outline-none">
                    <option value="Main Clinic">Main Clinic</option>
                    <option value="Downtown Suite">Downtown Suite</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Provider Profile :</label>
                  <select className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 focus:outline-none">
                    <option value="JONES - JONES,CAME">JONES - JONES,CAME</option>
                    <option value="ZUCKER - ZUCKERMAN,CHRISTINA,PA">ZUCKER - ZUCKERMAN,CHRISTINA,PA</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Column :</label>
                  <span className="text-slate-600"></span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Appointment Type :</label>
                  <select className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 focus:outline-none">
                    <option value="Follow Up">Follow Up</option>
                    <option value="Office Visit">Office Visit</option>
                    <option value="Annual Wellness">Annual Wellness</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Last Updated :</label>
                  <span className="font-mono text-slate-800">05-22-2026 9:02AM</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Duration :</label>
                  <span className="text-slate-800">0 mins</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Charge Slip Status :</label>
                  <span className="font-semibold text-slate-800 text-[10px]">Saved, PPMD_KMOISIU 05-22-2026 8:02AM</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <label className="font-bold text-slate-700 w-28 shrink-0">Discharge to :</label>
                  <select className="bg-white border border-slate-300 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800 focus:outline-none">
                    <option value="Home">Home</option>
                    <option value="Hospital">Hospital</option>
                    <option value="Specialist">Specialist</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Visit Transaction History Card */}
            <div className="bg-white border border-slate-300 rounded-none shadow-2xs flex-1 flex flex-col min-h-[220px]">
              <div
                onClick={() => setIsTxHistoryOpen(!isTxHistoryOpen)}
                className="bg-[#b8d2eb] text-slate-800 px-2.5 py-1 font-bold text-xs border-b border-slate-300 flex justify-between items-center cursor-pointer select-none"
              >
                <span className="flex items-center gap-1.5">
                  <span>{isTxHistoryOpen ? '▼' : '►'}</span>
                  <span>Visit Transaction History</span>
                </span>
                <span className="text-[10px] text-slate-600 font-normal">0 Records</span>
              </div>

              {isTxHistoryOpen && (
                <div className="flex-1 overflow-x-auto overflow-y-auto">
                  <table className="w-full text-left border-collapse text-[10px] font-sans">
                    <thead>
                      <tr className="bg-[#e4ebf2] text-slate-700 border-b border-slate-300 font-bold">
                        <th className="p-1 border-r border-slate-300">Date</th>
                        <th className="p-1 border-r border-slate-300">Trans ID</th>
                        <th className="p-1 border-r border-slate-300">Type</th>
                        <th className="p-1 border-r border-slate-300">CPT / Code</th>
                        <th className="p-1 border-r border-slate-300">Description</th>
                        <th className="p-1 border-r border-slate-300 text-right">Charges</th>
                        <th className="p-1 border-r border-slate-300 text-right">Allowed</th>
                        <th className="p-1 border-r border-slate-300 text-right">Paid</th>
                        <th className="p-1 border-r border-slate-300 text-right">Adj</th>
                        <th className="p-1 border-r border-slate-300 text-right">Balance</th>
                        <th className="p-1 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td colSpan={11} className="p-6 text-center text-slate-400 italic">
                          No transaction records
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* MIDDLE COLUMN: Charge Slip Summary Grid (w-[320px] shrink-0) */}
          {renderChargeSlipSummaryGrid()}

          {/* RIGHT COLUMN: AdvancedMD Clinical Sidebar docked tightly to right (sticky pinned) */}
          <div
            className="w-[270px] shrink-0 sticky top-0 self-start flex flex-col h-full max-h-full overflow-hidden border-l border-slate-300 z-10"
            style={{ position: 'sticky', top: 0 }}
          >
            <AdvancedMDRightSidebar
              patient={patient}
              onUpdateVitals={onUpdateVitals}
              onToggleTestCode={onToggleTestCode}
              globalIcds={globalUniqueIcds}
            />
          </div>
        </div>
      )}
    </div>
  );
};
