export type ClinicalBertResult = {
  conditions: string[];
};

// Stub implementation: naive keyword spotting as placeholder for ClinicalBERT integration
export function analyzeWithClinicalBert(note: string): ClinicalBertResult {
  const candidates = [
    'Cardiac Failure',
    'Cardiomyopathy',
    'Coronary Artery Disease',
    'Dysrhythmias',
    'Haemophilia',
    'Hyperlipidaemia',
    'Hypertension',
    'Diabetes Insipidus',
    'Diabetes Mellitus Type 1',
    'Diabetes Mellitus Type 2',
  ];
  const lower = note.toLowerCase();
  const matched = candidates.filter((c) => lower.includes(c.toLowerCase()));
  return { conditions: matched };
}


