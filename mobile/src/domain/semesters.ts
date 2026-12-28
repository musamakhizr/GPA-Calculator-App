import { creditHours, gpa, hasGrade, type Course } from './gpa';

/** A term is one number, so terms can be sorted: year * 3, plus 0 for Spring, 1 for Summer and 2 for Fall. */
export type Term = number;
export type Semester = { id: number; term: Term };

export const SEASONS = ['Spring', 'Summer', 'Fall'] as const;

export const makeTerm = (year: number, season: number): Term => year * 3 + season;
export const termYear = (term: Term) => Math.floor(term / 3);
export const termSeason = (term: Term) => term % 3;
export const termName = (term: Term) => `${SEASONS[termSeason(term)]} ${termYear(term)}`;
/** "Spr 26", for narrow places. */
export const termShort = (term: Term) => `${['Spr', 'Sum', 'Fall'][termSeason(term)]} ${String(termYear(term)).slice(2)}`;

/** The term of a day like "2026-12-28": Spring to May, Summer in June and July, then Fall. */
export function termOf(day: string): Term {
  const [year, month] = day.split('-').map(Number) as [number, number];
  return makeTerm(year, month <= 5 ? 0 : month <= 7 ? 1 : 2);
}

/** What a new semester most likely is: the current one, or the one after the last. Summer is skipped, few people study then. */
export function suggestTerm(semesters: Semester[], today: string): Term {
  if (!semesters.length) return termOf(today);
  const next = Math.max(...semesters.map((semester) => semester.term)) + 1;
  return termSeason(next) === 1 ? next + 1 : next;
}

export type SemesterSummary = {
  semester: Semester;
  courses: Course[];
  /** Null until there is a grade that counts. */
  gpa: number | null;
  /** All credit hours, and those that have a grade. */
  hours: number;
  gradedHours: number;
  open: number;
};

export function summarize(semesters: Semester[], courses: Course[]): SemesterSummary[] {
  return [...semesters]
    .sort((a, b) => a.term - b.term)
    .map((semester) => {
      const own = courses.filter((course) => course.semesterId === semester.id);
      const graded = own.filter(hasGrade);
      const gradedHours = creditHours(graded);
      return { semester, courses: own, gpa: gradedHours ? gpa(graded) : null, hours: creditHours(own), gradedHours, open: own.length - graded.length };
    });
}
