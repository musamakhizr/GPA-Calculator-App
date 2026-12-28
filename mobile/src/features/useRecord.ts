import { useMemo } from 'react';

import { creditHours, gpa, hasGrade } from '../domain/gpa';
import { summarize } from '../domain/semesters';
import { useToday } from '../kit/useToday';
import { useData } from '../store';

/** All semesters with their GPA, the oldest first, and the CGPA over all of them. */
export function useRecord() {
  const { data, change } = useData();
  const today = useToday();
  const summaries = useMemo(() => summarize(data.semesters, data.courses), [data]);
  const graded = useMemo(() => data.courses.filter(hasGrade), [data]);
  return { ...data, summaries, graded, gradedHours: creditHours(graded), cgpa: gpa(graded), today, change };
}
