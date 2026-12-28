import { BEST_GPA, creditHours, gpa, GRADE_POINTS, GRADES, type Grade, type GradedCourse } from './gpa';

export type Plan =
  /** Nothing is left that could change the result. */
  | { state: 'fixed'; result: number }
  /** Even with an F everywhere the goal is reached. */
  | { state: 'safe'; result: number }
  | { state: 'possible'; needed: number; grade: Grade }
  /** Even with an A everywhere the goal is missed. */
  | { state: 'impossible'; best: number };

/** Sums of decimal numbers are off by a tiny part. It must not turn a B into a B+. */
const TINY = 1e-9;

/** Which average the open hours need, so that all hours together reach the goal. */
export function planGoal(graded: GradedCourse[], openHours: number, goal: number): Plan {
  const gradedHours = creditHours(graded);
  const result = gpa(graded);
  if (openHours <= 0) return { state: 'fixed', result };
  const allHours = gradedHours + openHours;
  const points = result * gradedHours;
  const needed = (goal * allHours - points) / openHours;
  if (needed <= TINY) return { state: 'safe', result: points / allHours };
  if (needed > BEST_GPA + TINY) return { state: 'impossible', best: (points + BEST_GPA * openHours) / allHours };
  return { state: 'possible', needed, grade: lowestGrade(needed) };
}

/** The lowest grade that is worth at least this many points. */
function lowestGrade(points: number): Grade {
  return [...GRADES].reverse().find((grade) => GRADE_POINTS[grade] >= points - TINY) ?? 'A';
}
