import type { GradedCourse } from '../gpa';
import { planGoal } from '../plan';

const soFar: GradedCourse[] = [{ hours: 15, grade: 'B' }];

test('says which average the open courses need', () => {
  expect(planGoal(soFar, 15, 3.5)).toEqual({ state: 'possible', needed: 4, grade: 'A' });
  expect(planGoal(soFar, 15, 3.2)).toMatchObject({ state: 'possible', needed: expect.closeTo(3.4, 9), grade: 'A-' });
  expect(planGoal(soFar, 15, 3)).toMatchObject({ grade: 'B' });
});

test('without earlier grades the goal is the average that is needed', () => {
  expect(planGoal([], 12, 3.33)).toMatchObject({ needed: expect.closeTo(3.33, 9), grade: 'B+' });
});

test('is honest when the goal cannot be reached', () => {
  expect(planGoal(soFar, 5, 3.5)).toEqual({ state: 'impossible', best: 3.25 });
});

test('knows when the goal is safe, and when nothing is open', () => {
  expect(planGoal([{ hours: 30, grade: 'A' }], 3, 2)).toMatchObject({ state: 'safe' });
  expect(planGoal(soFar, 0, 3.5)).toEqual({ state: 'fixed', result: 3 });
  expect(planGoal([], 0, 3.5)).toEqual({ state: 'fixed', result: 0 });
});
