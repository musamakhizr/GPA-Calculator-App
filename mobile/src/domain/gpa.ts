/** The scale of the calculator. Universities differ: change the points here and nothing else. */
export const GRADE_POINTS = {
  A: 4,
  'A-': 3.67,
  'B+': 3.33,
  B: 3,
  'B-': 2.67,
  'C+': 2.33,
  C: 2,
  D: 1,
  F: 0,
} as const;

export type Grade = keyof typeof GRADE_POINTS;

export const GRADES = Object.keys(GRADE_POINTS) as Grade[];
export const BEST_GPA = GRADE_POINTS.A;

/** Without a grade the course is still running. It does not count yet. */
export type Course = { id: number; semesterId: number; name: string; hours: number; grade: Grade | null };

export type GradedCourse = { hours: number; grade: Grade };

export function creditHours(courses: { hours: number }[]): number {
  return courses.reduce((sum, course) => sum + course.hours, 0);
}

/** Every credit hour counts once, so a 4-hour course matters more than a 2-hour one. */
export function gpa(courses: GradedCourse[]): number {
  const hours = creditHours(courses);
  if (hours === 0) return 0;
  return courses.reduce((sum, course) => sum + course.hours * GRADE_POINTS[course.grade], 0) / hours;
}

export function hasGrade<Item extends { grade: Grade | null }>(course: Item): course is Item & { grade: Grade } {
  return course.grade !== null;
}

export function encouragement(value: number): string {
  if (value >= 3.5) return 'Great semester!';
  if (value >= 3) return 'Good. Keep going.';
  return 'You can lift this.';
}
