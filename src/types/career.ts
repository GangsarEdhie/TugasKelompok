export type MainTabId = 'jobs' | 'games' | 'practice' | 'daily' | 'my-career';

export type JobFieldId =
  | 'healthcare'
  | 'emergency'
  | 'retail-finance'
  | 'office-legal'
  | 'food-hospitality'
  | 'transit-security'
  | 'industry-qc'
  | 'tech-ops';

export interface ShiftOption {
  id: string;
  label: string;
  isCorrect: boolean;
  feedback: string;
}

export interface ShiftScenario {
  id: string;
  shiftNumber: number;
  title: string;
  focusSkill: string;
  estimatedMinutes: number;
  guidedLevel: 'full' | 'partial' | 'none';
  timedSeconds?: number;
  caseBrief: string;
  trapWarning: string;
  options: ShiftOption[];
  computedOutputLabel: string;
  computedOutputValue: string;
}

export interface JobRole {
  id: string;
  title: string;
  fieldId: JobFieldId;
  featuredRank?: number;
  storefrontRibbon?: 'POPULER' | 'EKSPANSI' | 'TRIAL';
  priceLabel: string;
  accentHex: string;
  secondaryHex: string;
  mentorName: string;
  mentorRole: string;
  summary: string;
  dailyShiftSummary: string;
  whatYouDo: string[];
  whatYouDontDo: string;
  salaryRange: string;
  demandOutlook: string;
  shifts: ShiftScenario[];
}

export interface JobField {
  id: JobFieldId;
  name: string;
  description: string;
  badgeColor: string;
}

export interface PracticeToolItem {
  id: string;
  roleGroup: string;
  fieldId: JobFieldId;
  title: string;
  badgeType: 'Drill' | 'Calculator' | 'List and quiz';
  category: 'Drill Cepat' | 'Kalkulator' | 'Referensi Aturan';
  gameKind: 'exam-drill' | 'money-math' | 'spot-it' | 'code-memory';
  description: string;
  samplePrompt: string;
  sampleChoices: string[];
  correctIndex: number;
  explanation: string;
  calcMode?: 'days-supply' | 'iv-drip' | 'intake-output' | 'fifteen-rule' | 'none';
}

export interface CertificateItem {
  id: string;
  roleTitle: string;
  shiftTitle: string;
  score: number;
  issuedAt: string;
}

export interface CareerRecord {
  completedShiftIds: string[];
  totalPoints: number;
  heartsRemaining: number;
  dailyCompletedDate: string | null;
  dailyScore: number | null;
  endlessBest: number;
  idleCash: number;
  idleLevel: number;
  idleAutoRate: number;
  certificates: CertificateItem[];
}
