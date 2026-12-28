import type { Course } from '../gpa';
import { makeTerm, suggestTerm, summarize, termName, termOf, termShort } from '../semesters';

const fall = makeTerm(2025, 2);
const spring = makeTerm(2026, 0);
const course = (semesterId: number, hours: number, grade: Course['grade']): Course => ({ id: hours, semesterId, name: 'Course', hours, grade });

test('names and sorts terms', () => {
  expect(termName(fall)).toBe('Fall 2025');
  expect(termShort(spring)).toBe('Spr 26');
  expect(spring).toBeGreaterThan(fall);
});

test.each([
  ['2026-01-10', 'Spring 2026'],
  ['2026-05-31', 'Spring 2026'],
  ['2026-06-01', 'Summer 2026'],
  ['2026-08-01', 'Fall 2026'],
  ['2026-12-28', 'Fall 2026'],
])('%s is in %s', (day, name) => {
  expect(termName(termOf(day))).toBe(name);
});

test('suggests the next semester and skips the summer', () => {
  expect(termName(suggestTerm([], '2026-12-28'))).toBe('Fall 2026');
  expect(termName(suggestTerm([{ id: 1, term: spring }, { id: 2, term: fall }], '2026-12-28'))).toBe('Fall 2026');
  expect(termName(suggestTerm([{ id: 1, term: fall }], '2026-12-28'))).toBe('Spring 2026');
});

test('sums up each semester, the oldest first', () => {
  const list = summarize([{ id: 1, term: spring }, { id: 2, term: fall }], [course(1, 3, 'A'), course(1, 4, null), course(2, 2, 'B')]);
  expect(list.map((item) => item.semester.id)).toEqual([2, 1]);
  expect(list[1]).toMatchObject({ gpa: 4, hours: 7, gradedHours: 3, open: 1 });
});

test('a semester without grades has no GPA', () => {
  expect(summarize([{ id: 1, term: spring }], [course(1, 3, null)])[0]!.gpa).toBeNull();
  expect(summarize([{ id: 1, term: spring }], [])[0]).toMatchObject({ gpa: null, hours: 0, open: 0 });
});
