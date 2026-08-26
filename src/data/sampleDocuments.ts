import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export interface SampleDocMetadata {
  id: string;
  name: string;
  category: 'medical' | 'contract' | 'financial' | 'academic';
  description: string;
  pageCount: number;
  tags: string[];
}

export const SAMPLE_DOCUMENTS: SampleDocMetadata[] = [
  {
    id: 'sample-medical-clinical',
    name: 'Clinical_Cardiology_Guidelines_2026.pdf',
    category: 'medical',
    description: 'Evidence-based acute coronary syndrome management and clinical pathway protocol.',
    pageCount: 3,
    tags: ['Cardiology', 'Clinical', 'Guidelines', 'Protocols']
  },
  {
    id: 'sample-business-contract',
    name: 'Master_SaaS_Service_Agreement_v4.pdf',
    category: 'contract',
    description: 'Enterprise software licensing agreement with standard confidentiality, indemnification, and SLA terms.',
    pageCount: 3,
    tags: ['Contract', 'Legal', 'SaaS', 'Confidential']
  },
  {
    id: 'sample-quarterly-financial',
    name: 'Q3_Global_Financial_Performance.pdf',
    category: 'financial',
    description: 'Consolidated revenue metrics, margin expansion, and department operating cash flow breakdown.',
    pageCount: 2,
    tags: ['Financial', 'Revenue', 'Audit', 'Q3']
  }
];

export async function generateSamplePdfBytes(sampleId: string): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  const timesRomanFont = await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const timesRomanBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  if (sampleId === 'sample-medical-clinical') {
    // Page 1: Clinical Overview
    const p1 = pdfDoc.addPage([595.28, 841.89]); // A4
    p1.drawRectangle({
      x: 30, y: 780, width: 535, height: 40,
      color: rgb(0.08, 0.58, 0.53) // Teal brand
    });
    p1.drawText('CLINICAL PRACTICE GUIDELINE — CARDIOLOGY', {
      x: 45, y: 795, size: 14, font: helveticaBold, color: rgb(1, 1, 1)
    });
    p1.drawText('Department of Cardiovascular Medicine & Emergency Diagnostics', {
      x: 45, y: 755, size: 10, font: helveticaFont, color: rgb(0.3, 0.4, 0.45)
    });
    p1.drawLine({
      start: { x: 45, y: 745 }, end: { x: 550, y: 745 },
      thickness: 1, color: rgb(0.85, 0.9, 0.9)
    });

    p1.drawText('1. Executive Summary & Diagnostic Criteria', {
      x: 45, y: 715, size: 13, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p1.drawText(
      'Acute Coronary Syndrome (ACS) encompasses non-ST-elevation myocardial infarction\n' +
      '(NSTEMI) and unstable angina. Immediate clinical triage, high-sensitivity cardiac troponin\n' +
      '(hs-cTnI) assays, and continuous 12-lead ECG monitoring must be established within\n' +
      '10 minutes of patient presentation in the emergency department.',
      { x: 45, y: 690, size: 10, font: timesRomanFont, color: rgb(0.15, 0.2, 0.25), lineHeight: 14 }
    );

    p1.drawText('2. Risk Stratification via HEART Score Protocol', {
      x: 45, y: 605, size: 13, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p1.drawText(
      'Patients are stratified using the validated HEART scoring matrix:\n' +
      '• History: Highly suspicious (2 pts), Moderately suspicious (1 pt), Slightly suspicious (0 pts)\n' +
      '• ECG: Significant ST-depression (2 pts), Non-specific repolarization (1 pt), Normal (0 pts)\n' +
      '• Age: ≥ 65 years (2 pts), 45-64 years (1 pt), < 45 years (0 pts)\n' +
      '• Risk Factors: ≥ 3 risk factors (2 pts), 1-2 risk factors (1 pt), No risk factors (0 pts)\n' +
      '• Troponin: > 3x normal limit (2 pts), 1-3x normal limit (1 pt), Normal (0 pts)',
      { x: 45, y: 580, size: 9.5, font: timesRomanFont, color: rgb(0.15, 0.2, 0.25), lineHeight: 14 }
    );

    p1.drawRectangle({
      x: 45, y: 440, width: 505, height: 45,
      color: rgb(0.94, 0.99, 0.98), borderColor: rgb(0.08, 0.58, 0.53), borderWidth: 1
    });
    p1.drawText('CRITICAL CLINICAL ALERT:', {
      x: 55, y: 468, size: 9.5, font: helveticaBold, color: rgb(0.08, 0.46, 0.42)
    });
    p1.drawText('A HEART score of 0-3 confers low risk (<1.7% MACE at 6 weeks). Scores 4-6 require admission and observation.', {
      x: 55, y: 452, size: 8.5, font: helveticaFont, color: rgb(0.15, 0.25, 0.25)
    });

    p1.drawText('Page 1 of 3 — Clinical Reference Document — Confidential Medical Record', {
      x: 140, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });

    // Page 2: Pharmacotherapy Pathway
    const p2 = pdfDoc.addPage([595.28, 841.89]);
    p2.drawText('2. Pharmacotherapeutic Protocols & Antiplatelet Regimens', {
      x: 45, y: 780, size: 14, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p2.drawLine({
      start: { x: 45, y: 765 }, end: { x: 550, y: 765 },
      thickness: 1, color: rgb(0.85, 0.9, 0.9)
    });

    p2.drawText(
      'Dual Antiplatelet Therapy (DAPT) recommendations:\n\n' +
      '1. Aspirin: Initial loading dose 300 mg orally chewed, followed by 75-100 mg daily maintenance.\n' +
      '2. P2Y12 Inhibitor:\n' +
      '   - Ticagrelor: 180 mg loading dose, followed by 90 mg BID (Preferred in ACS).\n' +
      '   - Prasugrel: 60 mg loading dose, followed by 10 mg daily (in PCI patients, no prior stroke/TIA).\n' +
      '   - Clopidogrel: 600 mg loading dose, followed by 75 mg daily (if contraindications to Ticagrelor).\n\n' +
      '3. Anticoagulation during acute phase:\n' +
      '   - Enoxaparin: 1 mg/kg subcutaneous every 12 hours (adjust for CrCl < 30 mL/min).\n' +
      '   - Unfractionated Heparin (UFH): 60 units/kg IV bolus (max 4000 units), initial infusion 12 units/kg/h.',
      { x: 45, y: 740, size: 10, font: timesRomanFont, color: rgb(0.15, 0.2, 0.25), lineHeight: 15 }
    );

    p2.drawText('Page 2 of 3 — Clinical Reference Document — Confidential Medical Record', {
      x: 140, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });

    // Page 3: Discharge & Follow-up
    const p3 = pdfDoc.addPage([595.28, 841.89]);
    p3.drawText('3. Post-Acute Rehabilitation & Secondary Prevention Targets', {
      x: 45, y: 780, size: 14, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p3.drawLine({
      start: { x: 45, y: 765 }, end: { x: 550, y: 765 },
      thickness: 1, color: rgb(0.85, 0.9, 0.9)
    });

    p3.drawText(
      'Long-term management targets for secondary coronary disease prevention:\n\n' +
      '• LDL Cholesterol: < 55 mg/dL (< 1.4 mmol/L) and ≥ 50% reduction from baseline using high-intensity Statin.\n' +
      '• Blood Pressure: Target systolic < 130 mmHg and diastolic < 80 mmHg (ACC/AHA Guidelines).\n' +
      '• Glycemic Control: HbA1c < 7.0% (53 mmol/mol) in diabetic cohorts.\n' +
      '• Physical Activity: 150-300 min/week moderate-intensity aerobic exercise.\n' +
      '• Smoking Cessation: Mandatory cessation counseling and pharmacological support.',
      { x: 45, y: 740, size: 10, font: timesRomanFont, color: rgb(0.15, 0.2, 0.25), lineHeight: 15 }
    );

    p3.drawText('Sign-off & Authorized Clinical Supervisor:', {
      x: 45, y: 540, size: 11, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p3.drawText('Dr. Eleanor Vance, MD, FACC — Director of Acute Coronary Care', {
      x: 45, y: 520, size: 10, font: timesRomanFont, color: rgb(0.2, 0.25, 0.3)
    });
    p3.drawLine({
      start: { x: 45, y: 490 }, end: { x: 260, y: 490 },
      thickness: 1, color: rgb(0.4, 0.4, 0.4)
    });
    p3.drawText('Signature / Digital Timestamp Verification', {
      x: 45, y: 475, size: 8, font: helveticaFont, color: rgb(0.5, 0.5, 0.5)
    });

    p3.drawText('Page 3 of 3 — Clinical Reference Document — Confidential Medical Record', {
      x: 140, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });

  } else if (sampleId === 'sample-business-contract') {
    // Contract pages
    const p1 = pdfDoc.addPage([595.28, 841.89]);
    p1.drawText('MASTER SAAS SERVICES AGREEMENT', {
      x: 140, y: 780, size: 16, font: helveticaBold, color: rgb(0.08, 0.12, 0.2)
    });
    p1.drawText('Contract Reference: MSA-2026-DOCUVERSE-0891', {
      x: 180, y: 760, size: 9, font: helveticaFont, color: rgb(0.4, 0.45, 0.5)
    });
    p1.drawLine({
      start: { x: 50, y: 745 }, end: { x: 545, y: 745 },
      thickness: 1.5, color: rgb(0.08, 0.58, 0.53)
    });

    p1.drawText(
      'This Master Services Agreement ("Agreement") is entered into as of March 1, 2026 ("Effective Date"),\n' +
      'by and between DocuVerse Cloud Technologies Inc. ("Provider") and Apex Health Systems LLC ("Customer").\n\n' +
      '1. PROVISION OF SERVICES\n' +
      'Provider shall grant Customer a non-exclusive, worldwide, non-transferable subscription to access and\n' +
      'use the DocuVerse Universal Document Intelligence platform in accordance with the specifications set forth.\n\n' +
      '2. SERVICE LEVEL AGREEMENT (SLA)\n' +
      'Provider guarantees an aggregate monthly uptime of 99.95%, excluding scheduled maintenance windows\n' +
      'announced at least seventy-two (72) hours in advance.\n\n' +
      '3. DATA PRIVACY & COMPLIANCE\n' +
      'Provider complies with HIPAA, GDPR, and SOC2 Type II standards. All document processing at rest\n' +
      'is encrypted using AES-256 and TLS 1.3 in transit.',
      { x: 50, y: 720, size: 10, font: timesRomanFont, color: rgb(0.15, 0.15, 0.2), lineHeight: 15 }
    );

    p1.drawText('Page 1 of 3 — Confidential Master Agreement', {
      x: 200, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });

    const p2 = pdfDoc.addPage([595.28, 841.89]);
    p2.drawText('4. FEES AND PAYMENT TERMS', {
      x: 50, y: 780, size: 12, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p2.drawText(
      'Customer shall pay annual subscription fees of $48,000 within Net thirty (30) days from invoice date.\n' +
      'Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by law.\n\n' +
      '5. INTELLECTUAL PROPERTY & INDEMNIFICATION\n' +
      'Customer retains all rights, title, and interest in and to Customer Data and uploaded documents.\n' +
      'Provider shall defend, indemnify, and hold Customer harmless against any third-party claims alleging that\n' +
      'the software infringes any patent, copyright, or trademark.',
      { x: 50, y: 755, size: 10, font: timesRomanFont, color: rgb(0.15, 0.15, 0.2), lineHeight: 15 }
    );
    p2.drawText('Page 2 of 3 — Confidential Master Agreement', {
      x: 200, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });

    const p3 = pdfDoc.addPage([595.28, 841.89]);
    p3.drawText('6. EXECUTION AND SIGNATURES', {
      x: 50, y: 780, size: 12, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p3.drawText('IN WITNESS WHEREOF, the parties hereto have executed this Agreement by their authorized representatives.', {
      x: 50, y: 755, size: 9.5, font: timesRomanFont, color: rgb(0.2, 0.2, 0.2)
    });

    p3.drawRectangle({ x: 50, y: 620, width: 220, height: 100, color: rgb(0.98, 0.98, 0.99), borderColor: rgb(0.8, 0.85, 0.9), borderWidth: 1 });
    p3.drawText('PROVIDER: DocuVerse Cloud Technologies', { x: 55, y: 705, size: 8.5, font: helveticaBold, color: rgb(0.2, 0.2, 0.2) });
    p3.drawText('By: Marcus Sterling, CEO', { x: 55, y: 685, size: 8.5, font: helveticaFont, color: rgb(0.3, 0.3, 0.3) });
    p3.drawLine({ start: { x: 55, y: 645 }, end: { x: 255, y: 645 }, thickness: 1, color: rgb(0.6, 0.6, 0.6) });
    p3.drawText('Authorized Signature & Date', { x: 55, y: 630, size: 7.5, font: helveticaFont, color: rgb(0.5, 0.5, 0.5) });

    p3.drawRectangle({ x: 300, y: 620, width: 220, height: 100, color: rgb(0.98, 0.98, 0.99), borderColor: rgb(0.8, 0.85, 0.9), borderWidth: 1 });
    p3.drawText('CUSTOMER: Apex Health Systems LLC', { x: 305, y: 705, size: 8.5, font: helveticaBold, color: rgb(0.2, 0.2, 0.2) });
    p3.drawText('By: Sarah Jenkins, VP Operations', { x: 305, y: 685, size: 8.5, font: helveticaFont, color: rgb(0.3, 0.3, 0.3) });
    p3.drawLine({ start: { x: 305, y: 645 }, end: { x: 505, y: 645 }, thickness: 1, color: rgb(0.6, 0.6, 0.6) });
    p3.drawText('Authorized Signature & Date', { x: 305, y: 630, size: 7.5, font: helveticaFont, color: rgb(0.5, 0.5, 0.5) });

    p3.drawText('Page 3 of 3 — Confidential Master Agreement', {
      x: 200, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });
  } else {
    // Financial report
    const p1 = pdfDoc.addPage([595.28, 841.89]);
    p1.drawRectangle({ x: 30, y: 770, width: 535, height: 50, color: rgb(0.08, 0.58, 0.53) });
    p1.drawText('GLOBAL FINANCIAL PERFORMANCE — Q3 AUDIT', {
      x: 45, y: 790, size: 14, font: helveticaBold, color: rgb(1, 1, 1)
    });
    p1.drawText(
      'Consolidated Revenue: $24.8M (+34% YoY) | Net Operating Margin: 28.4%\n' +
      'Enterprise Recurring Revenue (ARR): $102M | Gross Cash Reserves: $64.2M\n\n' +
      '1. Revenue by Segment:\n' +
      '• Cloud Document SaaS: $14.2M (57%)\n' +
      '• AI Intelligence API: $6.8M (27%)\n' +
      '• Enterprise Compliance Solutions: $3.8M (16%)',
      { x: 45, y: 730, size: 10, font: timesRomanFont, color: rgb(0.15, 0.2, 0.25), lineHeight: 16 }
    );
    p1.drawText('Page 1 of 2 — Q3 Financial Disclosure', {
      x: 220, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });

    const p2 = pdfDoc.addPage([595.28, 841.89]);
    p2.drawText('2. Operating Expenses & Forward Guidance', {
      x: 45, y: 780, size: 13, font: helveticaBold, color: rgb(0.1, 0.15, 0.2)
    });
    p2.drawText(
      'R&D Investments accounted for 32% of total operational expenditure, focusing on automated\n' +
      'OCR pipeline optimization, sub-second vector search indexing, and multi-tenant security.\n' +
      'Q4 projected ARR target: $115M with forecasted cash flow positivity across all geographies.',
      { x: 45, y: 750, size: 10, font: timesRomanFont, color: rgb(0.15, 0.2, 0.25), lineHeight: 15 }
    );
    p2.drawText('Page 2 of 2 — Q3 Financial Disclosure', {
      x: 220, y: 40, size: 8, font: helveticaFont, color: rgb(0.6, 0.6, 0.6)
    });
  }

  return await pdfDoc.save();
}
