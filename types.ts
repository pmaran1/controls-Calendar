
export enum Frequency {
  MONTHLY = 'Monthly',
  QUARTERLY = 'Quarterly',
  HALF_YEARLY = 'Half-Yearly',
  YEARLY = 'Yearly'
}

export enum EvidenceType {
  IMAGE = 'IMAGE',
  TEXT = 'TEXT',
  PDF = 'PDF'
}

export enum SubmissionStatus {
  PENDING = 'PENDING',
  AWAITING_APPROVAL = 'AWAITING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface ComplianceItem {
  id: string;
  title: string;
  description: string;
  frequency: Frequency;
  location: string;
  steps: string[];
  evidenceType: EvidenceType;
  baselineRequirement: string;
}

export interface Submission {
  id: string;
  itemId: string;
  submittedAt: string;
  evidenceData: string; // Base64 for images, raw text for TEXT
  status: SubmissionStatus;
  aiFeedback?: string;
}

export interface Stats {
  totalAssigned: number;
  completed: number;
  pending: number;
  dueThisMonth: number;
}
