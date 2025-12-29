
export interface Marks {
  mathematics: number;
  science: number;
  english: number;
  history: number;
  art: number;
}

export interface AssessmentRecord {
  month: string;
  marks: Marks;
}

export type LearningStyle = 'Visual' | 'Auditory' | 'Kinesthetic' | 'Read/Write';

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  academicYear: string;
  marks: Marks;
  history: AssessmentRecord[];
  total: number;
  average: number;
  grade: string;
  performanceTag: 'Outstanding' | 'Good' | 'Average' | 'Struggling';
}

export interface StructuredStudyPlan {
  weaknessAnalysis: string;
  recoveryObjectives: string[];
  dailySchedule: {
    day: string;
    topics: string[];
    duration: number;
  }[];
  activeRecallTechniques: string[];
  monthlyMilestones: string[];
}

export type SubjectKey = keyof Marks;

export const SUBJECTS: SubjectKey[] = ['mathematics', 'science', 'english', 'history', 'art'];

export type SortField = 'name' | 'rollNumber' | 'average';
export type SortOrder = 'asc' | 'desc';

/**
 * Utility to calculate standard academic metrics
 */
export const calculateMetrics = (marks: Marks) => {
  const values = Object.values(marks) as number[];
  const total = values.reduce((a, b) => a + b, 0);
  const average = total / SUBJECTS.length;
  
  let grade = 'F';
  let performanceTag: Student['performanceTag'] = 'Struggling';
  
  if (average >= 90) { grade = 'A+'; performanceTag = 'Outstanding'; }
  else if (average >= 80) { grade = 'A'; performanceTag = 'Outstanding'; }
  else if (average >= 70) { grade = 'B'; performanceTag = 'Good'; }
  else if (average >= 60) { grade = 'C'; performanceTag = 'Good'; }
  else if (average >= 50) { grade = 'D'; performanceTag = 'Average'; }
  else if (average >= 40) { grade = 'E'; performanceTag = 'Average'; }
  
  return { total, average, grade, performanceTag };
};
