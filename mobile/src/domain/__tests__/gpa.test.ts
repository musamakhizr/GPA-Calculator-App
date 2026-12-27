import { creditHours, encouragement, gpa, GRADES, type Grade } from '../gpa';

const semester: { hours: number; grade: Grade }[] = [
  { hours: 4, grade: 'A' },
  { hours: 3, grade: 'B+' },
  { hours: 3, grade: 'A-' },
  { hours: 2, grade: 'A' },
  { hours: 3, grade: 'B' },
];

test('counts credit hours', () => {
  expect(creditHours(semester)).toBe(15);
  expect(gpa(semester)).toBeCloseTo((16 + 3 * 3.33 + 3 * 3.67 + 8 + 9) / 15, 10);
  expect(gpa(semester).toFixed(2)).toBe('3.60');
});

test('a longer subject matters more than a shorter one', () => {
  const strongLong = gpa([{ hours: 4, grade: 'A' }, { hours: 2, grade: 'C' }]);
  const strongShort = gpa([{ hours: 4, grade: 'C' }, { hours: 2, grade: 'A' }]);
  expect(strongLong).toBeGreaterThan(strongShort);
});

test('no subjects or no hours gives zero, not an error', () => {
  expect(gpa([])).toBe(0);
  expect(gpa([{ hours: 0, grade: 'A' }])).toBe(0);
});

test('an F counts in the hours', () => {
  expect(gpa([{ hours: 3, grade: 'A' }, { hours: 3, grade: 'F' }])).toBe(2);
});

test('the scale runs from A to F and every step is lower', () => {
  const points = GRADES.map((grade) => gpa([{ hours: 1, grade }]));
  expect(points).toEqual([4, 3.67, 3.33, 3, 2.67, 2.33, 2, 1, 0]);
});

test.each([
  [3.5, 'Great semester!'],
  [3.49, 'Good. Keep going.'],
  [3, 'Good. Keep going.'],
  [2.99, 'You can lift this.'],
])('at %d it says %s', (value, text) => {
  expect(encouragement(value)).toBe(text);
});
