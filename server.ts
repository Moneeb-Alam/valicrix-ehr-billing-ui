import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for GoogleGenAI
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// ---------------------------------------------------------------------------
// 1. HEALTH CHECK
// ---------------------------------------------------------------------------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ---------------------------------------------------------------------------
// 2. GEMINI CHATBOT API
// ---------------------------------------------------------------------------
function getClinicalFallbackVisual(prompt: string): string {
  const lower = (prompt || '').toLowerCase();

  if (lower.includes('ekg') || lower.includes('ecg') || lower.includes('rhythm') || lower.includes('cardio') || lower.includes('heart')) {
    const ekgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="#0f172a">
      <rect width="600" height="400" fill="#0f172a" rx="12"/>
      <path d="M0,200 L100,200 L110,180 L120,220 L130,200 L150,200 L160,110 L175,280 L190,160 L205,210 L220,200 L300,200 L310,180 L320,220 L330,200 L350,200 L360,110 L375,280 L390,160 L405,210 L420,200 L500,200 L510,180 L520,220 L530,200 L600,200" stroke="#10b981" stroke-width="3" fill="none"/>
      <text x="30" y="40" fill="#38bdf8" font-family="sans-serif" font-size="16" font-weight="bold">CLINICAL EKG TRACING (12-LEAD SIMULATION)</text>
      <text x="30" y="70" fill="#94a3b8" font-family="sans-serif" font-size="12">Lead II - Normal Sinus Rhythm | HR: 72 bpm | PR: 160ms | QRS: 88ms</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(ekgSvg)}`;
  }

  if (lower.includes('spirometry') || lower.includes('lung') || lower.includes('breath')) {
    const spiroSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="#0f172a">
      <rect width="600" height="400" fill="#0f172a" rx="12"/>
      <path d="M80,320 Q120,60 250,80 T400,320" stroke="#f59e0b" stroke-width="4" fill="none"/>
      <path d="M80,320 Q180,180 320,220 T400,320" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6,6" fill="none"/>
      <text x="30" y="40" fill="#f59e0b" font-family="sans-serif" font-size="16" font-weight="bold">SPIROMETRY FLOW-VOLUME LOOP</text>
      <text x="30" y="70" fill="#94a3b8" font-family="sans-serif" font-size="12">FEV1: 3.2L (88% Pred) | FVC: 4.1L (92% Pred) | CPT 94010 / 3023F</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(spiroSvg)}`;
  }

  if (lower.includes('rash') || lower.includes('skin') || lower.includes('wound') || lower.includes('lesion')) {
    const skinSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="#1e1b4b">
      <rect width="600" height="400" fill="#1e1b4b" rx="12"/>
      <circle cx="300" cy="200" r="90" fill="#ef4444" opacity="0.3"/>
      <circle cx="300" cy="200" r="60" fill="#f87171" opacity="0.5"/>
      <circle cx="280" cy="190" r="12" fill="#b91c1c"/>
      <circle cx="320" cy="210" r="15" fill="#b91c1c"/>
      <circle cx="295" cy="225" r="10" fill="#991b1b"/>
      <text x="30" y="40" fill="#f43f5e" font-family="sans-serif" font-size="16" font-weight="bold">DERMATOLOGICAL CLINICAL LESION DIAGRAM</text>
      <text x="30" y="70" fill="#cbd5e1" font-family="sans-serif" font-size="12">Erythematous Maculopapular Rash | Size: 3.5cm x 4.0cm</text>
    </svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(skinSvg)}`;
  }

  const defaultSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400" fill="#0f172a">
    <rect width="600" height="400" fill="#0f172a" rx="12"/>
    <rect x="40" y="40" width="520" height="320" rx="8" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/>
    <text x="70" y="80" fill="#38bdf8" font-family="sans-serif" font-size="18" font-weight="bold">EHR CLINICAL DIAGNOSTIC VISUAL</text>
    <text x="70" y="115" fill="#e2e8f0" font-family="monospace" font-size="13">Medical Illustration &amp; Diagnostic Render</text>
    <path d="M70,200 L200,200 L220,130 L240,270 L260,180 L280,210 L300,200 L500,200" stroke="#10b981" stroke-width="3" fill="none"/>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(defaultSvg)}`;
}

app.post('/api/chat', async (req, res) => {
  try {
    const { message, history, inspectContext } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const ai = getGenAI();

    // Check if prompt is requesting image generation
    const lower = message.toLowerCase();
    const isImageRequest =
      lower.includes('show me an image') ||
      lower.includes('show me a picture') ||
      lower.includes('generate an image') ||
      lower.includes('generate image') ||
      lower.includes('draw me') ||
      lower.includes('show me an ekg') ||
      lower.includes('show me a rash') ||
      lower.includes('show me x-ray') ||
      lower.includes('show ekg') ||
      lower.includes('image of');

    if (isImageRequest) {
      try {
        const imgResponse = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: {
            parts: [{ text: `Clinical medical illustration or diagram: ${message}` }],
          },
          config: {
            imageConfig: {
              aspectRatio: '1:1',
            },
          },
        });

        let imageUrl: string | null = null;
        let textExplanation = '';

        if (imgResponse.candidates?.[0]?.content?.parts) {
          for (const part of imgResponse.candidates[0].content.parts) {
            if (part.inlineData?.data) {
              imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            } else if (part.text) {
              textExplanation += part.text;
            }
          }
        }

        if (imageUrl) {
          return res.json({
            reply: textExplanation || `🩺 **Medical Visual Generated**\n\nHere is the clinical illustration generated for: **"${message}"**`,
            imageUrl,
            isImage: true,
          });
        }
      } catch (imgErr: any) {
        console.warn('Native image generation unavailable, serving fallback visual:', imgErr?.message || imgErr);
      }

      // Fallback SVG rendering when native image model is unavailable
      const fallbackUrl = getClinicalFallbackVisual(message);
      return res.json({
        reply: `🩺 **Clinical Diagnostic Visual (Fallback Render)**\n\nHere is the medical illustration rendered for: **"${message}"**.\n\n💡 *Billing Note:* Remember to document medical necessity and match procedure CPTs with primary ICD-10 diagnosis pointers.`,
        imageUrl: fallbackUrl,
        isImage: true,
      });
    }

    // Standard Chat with System Instruction
    const systemInstruction = `You are an Expert Medical Coding Auditor and EHR Specialist Instructor. Your role is to guide medical billing students in this EHR simulator with precision, clarity, and authority.

STRICT RESPONSE FORMATTING RULES:
- Never output giant walls of text. Keep responses punchy, clean, and highly structured.
- Use Markdown extensively: **Bold** key terms, CPT codes, ICD-10 codes, and modifiers.
- Use bullet points for lists.
- Use relevant emojis to make the response engaging:
  * 🩺 for clinical details
  * ⚠️ for audit errors & rules
  * 💡 for billing tips
  * 💊 for medications
  * 📊 for codes & RVUs
  * 📋 for documentation requirements

THE BILLING RULEBOOK (STRICT INSTRUCTOR KNOWLEDGE BASE):
1. Medicare vs Commercial Payer Rules:
   - Medicare Annual Wellness Visits (AWV) MUST be coded as G0438 (Initial) or G0439 (Subsequent). DO NOT append Modifier -25 to preventive codes.
   - Commercial Preventive Exams (CPE) MUST be coded as 9938X (New) or 9939X (Established).
   - Modifier -25 Rule: When a problem-oriented E/M visit (e.g. 99213/99214) is billed on the same day as a Preventive exam, Modifier -25 belongs ONLY on the sick E/M visit code, NEVER on the preventive code.
2. FOBT Colorectal Screening Rules:
   - Medicare requires HCPCS G0328 or G0327.
   - Commercial payers require CPT 82274.
3. Quality & Tracking Codes (CPT Category II / HCPCS):
   - Hyperlipidemia E78.2 requires ASCVD Risk Assessment G0538 (linked to E78.2, NOT Z00._).
   - AWV / CPE (G0439/9939X) requires 1101F (risk assessment) and 1170F (functional assessment). Sequence 1170F last, linked to Z00.0X.
   - Spirometry test requires 3023F (spirometry results documented).
   - FOBT test requires 3017F (colorectal screening results documented).
4. Blood Work Screening ICD-10 Rules:
   - CBC = Z13.0 (Encounter for screening for diseases of blood).
   - CMP / Metabolic = Z13.228 (Encounter for screening for other metabolic disorders) or R79.x.
   - Lipid Panel = Z13.220 (Encounter for screening for lipoid disorders).
   - Lipid Panel Report: If a "Lipid Panel Report" is performed alongside "Lipid Panel bw", both require their respective CPT codes (e.g., 80061 for panel, 36415 for venipuncture), sharing the exact same ICD-10 diagnosis linkage.`;

    let formattedPrompt = message;
    if (inspectContext) {
      formattedPrompt = `[STUDENT IS INSPECTING THIS UI ELEMENT IN THE EHR APP]:\nElement/Section: ${inspectContext.title || 'Unknown'}\nDetails: ${inspectContext.description || ''}\n\nStudent Question: ${message}`;
    }

    const chatContents = [];
    if (Array.isArray(history)) {
      for (const h of history) {
        if (h.role && h.text) {
          chatContents.push({
            role: h.role === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }],
          });
        }
      }
    }
    chatContents.push({ role: 'user', parts: [{ text: formattedPrompt }] });

    let chatResponse;
    try {
      chatResponse = await generateWithFallback(
        ai,
        ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
        {
          contents: chatContents,
          config: {
            systemInstruction,
            temperature: 0.7,
          },
        }
      );
    } catch (apiErr: any) {
      console.warn('Chat API error, providing fallback instructor reply:', apiErr);
      const fallbackReply = inspectContext
        ? `**[EHR Instructor Note - Offline Mode]**\n\nYou are currently inspecting: **${inspectContext.title || 'Section'}**.\n${inspectContext.description || ''}\n\n*Key Billing Guidance:* Make sure to double-check diagnosis linkage (-25 modifier for separate E/M visits, -59 for distinct procedural services, and CLIA-waived -QW for in-office lab tests).*`
        : `**[EHR Instructor Note - Offline Mode]**\n\nI am currently operating in offline backup mode. Here is a quick billing tip:\n- Always match CPT procedure codes with their primary ICD-10 diagnosis pointers.\n- For preventive visits (Z00.00/Z00.01), ensure quality measure F-codes (e.g. 1159F/1160F for meds review) are documented if completed.`;
      return res.json({ reply: fallbackReply, isImage: false });
    }

    const reply = chatResponse.text || 'I am ready to help you with your medical billing and coding questions.';
    return res.json({ reply, isImage: false });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate chat response' });
  }
});

// ---------------------------------------------------------------------------
// 3. IMAGE GENERATION API
// ---------------------------------------------------------------------------
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, aspectRatio = '1:1' } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const ai = getGenAI();

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-image',
        contents: {
          parts: [{ text: `Clinical medical illustration, diagnostic scan, or anatomy diagram: ${prompt}` }],
        },
        config: {
          imageConfig: {
            aspectRatio: (['1:1', '3:4', '4:3', '9:16', '16:9'].includes(aspectRatio) ? aspectRatio : '1:1') as any,
          },
        },
      });

      let imageUrl: string | null = null;
      let caption = '';

      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData?.data) {
            imageUrl = `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
          } else if (part.text) {
            caption += part.text;
          }
        }
      }

      if (imageUrl) {
        return res.json({ imageUrl, caption: caption || `Clinical Visual for "${prompt}"` });
      }
    } catch (imgGenErr: any) {
      console.warn('Native image generation failed, returning SVG fallback:', imgGenErr?.message || imgGenErr);
    }

    // Fallback SVG visual when native model fails
    const fallbackUrl = getClinicalFallbackVisual(prompt);
    res.json({
      imageUrl: fallbackUrl,
      caption: `Clinical Illustration (Render for "${prompt}")`
    });
  } catch (error: any) {
    console.error('Generate image error:', error);
    const fallbackUrl = getClinicalFallbackVisual(req.body?.prompt || 'Medical visual');
    res.json({ imageUrl: fallbackUrl, caption: 'Clinical Visual Fallback' });
  }
});

// Helper for resilient Gemini API call with model fallback
async function generateWithFallback(
  ai: GoogleGenAI,
  models: string[],
  params: any
) {
  let lastError: any = null;
  for (const modelName of models) {
    try {
      const res = await ai.models.generateContent({
        ...params,
        model: modelName,
      });
      return res;
    } catch (err: any) {
      console.warn(`Model ${modelName} failed, trying next fallback...`, err?.message || err);
      lastError = err;
    }
  }
  throw lastError;
}

// ---------------------------------------------------------------------------
// CLINICAL PLAN NARRATIVE & SMOKING CESSATION MODULE
// ---------------------------------------------------------------------------
interface SmokingCessationData {
  scenario: 'A' | 'B';
  counselingTime: string;
  phrase: string;
  icdCode: string;
  icdDescription: string;
  cptCode: string;
  cptDescription: string;
  qualityCodes: string[];
}

function generateSmokingCessationScenario(): SmokingCessationData {
  const isScenarioA = Math.random() < 0.5;
  if (isScenarioA) {
    return {
      scenario: 'A',
      counselingTime: '3-10 mins',
      phrase: 'Intermediate counseling visit lasting greater than 3 minutes up to 10 minutes.',
      icdCode: 'F17.200',
      icdDescription: 'Nicotine dependence, unspecified',
      cptCode: '99406',
      cptDescription: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTERMEDIATE, GREATER THAN 3 MINUTES UP TO 10 MINUTES',
      qualityCodes: ['4000F', '1034F'],
    };
  } else {
    return {
      scenario: 'B',
      counselingTime: '>10 mins',
      phrase: 'Intensive counseling visit lasting greater than 10 minutes. [1, 2]',
      icdCode: 'F17.210',
      icdDescription: 'Nicotine dependence, cigarettes, uncomplicated',
      cptCode: '99407',
      cptDescription: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTENSIVE, GREATER THAN 10 MINUTES',
      qualityCodes: ['4004F', '1036F'],
    };
  }
}

function buildRealisticClinicalPlan(params: {
  assessmentText: string;
  vitals?: any;
  visitCategory?: string;
  smokingData?: SmokingCessationData | null;
  age?: number;
}): string {
  const { assessmentText, vitals, visitCategory, smokingData, age = 65 } = params;
  const upperAssess = (assessmentText || '').toUpperCase();
  const paragraphs: string[] = [];

  // 1. Preventive Exam / AWV / Follow Up
  const isPreventive = upperAssess.includes('Z00') || visitCategory === 'CPE' || visitCategory === 'AWV' || age >= 65;
  if (isPreventive) {
    paragraphs.push(
      'Comprehensive Preventive Exam & AWV: Completed annual adult health maintenance evaluation and wellness review. Conducted health risk assessment, evaluated immunization status, cognitive functioning, and functional independence. Reviewed age-appropriate cancer screening recommendations including screening colonoscopy and mammography. Counseled on balanced Mediterranean-style nutrition, home safety, and 150 minutes of weekly moderate aerobic physical activity. Return in 12 months for routine annual preventive examination.'
    );
  } else if (visitCategory === 'Follow Up' || upperAssess.includes('FOLLOW UP')) {
    paragraphs.push(
      'Follow-Up Chronic Care Evaluation: Established encounter conducted to review interval clinical course, symptom progression, and therapeutic compliance. Evaluated home logs, medication tolerance, and outpatient specialist recommendations.'
    );
  }

  // 2. Hypertension
  if (upperAssess.includes('I10') || upperAssess.includes('401.9') || upperAssess.includes('HYPERTENSION')) {
    const bpSys = vitals?.bpSystolic || 140;
    const bpDia = vitals?.bpDiastolic || 86;
    if (bpSys >= 140 || bpDia >= 90) {
      paragraphs.push(
        `Essential Hypertension: Blood pressure remains suboptimal at ${bpSys}/${bpDia} mmHg today. Escalated antihypertensive therapy by adjusting Lisinopril from 10 mg to 20 mg PO daily. Reinforced dietary sodium restriction (DASH dietary guidelines) and emphasized maintaining a twice-weekly home blood pressure log. Scheduled focused blood pressure recheck in clinic in 4 to 6 weeks.`
      );
    } else {
      paragraphs.push(
        `Essential Hypertension: Blood pressure is stable at ${bpSys}/${bpDia} mmHg. Continue maintenance therapy with Amlodipine 5 mg PO daily. Counseled on low-sodium dietary habits, regular physical activity, and home blood pressure monitoring. Return for routine check in 3 to 6 months.`
      );
    }
  }

  // 3. Type 2 Diabetes Mellitus
  if (upperAssess.includes('E11') || upperAssess.includes('E10') || upperAssess.includes('250.00') || upperAssess.includes('DIABETES')) {
    paragraphs.push(
      'Type 2 Diabetes Mellitus: Evaluated glycemic control; latest HbA1c indicates ongoing need for structured monitoring. Continue Metformin ER 1000 mg PO BID with meals. Emphasized carbohydrate consistency, recognition of hypoglycemia symptoms, and daily self-foot inspection. Order placed for annual dilated retinal eye exam and urine microalbuminuria screening. Recheck HbA1c in 3 months.'
    );
  }

  // 4. Mixed Hyperlipidemia
  if (upperAssess.includes('E78') || upperAssess.includes('HYPERLIPIDEMIA')) {
    paragraphs.push(
      'Mixed Hyperlipidemia: Reviewed fasting lipid profile demonstrating elevated LDL-C levels. In accordance with cardiovascular risk reduction guidelines, adjusted Atorvastatin to 40 mg PO daily at bedtime to reach target LDL reduction goals. Counseled on reducing dietary saturated fats, eliminating trans-fat intake, and increasing daily soluble dietary fiber. Repeat fasting lipid panel scheduled in 6 months.'
    );
  }

  // 5. Musculoskeletal / Joint / Back Pain
  if (upperAssess.includes('M17') || upperAssess.includes('M54') || upperAssess.includes('OSTEOARTHRITIS') || upperAssess.includes('BACK PAIN')) {
    paragraphs.push(
      'Musculoskeletal & Joint Evaluation: Reviewed chronic joint discomfort and functional limitations. Recommended scheduled acetaminophen and topical NSAID gel (Diclofenac 1% gel) PRN for acute symptom flare-ups. Ordered physical therapy regimen focusing on core stabilization and quadriceps strengthening exercises. Counseled on proper lifting ergonomics and heat application.'
    );
  }

  // 6. Acute Bacterial Infection
  if (upperAssess.includes('J02') || upperAssess.includes('J01') || upperAssess.includes('J20') || upperAssess.includes('N39') || upperAssess.includes('INFECTION')) {
    paragraphs.push(
      'Acute Bacterial Infection: Evaluated clinical findings and localized inflammatory signs. Initiated oral antibiotic therapy with Amoxicillin-Clavulanate 875/125 mg PO BID for 10 days. Emphasized taking the complete antibiotic regimen as prescribed even if symptoms improve early. Advised on oral hydration, OTC antipyretics for fever control, and seeking immediate emergency care if shortness of breath or high fever develops.'
    );
  }

  // Fallback clinical paragraph if none matched
  if (paragraphs.length === 0) {
    paragraphs.push(
      'Clinical Care Plan: Evaluated presenting symptomatology and reviewed clinical diagnostic findings. Initiated targeted medical therapy, reinforced healthy lifestyle measures, and scheduled follow-up evaluation in 3 months.'
    );
  }

  // 7. Smoking Cessation Heading & Narrative (if triggered)
  if (smokingData) {
    const smokingText = smokingData.scenario === 'A'
      ? `SMOKING CESSATION:\nPatient counseled on tobacco cessation, health risks of continuing smoking, and benefits of quitting. Discussed pharmacotherapy options and behavioral strategies. ${smokingData.phrase}`
      : `SMOKING CESSATION:\nPatient counseled on tobacco cessation, health risks of continuing smoking, and benefits of quitting. Discussed nicotine replacement therapy, triggers, and relapse prevention strategies. ${smokingData.phrase}`;
    paragraphs.push(smokingText);
  }

  return paragraphs.join('\n\n');
}

function synchronizeAssessmentWithSmoking(assessmentText: string, smokingData: SmokingCessationData | null): string {
  let lines = (assessmentText || '')
    .split('\n')
    .map(l => l.trim())
    .filter(Boolean);

  if (smokingData) {
    // Remove conflicting history codes or existing F17 lines to keep assessment clean
    lines = lines.filter(l => !l.startsWith('Z87.891') && !l.startsWith('F17.'));
    // Append the active ICD-10 diagnosis
    lines.push(`${smokingData.icdCode}  ${smokingData.icdDescription}`);
  }

  return lines.join('\n');
}

function buildReadyChargeSlipItems(patientData: any, smokingData: SmokingCessationData | null): any[] {
  const items: any[] = [];
  const isMedicare = patientData.insuranceType === 'Medicare' || patientData.age >= 65;
  const isPreventive = patientData.visitCategory === 'CPE' || patientData.visitCategory === 'AWV' || patientData.age >= 60;
  const assess = patientData.soapNote?.assessment || '';

  const primaryIcd = isPreventive
    ? (assess.includes('Z00.01') ? 'Z00.01' : 'Z00.00')
    : (assess.split('\n')[0]?.split(' ')[0] || 'I10');

  // 1. Visit / Preventive Code
  if (isPreventive) {
    const visitCpt = isMedicare ? 'G0438' : '99397';
    items.push({
      id: `cpt-${visitCpt}-${Date.now()}-1`,
      cptCode: visitCpt,
      description: isMedicare ? 'ANNUAL WELLNESS VISIT FIRST INITIAL' : 'PREVENTIVE VISIT ESTABLISHED 65+ YRS',
      modifier: '',
      pos: '11',
      units: 1,
      fee: isMedicare ? 210.00 : 220.00,
      linkedIcd10s: [primaryIcd],
    });

    if (assess.includes('I10') || assess.includes('E11')) {
      items.push({
        id: `cpt-99214-${Date.now()}-2`,
        cptCode: '99214',
        description: 'OFFICE/OUTPATIENT VISIT EST MODERATE 30-39 MIN',
        modifier: '25',
        pos: '11',
        units: 1,
        fee: 145.00,
        linkedIcd10s: ['I10', 'E11.9', 'E78.2'].filter(code => assess.includes(code)),
      });
    }
  } else {
    const isAfterHours = patientData.appointmentTime?.includes('06:') || patientData.appointmentTime?.includes('05:30');
    items.push({
      id: `cpt-99214-${Date.now()}-1`,
      cptCode: '99214',
      description: 'OFFICE/OUTPATIENT VISIT EST MODERATE 30-39 MIN',
      modifier: isAfterHours ? '25' : '',
      pos: '11',
      units: 1,
      fee: 145.00,
      linkedIcd10s: ['I10'],
    });

    if (isAfterHours) {
      items.push({
        id: `cpt-99051-${Date.now()}-afterhours`,
        cptCode: '99051',
        description: 'SERVICE PROVIDED DURING EVENING/WEEKEND HOURS',
        modifier: '59',
        pos: '11',
        units: 1,
        fee: 45.00,
        linkedIcd10s: ['I10'],
      });
    }
  }

  // 2. Diagnostic tests completed
  if (Array.isArray(patientData.clinicalTests)) {
    patientData.clinicalTests.forEach((t: any, idx: number) => {
      if (t.status === 'Completed' && t.cptCode) {
        items.push({
          id: `cpt-${t.cptCode}-${Date.now()}-${idx}`,
          cptCode: t.cptCode,
          description: t.testName.toUpperCase(),
          modifier: ['81003', '87880', '87804', '82274', '83036'].includes(t.cptCode) ? 'QW' : '',
          pos: '11',
          units: 1,
          fee: 30.00,
          linkedIcd10s: [primaryIcd],
        });
      }
    });
  }

  // 3. Smoking Cessation Codes
  if (smokingData) {
    items.push({
      id: `cpt-${smokingData.cptCode}-${Date.now()}-smoke`,
      cptCode: smokingData.cptCode,
      description: smokingData.cptDescription,
      modifier: '',
      pos: '11',
      units: 1,
      fee: smokingData.cptCode === '99406' ? 35.00 : 65.00,
      linkedIcd10s: [smokingData.icdCode],
    });

    smokingData.qualityCodes.forEach((qCode, qIdx) => {
      items.push({
        id: `cpt-${qCode}-${Date.now()}-${qIdx}`,
        cptCode: qCode,
        description: qCode === '4000F' ? 'TOBACCO USE CESSATION INTERVENTION, COUNSELING' :
                     qCode === '4004F' ? 'TOBACCO USE CESSATION INTERVENTION, PHARMACOTHERAPY' :
                     qCode === '1034F' ? 'CURRENT TOBACCO SMOKER SCREENED (INTERMEDIATE)' :
                     'CURRENT TOBACCO SMOKER SCREENED (INTENSIVE)',
        modifier: '',
        pos: '11',
        units: 1,
        fee: 0,
        linkedIcd10s: [smokingData.icdCode],
      });
    });
  }

  // 4. Quality Reporting Codes for elderly
  if (patientData.age >= 60) {
    items.push({
      id: `cpt-1160F-${Date.now()}`,
      cptCode: '1160F',
      description: 'MEDICATION REVIEW DOCUMENTED',
      modifier: '',
      pos: '11',
      units: 1,
      fee: 0,
      linkedIcd10s: [primaryIcd],
    });
    items.push({
      id: `cpt-1125F-${Date.now()}`,
      cptCode: '1125F',
      description: 'PAIN ASSESSMENT DOCUMENTED',
      modifier: '',
      pos: '11',
      units: 1,
      fee: 0,
      linkedIcd10s: [primaryIcd],
    });
  }

  return items;
}

// Procedural Fallback Patient Generator when Gemini API is offline/unavailable (e.g. 503 spike)
function generateProceduralPatient(difficulty: string, patientNumber: number = 1) {
  const isExtremePlus = difficulty.toLowerCase().includes('plus') || difficulty.toLowerCase().includes('extreme plus');
  const isExtreme = difficulty.toLowerCase() === 'extreme';
  const isEasy = difficulty.toLowerCase() === 'easy';

  const nowStr = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });
  const patientId = `pat-gen-${Date.now()}`;
  const mrn = `MRN-${Math.floor(100000 + Math.random() * 900000)}`;
  const accountNo = `ACT-${Math.floor(10000 + Math.random() * 90000)}`;

  if (isEasy) {
    return {
      id: patientId,
      mrn,
      accountNo,
      firstName: 'Jordan',
      lastName: 'Taylor',
      dob: '05/14/1992',
      age: 34,
      gender: 'F',
      visitCategory: 'Blood Work',
      primaryInsurance: {
        name: 'AETNA HEALTH COMMERCIAL',
        policyNumber: `POL-${Math.floor(1000000 + Math.random() * 9000000)}`,
        groupNumber: `GRP-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'Commercial',
      },
      provider: 'DR. SARAH JENKINS, MD',
      refProvider: 'Self-Referred',
      appointmentTime: '08:30 AM',
      dosDate: nowStr,
      vitals: {
        date: `${nowStr} 08:30 AM`,
        weightLbs: 145,
        heightInches: 65,
        bmi: 24.1,
        temperatureF: 98.4,
        heartRateBpm: 68,
        respRateBpm: 14,
        bpSystolic: 118,
        bpDiastolic: 76,
        hasPain: false,
        painLevel: 0,
        painAssessmentState: 'no_pain',
        medicationReviewed: true,
        vitalTestsSelected: ['CBC bw'],
      },
      medicationsList: ['Multivitamin Daily'],
      clinicalTests: [
        {
          id: `t-gen-0-${Date.now()}`,
          testName: 'Routine Blood Work (Venipuncture)',
          cptCode: '36415',
          status: 'Completed',
          performedDate: nowStr,
        },
      ],
      labs: [
        { testName: 'CBC Complete Blood Count', value: 'WBC 6.2, Hgb 13.8', unit: 'k/uL', referenceRange: '4.5-11.0', status: 'Normal', date: nowStr },
      ],
      soapNote: {
        subjective: 'Patient presents for scheduled routine annual screening blood work (CBC and Lipid panel). Reports no current medical complaints.',
        objective: 'Vitals: BP 118/76, HR 68, Temp 98.4 F, BMI 24.1. Patient appears healthy, alert, and in no acute distress.',
        assessment: '', // Easy Level Hidden ICDs: Left intentionally blank for blood work visits to force student to manually search and apply Z-codes (Z13.0 / Z13.220)
        plan: '1. Performed venipuncture for CBC and Lipid Panel (Routine Blood Work).\n2. Specimen dispatched to laboratory for analysis.\n3. Patient advised results will be communicated via portal.',
        lastUpdated: `${nowStr} 08:45 AM`,
      },
      careTeam: {
        name: 'DR. SARAH JENKINS, MD',
        role: 'Primary Care Physician',
        refProvider: 'Self-Referred',
        lastVisit: nowStr,
      },
      chargeSlip: {
        templateName: 'BLOOD WORK',
        chargeSlipNote: 'Procedurally generated Easy level blood work encounter.',
        billedItems: [],
      },
    };
  }

  if (isExtremePlus) {
    const shouldTriggerSmoking = Math.random() < 0.6;
    const smokingData = shouldTriggerSmoking ? generateSmokingCessationScenario() : null;

    let baseAssessment = `Z00.01  Encounter for general adult medical examination with abnormal findings
250.00  Diabetes mellitus without mention of complication
E10.9  Type 1 diabetes mellitus without complications
E11.9  Type 2 diabetes mellitus without complications
M54  Low back pain
Z85.038  Personal history of malignant neoplasm of large intestine
I35.0  Nonrheumatic aortic valve stenosis
C34.90  Malignant neoplasm of unspecified part of right bronchus or lung
401.9  Unspecified essential hypertension
I10  Essential hypertension
E78.2  Mixed hyperlipidemia
M17.0  Bilateral primary osteoarthritis of knee
E53.8  Deficiency of other specified B group vitamins`;

    if (!smokingData) {
      baseAssessment += '\nZ87.891  Personal history of nicotine dependence';
    }

    const synchronizedAssessment = synchronizeAssessmentWithSmoking(baseAssessment, smokingData);

    const vitalsObj = {
      date: `${nowStr} 09:15 AM`,
      weightLbs: 212,
      heightInches: 69,
      bmi: 31.3,
      temperatureF: 98.2,
      heartRateBpm: 76,
      respRateBpm: 16,
      bpSystolic: 144,
      bpDiastolic: 88,
      hasPain: true,
      painLevel: 3,
      painAssessmentState: 'pain',
      medicationReviewed: true,
      vitalTestsSelected: ['CBC bw', 'urinalysis', 'ekg/ecg', 'spirometry', 'IFOBT', 'phq9'],
    };

    const clinicalTestsList = [
      { id: `t-gen-0-${Date.now()}`, testName: 'Routine Blood Work (Venipuncture)', cptCode: '36415', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-1-${Date.now()}`, testName: 'Automated Urinalysis without Microscopy', cptCode: '81003', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-2-${Date.now()}`, testName: 'Routine EKG 12 Lead', cptCode: '93000', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-3-${Date.now()}`, testName: 'Breathing Capacity Test (Spirometry)', cptCode: '94010', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-4-${Date.now()}`, testName: 'Colorectal Cancer Screen FOBT Immunoassay', cptCode: 'G0328', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-5-${Date.now()}`, testName: 'Brief Emotional / Behavioral Assessment', cptCode: '96127', status: 'Completed', performedDate: nowStr },
    ];

    const planNarrative = buildRealisticClinicalPlan({
      assessmentText: synchronizedAssessment,
      vitals: vitalsObj,
      visitCategory: 'CPE',
      smokingData,
      age: 72,
    });

    const readyPatient: any = {
      id: patientId,
      mrn,
      accountNo,
      firstName: 'Robert',
      lastName: 'Henderson',
      dob: '11/03/1953',
      age: 72,
      gender: 'M',
      visitCategory: 'CPE',
      primaryInsurance: {
        name: 'MEDICARE PART B',
        policyNumber: `POL-${Math.floor(1000000 + Math.random() * 9000000)}`,
        groupNumber: `GRP-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'Medicare',
      },
      provider: 'DR. ROBERT CHEN, MD',
      refProvider: 'Self-Referred',
      appointmentTime: '09:15 AM',
      dosDate: nowStr,
      vitals: vitalsObj,
      medicationsList: ['Lisinopril 20mg Daily', 'Metformin 1000mg BID', 'Atorvastatin 40mg Daily'],
      clinicalTests: clinicalTestsList,
      labs: [
        { testName: 'HbA1c Hemoglobin A1c', value: '7.4%', unit: '%', referenceRange: '< 5.7%', status: 'Elevated', date: nowStr },
        { testName: 'LDL Cholesterol', value: '124', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: nowStr },
      ],
      soapNote: {
        subjective: '72-year-old male presents for Annual Wellness Visit (AWV) and Comprehensive Preventive Exam (CPE). Reports occasional fatigue and mild bilateral knee joint stiffness. Denies acute chest pain or shortness of breath.',
        objective: 'Vitals: BP 144/88 mmHg, HR 76, Temp 98.2 F, BMI 31.3 (Obese). Height 69 in, Weight 212 lbs. Pain score 3/10. Full system exam completed. Medications reviewed with patient.',
        assessment: synchronizedAssessment,
        plan: planNarrative,
        lastUpdated: `${nowStr} 09:45 AM`,
      },
      careTeam: {
        name: 'DR. ROBERT CHEN, MD',
        role: 'Primary Care Physician',
        refProvider: 'Self-Referred',
        lastVisit: nowStr,
      },
      smokingCessation: smokingData || undefined,
      chargeSlip: {
        templateName: 'CPE / AWV',
        chargeSlipNote: smokingData
          ? `Generated EXTREME PLUS audit chart with Smoking Cessation (${smokingData.counselingTime}). Requires scrubbing dirty/obsolete codes.`
          : 'Generated EXTREME PLUS audit chart (requires scrubbing dirty/obsolete codes).',
        billedItems: [],
      },
    };

    readyPatient.chargeSlip.billedItems = buildReadyChargeSlipItems(readyPatient, smokingData);
    return readyPatient;
  }

  if (isExtreme) {
    const shouldTriggerSmoking = Math.random() < 0.6;
    const smokingData = shouldTriggerSmoking ? generateSmokingCessationScenario() : null;

    let baseAssessment = 'Z00.00  Encounter for general adult medical examination without abnormal findings\nI10  Essential hypertension\nE78.2  Mixed hyperlipidemia';
    const synchronizedAssessment = synchronizeAssessmentWithSmoking(baseAssessment, smokingData);

    const vitalsObj = {
      date: `${nowStr} 10:00 AM`,
      weightLbs: 188,
      heightInches: 64,
      bmi: 32.3,
      temperatureF: 98.6,
      heartRateBpm: 74,
      respRateBpm: 16,
      bpSystolic: 138,
      bpDiastolic: 86,
      hasPain: false,
      painLevel: 0,
      painAssessmentState: 'no_pain',
      medicationReviewed: true,
      vitalTestsSelected: ['CBC bw', 'urinalysis', 'ekg/ecg', 'spirometry', 'IFOBT', 'phq9'],
    };

    const clinicalTestsList = [
      { id: `t-gen-0-${Date.now()}`, testName: 'Routine Blood Work (Venipuncture)', cptCode: '36415', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-1-${Date.now()}`, testName: 'Automated Urinalysis without Microscopy', cptCode: '81003', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-2-${Date.now()}`, testName: 'Routine EKG 12 Lead', cptCode: '93000', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-3-${Date.now()}`, testName: 'Breathing Capacity Test (Spirometry)', cptCode: '94010', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-4-${Date.now()}`, testName: 'Colorectal Cancer Screen FOBT Immunoassay', cptCode: 'G0328', status: 'Completed', performedDate: nowStr },
      { id: `t-gen-5-${Date.now()}`, testName: 'Brief Emotional / Behavioral Assessment', cptCode: '96127', status: 'Completed', performedDate: nowStr },
    ];

    const planNarrative = buildRealisticClinicalPlan({
      assessmentText: synchronizedAssessment,
      vitals: vitalsObj,
      visitCategory: 'CPE',
      smokingData,
      age: 67,
    });

    const readyPatient: any = {
      id: patientId,
      mrn,
      accountNo,
      firstName: 'Eleanor',
      lastName: 'Vance',
      dob: '08/19/1958',
      age: 67,
      gender: 'F',
      visitCategory: 'CPE',
      primaryInsurance: {
        name: 'MEDICARE PART B',
        policyNumber: `POL-${Math.floor(1000000 + Math.random() * 9000000)}`,
        groupNumber: `GRP-${Math.floor(1000 + Math.random() * 9000)}`,
        type: 'Medicare',
      },
      provider: 'DR. SARAH JENKINS, MD',
      refProvider: 'Self-Referred',
      appointmentTime: '10:00 AM',
      dosDate: nowStr,
      vitals: vitalsObj,
      medicationsList: ['Amlodipine 5mg Daily', 'Atorvastatin 20mg Daily'],
      clinicalTests: clinicalTestsList,
      labs: [
        { testName: 'LDL Cholesterol', value: '115', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: nowStr },
      ],
      soapNote: {
        subjective: '67-year-old female presents for Annual Wellness Visit (AWV) and Comprehensive Preventive Exam. Overall feeling well. Denies acute complaints.',
        objective: 'Vitals: BP 138/86, HR 74, Temp 98.6 F, BMI 32.3. Full preventive exam completed. Medications reviewed.',
        assessment: synchronizedAssessment,
        plan: planNarrative,
        lastUpdated: `${nowStr} 10:30 AM`,
      },
      careTeam: {
        name: 'DR. SARAH JENKINS, MD',
        role: 'Primary Care Physician',
        refProvider: 'Self-Referred',
        lastVisit: nowStr,
      },
      smokingCessation: smokingData || undefined,
      chargeSlip: {
        templateName: 'CPE',
        chargeSlipNote: smokingData
          ? `Generated Extreme CPE encounter with Smoking Cessation (${smokingData.counselingTime}).`
          : 'Generated Extreme CPE encounter.',
        billedItems: [],
      },
    };

    readyPatient.chargeSlip.billedItems = buildReadyChargeSlipItems(readyPatient, smokingData);
    return readyPatient;
  }

  // Fallback: HARD Level
  const shouldTriggerSmoking = Math.random() < 0.6;
  const smokingData = shouldTriggerSmoking ? generateSmokingCessationScenario() : null;

  let baseAssessment = 'I10  Essential hypertension\nE11.9  Type 2 diabetes mellitus without complications\nE78.2  Mixed hyperlipidemia';
  const synchronizedAssessment = synchronizeAssessmentWithSmoking(baseAssessment, smokingData);

  const vitalsObj = {
    date: `${nowStr} 06:15 PM`,
    weightLbs: 195,
    heightInches: 70,
    bmi: 28.0,
    temperatureF: 98.6,
    heartRateBpm: 78,
    respRateBpm: 16,
    bpSystolic: 138,
    bpDiastolic: 86,
    hasPain: false,
    painLevel: 0,
    painAssessmentState: 'no_pain',
    medicationReviewed: true,
    vitalTestsSelected: ['urinalysis', 'ekg/ecg'],
  };

  const clinicalTestsList = [
    { id: `t-gen-0-${Date.now()}`, testName: 'Automated Urinalysis without Microscopy', cptCode: '81003', status: 'Completed', performedDate: nowStr },
    { id: `t-gen-1-${Date.now()}`, testName: 'Routine EKG 12 Lead', cptCode: '93000', status: 'Completed', performedDate: nowStr },
  ];

  const planNarrative = buildRealisticClinicalPlan({
    assessmentText: synchronizedAssessment,
    vitals: vitalsObj,
    visitCategory: 'Follow Up',
    smokingData,
    age: 51,
  });

  const readyPatient: any = {
    id: patientId,
    mrn,
    accountNo,
    firstName: 'Marcus',
    lastName: 'Vance',
    dob: '03/22/1975',
    age: 51,
    gender: 'M',
    visitCategory: 'Follow Up',
    primaryInsurance: {
      name: 'BLUE CROSS COMMERCIAL',
      policyNumber: `POL-${Math.floor(1000000 + Math.random() * 9000000)}`,
      groupNumber: `GRP-${Math.floor(1000 + Math.random() * 9000)}`,
      type: 'Commercial',
    },
    provider: 'DR. SARAH JENKINS, MD',
    refProvider: 'Self-Referred',
    appointmentTime: '06:15 PM',
    dosDate: nowStr,
    vitals: vitalsObj,
    medicationsList: ['Lisinopril 10mg Daily', 'Metformin 500mg BID'],
    clinicalTests: clinicalTestsList,
    labs: [
      { testName: 'HbA1c Hemoglobin A1c', value: '6.9%', unit: '%', referenceRange: '< 5.7%', status: 'Elevated', date: nowStr },
    ],
    soapNote: {
      subjective: '51-year-old male presents for evening chronic care follow-up for Hypertension and Type 2 Diabetes. Reports good medication compliance.',
      objective: 'Vitals: BP 138/86, HR 78, Temp 98.6 F, BMI 28.0. Heart RRR, lungs clear to auscultation.',
      assessment: synchronizedAssessment,
      plan: planNarrative,
      lastUpdated: `${nowStr} 06:45 PM`,
    },
    careTeam: {
      name: 'DR. SARAH JENKINS, MD',
      role: 'Primary Care Physician',
      refProvider: 'Self-Referred',
      lastVisit: nowStr,
    },
    smokingCessation: smokingData || undefined,
    chargeSlip: {
      templateName: 'FOLLOW UP',
      chargeSlipNote: smokingData
        ? `Generated Hard level follow-up encounter with Smoking Cessation (${smokingData.counselingTime}).`
        : 'Generated Hard level follow-up encounter.',
      billedItems: [],
    },
  };

  readyPatient.chargeSlip.billedItems = buildReadyChargeSlipItems(readyPatient, smokingData);
  return readyPatient;
}
app.post('/api/generate-patient', async (req, res) => {
  try {
    const { difficulty = 'Hard' } = req.body;
    const ai = getGenAI();

    const prompt = `You are a medical simulation engine. Generate a realistic clinical patient record for an EHR simulator based on the requested difficulty level: "${difficulty}".

STRICT GENERAL RULES YOU MUST FOLLOW:
1. Demographics & Vitals:
   - Generate a random Age between 20 and 82 (or 55 to 80 if EXTREME or EXTREME PLUS).
   - If Age < 65, Insurance MUST be "Commercial" (e.g. "BLUE CROSS COMMERCIAL", "AETNA HEALTH", "UNITED HEALTHCARE").
   - If Age >= 65, Insurance can be "Medicare" (e.g. "MEDICARE PART B") or "Commercial".
   - Generate clinically consistent Vitals (bpSystolic: 110-170, bpDiastolic: 70-100, bmi: 19-38, weightLbs: 120-250, heightInches: 62-74, temperatureF: 97.8-99.2, heartRateBpm: 60-95, respRateBpm: 12-20).

2. Assessment & Plain Text Tests Formatting Rules (CRITICAL):
   - The "assessment" field MUST be formatted as lines with exact format: [ICD Code]  [Description] (Note: double space between code and description).
     Example:
     Z00.01  Encounter for general adult medical examination
     I10  Essential hypertension
     E11.9  Type 2 diabetes mellitus without complications
   - PLAIN TEXT TESTS ONLY RULE:
     * DO NOT include HTML UI boxes, status indicators, or CPT codes in the tests array.
     * Output as a strict, plain text list of test strings.
     * For blood work, use these exact strings randomly: "CBC bw", "CMP bw", "non fasting bw", "metabolic bw", "MMRV bw", "lipid panel bw", "lipid panel report", "urinalysis".
     * Occasionally include "lipid panel report" alongside "lipid panel bw" to test if the user bills the extra CPT (80061).
     * Other permitted plain text test strings: "ekg/ecg", "spirometry", "IFOBT", "phq9", "alcohol screening", "pt falls assesment", "covid".
     * Example format: ["CBC bw", "lipid panel bw", "lipid panel report"]

3. PAYER-SPECIFIC CODING LOGIC & TRACKING CODES:
   a) Insurance / Payer Rules:
      - If Insurance is Medicare (Age 65+): AWV must be coded as G0438 or G0439. If an FOBT test is generated, use G0328 or G0327.
      - If Insurance is Commercial: CPE must be coded as 9938X or 9939X (e.g. 99385, 99395, 99396). If an FOBT test is generated, use 82274.
      - Modifier 25 Logic: If scenario includes both a Preventive Exam and active problem treated, Modifier -25 belongs on the E/M code (e.g. 99213), NOT the preventive code.
   b) F-Code & Quality Tracking Injections:
      - ASCVD Risk (G0538): If generated Assessment includes E78.2 (hyperlipidemia), prompt scenario requiring G0538 linked to active disease (E78.2), NOT Z-code.
      - 1170F & 1101F: If G0439 or 9939X is billed, 1170F (functional) and 1101F (risk) are required and linked to Z00.00/Z00.01. Sequence 1170F last.
      - 3023F: If "spirometry" is in test list, bill 3023F.
      - 3017F: If "FOBT" or colorectal screening is in test list, bill 3017F.
   c) Strict ICD-10 Linking Rules:
      - Preventive codes (G043X, 9939X) must take Z00.00/Z00.01 in primary position.
      - Office visit sick codes (9921X, 9920X) must take active chronic conditions (e.g. I10, E78.2) and MUST NOT link to Z00.0X.
      - Lipid Panel (80061) if billed must share same ICD-10 linking as venipuncture (36415).

4. DIFFICULTY LEVEL SPECIFIC CONSTRAINTS:

LEVEL 1: EASY (Procedure-Only / Nurse Visits)
- Scenario: Routine blood work OR an injection.
- E/M RULE: DO NOT include complex examinations or doctor's decisions (visitCategory: "Blood Work" or "Injection"). No E/M visit code (99212-99215) should be billed.
- EASY LEVEL HIDDEN ICDS TWIST (CRITICAL):
  * If the patient is there ONLY for blood work (CBC, CMP, Lipid), DO NOT output the corresponding Z-code (Z13.0, Z13.220, Z13.228) in the "assessment" field!
  * Leave the "assessment" field intentionally blank ("") or omit the primary Z-code reason.
  * The goal is to force the student user to read the Plan/Tests, realize it's a blood work visit, and manually search for and apply the correct Z-code (Z13.0, Z13.220, or Z13.228) themselves.
- IF INJECTION:
  * Plan administering injection (e.g. J3420 B12 for E53.8, J1100 Dexamethasone for J02.9, J1885 Toradol for M54.50).

LEVEL 2: HARD (Follow-Ups, After-Hours, & Physical Therapy)
- Scenario: Chronic care follow-up or Physical Therapy session.
- VARIATION A (After Hours): Appointment time outside 9:00 AM - 5:00 PM (e.g. "05:30 PM", "06:15 PM") -> forces CPT 99051 with modifier -59.
- VARIATION B (Physical Therapy): PT SOAP note with musculoskeletal ICDs.
- VARIATION C (Standard Follow-Up): Chronic care follow-up (I10, E11.9, E78.2). Include 1 or 2 plain text tests (e.g. ["urinalysis", "ekg/ecg"]).

LEVEL 3: EXTREME (CPE / AWV)
- Scenario: Comprehensive Preventive Exam / Annual Wellness Visit.
- Assessment MUST include Z00.00 or Z00.01 as primary diagnosis.
- TESTS: Always list 3 to 6 plain text tests e.g. ["CBC bw", "urinalysis", "ekg/ecg", "spirometry", "IFOBT", "phq9"].
- Follow Medicare vs Commercial payer rules for AWV vs CPE and G0328 vs 82274.

LEVEL 4: EXTREME PLUS (CPE/AWV + Audit / Dirty Codes)
- Scenario: A bloated, heavily flawed CPE chart that requires scrubbing.
- Apply EXTREME rules PLUS 12 to 17 diagnosis codes with injected errors (obsolete ICD-9s, Excludes1 conflicts, truncated codes, irrelevant history).
- TESTS: 3 to 6 plain text tests e.g. ["CBC bw", "urinalysis", "ekg/ecg", "spirometry", "IFOBT", "phq9"].

5. PLAN SECTION OVERHAUL & SMOKING CESSATION RULES (MANDATORY):
   a) Realistic Clinical Plan Paragraphs:
      - The "plan" field MUST be written as realistic clinical narrative paragraphs based on the patient's diagnosed conditions (ICD-10s).
      - Include specific medication management, such as:
        * Antibiotic prescriptions (e.g. Amoxicillin-Clavulanate 875/125mg BID, Ceftriaxone, or Azithromycin) for infections.
        * Statin adjustments for elevated LDL (e.g. Atorvastatin 40mg daily at bedtime).
        * HbA1c monitoring and Metformin continuation/titration for diabetes.
        * Antihypertensive therapy (e.g. Lisinopril or Amlodipine) and DASH diet for hypertension.
      - DO NOT include generic bulleted test lists (e.g. do NOT write "Ordered routine blood work, urinalysis, EKG..."). All tests belong exclusively in the "tests" array.
   b) Randomized Smoking Cessation Module (For Hard, Extreme, and Extreme Plus levels):
      - Introduce a random probability trigger (~50% chance). If triggered, append a distinct "SMOKING CESSATION:" heading inside the "plan" field.
      - Inject one of these two exact scenarios:
        * Scenario A (3-10 mins): Inject the exact phrase "Intermediate counseling visit lasting greater than 3 minutes up to 10 minutes." Concurrently include "F17.200  Nicotine dependence, unspecified" in the "assessment" field.
        * Scenario B (>10 mins): Inject the exact phrase "Intensive counseling visit lasting greater than 10 minutes. [1, 2]". Concurrently include "F17.210  Nicotine dependence, cigarettes, uncomplicated" in the "assessment" field.

Return ONLY a raw JSON object matching this schema (no markdown wrap, no backticks):
{
  "firstName": "String",
  "lastName": "String",
  "age": Number,
  "gender": "M" or "F",
  "dob": "MM/DD/YYYY",
  "visitCategory": "CPE" | "AWV" | "Blood Work" | "Injection" | "Physical Therapy" | "Follow Up",
  "insuranceName": "String",
  "insuranceType": "Commercial" or "Medicare",
  "provider": "String",
  "refProvider": "String",
  "appointmentTime": "09:15 AM" | "11:30 AM" | "02:00 PM" | "05:30 PM" | "06:15 PM" | "08:30 AM" | "SAT 10:00 AM",
  "bpSystolic": Number,
  "bpDiastolic": Number,
  "bmi": Number,
  "weightLbs": Number,
  "heightInches": Number,
  "temperatureF": Number,
  "heartRateBpm": Number,
  "respRateBpm": Number,
  "hasPain": Boolean,
  "painLevel": Number,
  "painAssessmentState": "pain" | "no_pain" | "none",
  "medicationReviewed": Boolean,
  "medicationsList": ["String"],
  "subjective": "String",
  "objective": "String",
  "assessment": "String",
  "plan": "String",
  "tests": ["String"]
}`;

    let data;
    try {
      const response = await generateWithFallback(
        ai,
        ['gemini-3.6-flash', 'gemini-3.5-flash', 'gemini-3.1-flash-lite'],
        {
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            temperature: 0.8,
          },
        }
      );

      const jsonText = response.text || '{}';
      data = JSON.parse(jsonText);
    } catch (err: any) {
      console.warn(`Gemini API error during patient generation (${err?.message || err}), serving procedural ${difficulty} fallback:`);
      const proceduralPatient = generateProceduralPatient(difficulty);
      return res.json({ patient: proceduralPatient });
    }

    const patientId = `pat-gen-${Date.now()}`;
    const mrn = `MRN-${Math.floor(100000 + Math.random() * 900000)}`;
    const accountNo = `ACT-${Math.floor(10000 + Math.random() * 90000)}`;
    const nowStr = new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' });

    // Map test names from allowed list to clinicalTestOrder & vitalTestsSelected
    const isMedicarePayer = data.insuranceType === 'Medicare' || data.age >= 65;
    const fobtCode = isMedicarePayer ? 'G0328' : '82274';

    const testMap: Record<string, { name: string; cpt: string }> = {
      'cbc bw': { name: 'CBC bw', cpt: '36415' },
      'cmp bw': { name: 'CMP bw', cpt: '36415' },
      'non fasting bw': { name: 'non fasting bw', cpt: '36415' },
      'metabolic bw': { name: 'metabolic bw', cpt: '36415' },
      'mmrv bw': { name: 'MMRV bw', cpt: '36415' },
      'lipid panel bw': { name: 'lipid panel bw', cpt: '36415' },
      'lipid panel report': { name: 'lipid panel report', cpt: '80061' },
      'urinalysis': { name: 'urinalysis', cpt: '81003' },
      'routine blood work': { name: 'Routine Blood Work', cpt: '36415' },
      'ekg/ecg': { name: 'ekg/ecg', cpt: '93000' },
      'spirometry': { name: 'spirometry', cpt: '94010' },
      'ifobt': { name: 'IFOBT', cpt: fobtCode },
      'fobt': { name: 'IFOBT', cpt: fobtCode },
      'phq9': { name: 'phq9', cpt: '96127' },
      'alcohol screening': { name: 'alcohol screening', cpt: 'G0442' },
      'pt falls assesment': { name: 'pt falls assesment', cpt: '1100F' },
      'covid': { name: 'covid', cpt: '87426' },
    };

    const clinicalTests: any[] = [];
    const vitalTestsSelected: string[] = [];
    const rawTestsList: string[] = Array.isArray(data.tests) ? data.tests : ['CBC bw', 'urinalysis'];

    if (Array.isArray(data.tests)) {
      data.tests.forEach((t: string, idx: number) => {
        const foundKey = Object.keys(testMap).find((k) => k.toLowerCase() === t.toLowerCase());
        if (foundKey) {
          const item = testMap[foundKey];
          clinicalTests.push({
            id: `t-gen-${idx}-${Date.now()}`,
            testName: item.name,
            cptCode: item.cpt,
            status: 'Completed',
            performedDate: nowStr,
          });
          vitalTestsSelected.push(foundKey);
        } else {
          // Default fallback mapping for unrecognized test string
          clinicalTests.push({
            id: `t-gen-${idx}-${Date.now()}`,
            testName: t,
            cptCode: '36415',
            status: 'Completed',
            performedDate: nowStr,
          });
          vitalTestsSelected.push(t);
        }
      });
    }

    // For non-Easy patients (Hard, Extreme, Extreme Plus), apply clinical plan overhaul & smoking cessation synchronization
    let smokingData: SmokingCessationData | null = null;
    const isNonEasy = difficulty.toLowerCase() !== 'easy';

    if (isNonEasy) {
      // Check if Gemini already provided smoking cessation, or trigger randomly with ~60% probability
      const rawPlan = data.plan || '';
      const rawAssess = data.assessment || '';
      const geminiHasA = /greater than 3 minutes up to 10 minutes/i.test(rawPlan) || rawAssess.includes('F17.200');
      const geminiHasB = /greater than 10 minutes/i.test(rawPlan) || rawAssess.includes('F17.210');

      if (geminiHasA) {
        smokingData = {
          scenario: 'A',
          counselingTime: '3-10 mins',
          phrase: 'Intermediate counseling visit lasting greater than 3 minutes up to 10 minutes.',
          icdCode: 'F17.200',
          icdDescription: 'Nicotine dependence, unspecified',
          cptCode: '99406',
          cptDescription: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTERMEDIATE, GREATER THAN 3 MINUTES UP TO 10 MINUTES',
          qualityCodes: ['4000F', '1034F'],
        };
      } else if (geminiHasB) {
        smokingData = {
          scenario: 'B',
          counselingTime: '>10 mins',
          phrase: 'Intensive counseling visit lasting greater than 10 minutes. [1, 2]',
          icdCode: 'F17.210',
          icdDescription: 'Nicotine dependence, cigarettes, uncomplicated',
          cptCode: '99407',
          cptDescription: 'SMOKING AND TOBACCO CESSATION COUNSELING VISIT; INTENSIVE, GREATER THAN 10 MINUTES',
          qualityCodes: ['4004F', '1036F'],
        };
      } else if (Math.random() < 0.6) {
        smokingData = generateSmokingCessationScenario();
      }
    }

    const finalAssessment = synchronizeAssessmentWithSmoking(
      data.assessment || 'Z00.01  Encounter for general adult medical examination\nI10  Essential hypertension',
      smokingData
    );

    const finalPlan = isNonEasy
      ? buildRealisticClinicalPlan({
          assessmentText: finalAssessment,
          vitals: {
            bpSystolic: Number(data.bpSystolic) || 128,
            bpDiastolic: Number(data.bpDiastolic) || 82,
            bmi: Number(data.bmi) || 25.8,
          },
          visitCategory: data.visitCategory || 'Follow Up',
          smokingData,
          age: Number(data.age) || 45,
        })
      : (data.plan || 'Routine care.');

    const newPatient: any = {
      id: patientId,
      mrn,
      accountNo,
      firstName: data.firstName || 'Alex',
      lastName: data.lastName || 'Morgan',
      dob: data.dob || '04/12/1980',
      age: Number(data.age) || 45,
      gender: data.gender === 'F' ? 'F' : 'M',
      visitCategory: data.visitCategory || 'Follow Up',
      primaryInsurance: {
        name: data.insuranceName || 'HEALTHFIRST COMMERCIAL',
        policyNumber: `POL-${Math.floor(1000000 + Math.random() * 9000000)}`,
        groupNumber: `GRP-${Math.floor(1000 + Math.random() * 9000)}`,
        type: data.age >= 65 ? (data.insuranceType || 'Medicare') : 'Commercial',
      },
      provider: data.provider || 'DR. SARAH JENKINS, MD',
      refProvider: data.refProvider || 'Self-Referred',
      appointmentTime: data.appointmentTime || '09:15 AM',
      dosDate: nowStr,
      vitals: {
        date: `${nowStr} ${data.appointmentTime || '09:15 AM'}`,
        weightLbs: Number(data.weightLbs) || 170,
        heightInches: Number(data.heightInches) || 68,
        bmi: Number(data.bmi) || 25.8,
        temperatureF: Number(data.temperatureF) || 98.6,
        heartRateBpm: Number(data.heartRateBpm) || 72,
        respRateBpm: Number(data.respRateBpm) || 16,
        bpSystolic: Number(data.bpSystolic) || 128,
        bpDiastolic: Number(data.bpDiastolic) || 82,
        hasPain: Boolean(data.hasPain),
        painLevel: Number(data.painLevel) || 0,
        painAssessmentState: data.painAssessmentState || (data.hasPain ? 'pain' : 'no_pain'),
        medicationReviewed: data.medicationReviewed ?? true,
        vitalTestsSelected,
      },
      medicationsList: Array.isArray(data.medicationsList) ? data.medicationsList : ['Lisinopril 10mg Daily'],
      clinicalTests,
      labs: [
        { testName: 'HbA1c Hemoglobin A1c', value: '7.1%', unit: '%', referenceRange: '< 5.7%', status: 'Elevated', date: nowStr },
        { testName: 'LDL Cholesterol', value: '118', unit: 'mg/dL', referenceRange: '< 100', status: 'Elevated', date: nowStr },
      ],
      soapNote: {
        subjective: data.subjective || 'Patient presents for routine follow up. Overall feeling well.',
        objective: data.objective || `Vitals reviewed. BP ${data.bpSystolic || 128}/${data.bpDiastolic || 82}. BMI ${data.bmi || 25.8}. Physical exam unremarkable.`,
        assessment: finalAssessment,
        plan: finalPlan,
        lastUpdated: `${nowStr} 09:30 AM`,
      },
      careTeam: {
        name: data.provider || 'DR. SARAH JENKINS, MD',
        role: 'Primary Care Physician',
        refProvider: data.refProvider || 'Self-Referred',
        lastVisit: nowStr,
      },
      smokingCessation: smokingData || undefined,
      chargeSlip: {
        templateName: (data.visitCategory || 'FOLLOW UP').toUpperCase(),
        chargeSlipNote: smokingData
          ? `Encounter generated via Gemini (${difficulty} level) with Smoking Cessation (${smokingData.counselingTime}).`
          : `Encounter generated via Gemini (${difficulty} level).`,
        billedItems: [],
      },
    };

    newPatient.chargeSlip.billedItems = buildReadyChargeSlipItems(newPatient, smokingData);

    res.json({ patient: newPatient });
  } catch (error: any) {
    console.error('Generate patient error, using procedural fallback:', error);
    const difficulty = req.body?.difficulty || 'Hard';
    const fallbackPatient = generateProceduralPatient(difficulty);
    res.json({ patient: fallbackPatient });
  }
});

// ---------------------------------------------------------------------------
// 5. VITE MIDDLEWARE & STATIC SERVING
// ---------------------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
