import React, { useState } from 'react';
import { AuditResult, BilledItem } from '../types';
import { AlertTriangle, CheckCircle2, XCircle, ShieldCheck, Zap, FileCode, Check, Send, X } from 'lucide-react';

interface AuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  auditResult: AuditResult;
  billedItems: BilledItem[];
  patientName: string;
  insuranceName: string;
  onAutoFix: () => void;
  onClaimSubmitted?: () => void;
}

export const AuditModal: React.FC<AuditModalProps> = ({
  isOpen,
  onClose,
  auditResult,
  billedItems,
  patientName,
  insuranceName,
  onAutoFix,
  onClaimSubmitted
}) => {
  const [showEdi, setShowEdi] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const generateEdiText = () => {
    const today = new Date().toISOString().replace(/[-:]/g, '').slice(0, 8);
    let edi = `ISA*00*          *00*          *ZZ*SUBMITTER1     *ZZ*CLEARINGHOUSE1 *${today}*1200*^*00501*000000001*0*P*:~
GS*HC*SUBMITTER1*CLEARINGHOUSE1*${today}*1200*1*X*005010X222A1~
ST*837*0001*005010X222A1~
BHT*0019*00*1001*${today}*1200*CH~
NM1*41*2*ADVANCED CLINIC*****46*993019283~
PER*IC*BILLING DEPT*TE*8005550199~
NM1*40*2*${insuranceName.toUpperCase()}*****46*8810293~
HL*1**20*1~
NM1*85*2*ZUCKERMAN MEDICAL PRACTICE*****XX*1992019283~
HL*2*1*22*0~
NM1*IL*1*${patientName.toUpperCase()}****MI*HF9482103~
HL*3*2*23*0~
CLM*${auditResult.claimId || 'CLM-PENDING'}*${auditResult.estimatedReimbursement.toFixed(2)}***11:B:1*Y*A*Y*Y~`;

    billedItems.forEach((item, i) => {
      const dx1 = item.linkedIcd10s[0] || 'I10';
      edi += `\nSV1*HC:${item.cptCode}${item.modifier ? ':' + item.modifier : ''}*${(item.fee || 100).toFixed(2)}*UN*${item.units}*11**1:${dx1}~`;
    });

    edi += `\nSE*${12 + billedItems.length}*0001~\nGE*1*1~\nIEA*1*000000001~`;
    return edi;
  };

  const handleApplyFix = () => {
    onAutoFix();
  };

  const handleSubmit = () => {
    setSubmitted(true);
    if (onClaimSubmitted) onClaimSubmitted();
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white border border-slate-300 shadow-2xl rounded-none w-full max-w-3xl overflow-hidden font-sans text-xs">
        {/* Modal Header */}
        <div className="bg-[#2c5282] text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-600">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sky-200" />
            <div>
              <h3 className="font-bold text-sm tracking-wide">AI Billing Audit & Claim scrubber</h3>
              <p className="text-[10px] text-sky-200 font-mono">
                Patient: {patientName} | Payer: {insuranceName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded-xs hover:bg-slate-700/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto bg-slate-50">
          {/* Status Banner */}
          {auditResult.isClean ? (
            <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3.5 flex items-start justify-between shadow-2xs">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-emerald-900 text-sm">Clean Claim Validation Passed!</h4>
                  <p className="text-emerald-700 text-xs mt-0.5">
                    No CCI bundling edits, CLIA waiver omissions, or unlinked ICD-10 errors detected.
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-[11px] font-mono text-emerald-800">
                    <span className="bg-emerald-100 px-2 py-0.5 rounded-xs border border-emerald-300 font-bold">
                      Claim ID: {auditResult.claimId}
                    </span>
                    <span>Est. Reimbursement: <strong>${auditResult.estimatedReimbursement.toFixed(2)}</strong></span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-amber-50 border-l-4 border-amber-500 p-3.5 flex items-start justify-between shadow-2xs">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-amber-900 text-sm">
                    Claim Audit Flagged {auditResult.totalErrors} Error(s) and {auditResult.totalWarnings} Warning(s)
                  </h4>
                  <p className="text-amber-800 text-xs mt-0.5">
                    Correct all hard errors before transmitting electronic EDI 837P claim to avoid rejection.
                  </p>
                </div>
              </div>

              {/* Auto Fix Button */}
              <button
                onClick={handleApplyFix}
                className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-xs flex items-center gap-1.5 shadow-xs transition-colors shrink-0 text-xs"
              >
                <Zap className="w-3.5 h-3.5 fill-amber-200 text-amber-100" />
                <span>AI Auto-Fix All ({auditResult.issues.length})</span>
              </button>
            </div>
          )}

          {/* Audit Rule Findings List */}
          {auditResult.issues.length > 0 && (
            <div className="border border-slate-200 bg-white rounded-none divide-y divide-slate-100">
              <div className="bg-slate-100 px-3 py-1.5 text-slate-700 font-bold border-b border-slate-200 flex justify-between">
                <span>Rule Violations ({auditResult.issues.length})</span>
                <span className="text-[10px] text-slate-500 font-normal">Click AI Auto-Fix to apply suggested edits</span>
              </div>

              {auditResult.issues.map((issue) => (
                <div key={issue.id} className="p-3 text-xs flex items-start gap-2.5 hover:bg-slate-50">
                  {issue.type === 'error' ? (
                    <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  )}

                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <span className={`px-1.5 py-0.2 text-[9px] font-mono rounded-xs ${
                          issue.type === 'error' ? 'bg-red-100 text-red-800 border border-red-200' : 'bg-amber-100 text-amber-800 border border-amber-200'
                        }`}>
                          RULE {issue.ruleNumber}
                        </span>
                        {issue.cptCode && <span className="bg-slate-200 text-slate-800 font-mono text-[10px] px-1 rounded-xs">CPT {issue.cptCode}</span>}
                      </span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">{issue.type}</span>
                    </div>

                    <p className="text-slate-700 text-xs font-medium">{issue.message}</p>
                    <p className="text-slate-500 text-[11px] bg-slate-50 p-1.5 border border-slate-100 text-slate-600 font-mono">
                      💡 <strong>AI Suggestion:</strong> {issue.suggestion}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* EDI 837 Preview Toggle */}
          <div className="border border-slate-200 bg-white rounded-none">
            <button
              onClick={() => setShowEdi(!showEdi)}
              className="w-full text-left px-3 py-2 bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 flex justify-between items-center text-xs"
            >
              <span className="flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-sky-700" />
                <span>ANSI ASC X12 837P Claim Segment Data (EDI Standard)</span>
              </span>
              <span className="text-[10px] text-sky-700 underline font-mono">
                {showEdi ? 'Hide Segment Code' : 'View Raw EDI 837P File'}
              </span>
            </button>

            {showEdi && (
              <div className="p-3 bg-slate-900 text-emerald-400 font-mono text-[10px] leading-relaxed overflow-x-auto max-h-48 border-t border-slate-700 whitespace-pre">
                {generateEdiText()}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-300 px-4 py-2.5 flex items-center justify-between">
          <div className="text-[11px] text-slate-500">
            AdvancedMD AI Rules Engine v2026.8
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 font-medium rounded-xs text-xs"
            >
              Close / Edit Claim
            </button>

            {auditResult.isClean ? (
              <button
                onClick={handleSubmit}
                disabled={submitted}
                className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xs text-xs flex items-center gap-1.5 shadow-sm transition-colors"
              >
                {submitted ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Claim Submitted to Clearinghouse!</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Transmit Claim (EDI 837P)</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={handleApplyFix}
                className="px-4 py-1.5 bg-[#2c5282] hover:bg-[#1a365d] text-white font-bold rounded-xs text-xs flex items-center gap-1.5 shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-amber-300" />
                <span>Fix & Re-Audit</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
