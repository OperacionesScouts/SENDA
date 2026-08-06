export type QuestionType = 'choice_3' | 'choice_2' | 'short_text' | 'date' | 'photo';

export interface ScoreOption {
  id: string;
  label: string;
  points: number;
}

export interface Question {
  id: string;
  sectionId: string;
  text: string;
  type: QuestionType;
  options?: ScoreOption[]; // for choice_3 and choice_2
  maxPoints: number;
  required?: boolean;
  helpText?: string;
}

export interface FormSection {
  id: string;
  title: string;
  description?: string;
}

export interface ScoutForm {
  id: string;
  title: string;
  description: string;
  sections: FormSection[];
  questions: Question[];
  createdAt: string;
}

export interface GroupMetadata {
  groupName: string;
  district: string;
  region: string;
  groupChief: string;
  date: string;
  evaluatorName?: string;
}

export interface QuestionAnswer {
  questionId: string;
  selectedOptionId?: string;
  textValue?: string;
  dateValue?: string;
  photoUrl?: string; // base64 or object url
  pointsEarned: number;
}

export interface EvaluationReport {
  id: string;
  formId: string;
  formTitle: string;
  groupData: GroupMetadata;
  answers: Record<string, QuestionAnswer>;
  comments: string;
  totalPoints: number;
  maxPoints: number;
  percentage: number;
  completedAt: string;
  emailSent?: boolean;
}

export interface CertificateFieldPosition {
  x: number; // percentage (0 to 100)
  y: number; // percentage (0 to 100)
  fontSize: number; // in px
  color: string; // hex color e.g. #4B2E83
  fontWeight: 'normal' | 'bold' | 'extrabold';
  textAlign: 'left' | 'center' | 'right';
  visible: boolean;
  prefix?: string;
}

export interface CertificateTemplateConfig {
  backgroundImageUrl?: string;
  fields: {
    groupName: CertificateFieldPosition;
    date: CertificateFieldPosition;
    score: CertificateFieldPosition;
  };
}

export type AppView = 'fill' | 'builder' | 'results' | 'reports' | 'certificate' | 'certificate_designer';
