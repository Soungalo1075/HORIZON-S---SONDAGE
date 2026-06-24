export interface Project {
  id: string;
  name: string;
  slogan: string;
  description: string;
  fullDescription: string;
  icon: string; // 'shopping-cart' | 'briefcase' | 'book-open' | 'trending-up'
  color: string; // 'sougou' | 'nexjob' | 'sujetbox' | 'sonkolive'
  features: string[];
  createdAt?: any;
}

export interface SurveyResponse {
  id: string;
  projectId: string;
  projectName: string;
  answers: {
    q1_concerns: boolean; // problem concerns you?
    q2_useIt: boolean;    // would use it?
    q3_recommend: boolean; // would recommend?
    q4_features: string;  // free-form suggestions
  };
  name?: string;
  email?: string;
  createdAt: any; // Firestore Timestamp or ISO string
  ip: string; // anonymized IP, e.g. "197.34.XX.XX"
  userAgent?: string;
}

export interface DashboardStats {
  totalResponses: number;
  responsesToday: number;
  projectsCount: number;
  contactsCount: number;
  projectStats: {
    [projectId: string]: {
      name: string;
      icon: string;
      color: string;
      totalVotes: number;
      concernsYes: number;
      useItYes: number;
      recommendYes: number;
      interestRate: number; // average of positive responses
    };
  };
}
