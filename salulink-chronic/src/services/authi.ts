export type Icd10Code = { code: string; description: string };
export type TreatmentItem = { description: string; code: string; covered: string };
export type MedicineItem = {
  cdaCorePrioritySaver: string;
  cdaExecutiveComprehensive: string;
  medicineClass: string;
  activeIngredient: string;
  medicineNameAndStrength: string;
  excludedPlans: string;
};

export type ConditionData = {
  icd10: Icd10Code[];
  treatment: {
    diagnostic: TreatmentItem[];
    ongoing: TreatmentItem[];
    specialistsPerYear?: number;
  };
  medicines: MedicineItem[];
};

export type AuthiData = {
  version: string;
  generatedAt: string;
  systems: {
    cardiovascular: { conditions: Record<string, ConditionData> };
    endocrineMetabolic: { conditions: Record<string, ConditionData> };
  };
};

export async function loadAuthi(): Promise<AuthiData> {
  const res = await fetch('/data/authi-1.0.json');
  if (!res.ok) throw new Error('Failed to load Authi 1.0 dataset');
  return res.json();
}


