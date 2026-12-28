import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { useState } from 'react';
import { View } from 'react-native';

import { saveGoal } from '../data/recordRepository';
import { creditHours, GRADE_POINTS, GRADES, hasGrade, type Course, type Grade } from '../domain/gpa';
import { planGoal, type Plan } from '../domain/plan';
import { termName } from '../domain/semesters';
import { Button } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { NumberStepper, Select } from '../kit/components/Choices';
import { Screen } from '../kit/components/Screen';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { useRecord } from './useRecord';

/** The goal moves in steps of 0.05. */
const STEPS = 20;
const OPTIONS = GRADES.map((grade) => ({ value: grade, label: grade, detail: `${GRADE_POINTS[grade].toFixed(2)} points` }));

export function PlannerScreen() {
  const { colors } = useTheme();
  const { courses, semesters, graded, goal: savedGoal, change } = useRecord();
  // Fast taps must not wait for the database.
  const [goal, setGoal] = useState(savedGoal);
  /** Grades to try, by the id of the course. They are not saved. */
  const [tried, setTried] = useState<Record<number, Grade>>({});
  const [nextHours, setNextHours] = useState(15);

  const open = courses.filter((course) => !hasGrade(course) && course.hours > 0);
  const guessed = open.flatMap((course) => (tried[course.id] ? [{ hours: course.hours, grade: tried[course.id]! }] : []));
  const left = open.length ? creditHours(open) - creditHours(guessed) : nextHours;
  const answer = explain(planGoal([...graded, ...guessed], left, goal), goal);

  const severalTerms = new Set(open.map((course) => course.semesterId)).size > 1;

  /** The term is named only when it is needed to tell two courses apart. */
  function describe(course: Course): string {
    const term = semesters.find((semester) => semester.id === course.semesterId)!.term;
    return `${course.name || 'Course without a name'}, ${course.hours} credit hours${severalTerms ? `, ${termName(term)}` : ''}`;
  }

  return (
    <Screen
      title="Planner"
      hero={
        <View style={{ gap: space.xs, marginTop: space.s }} accessibilityLiveRegion="polite">
          <Text testID="needed" variant="huge" color={colors.onHero}>{answer.big}</Text>
          <Text testID="advice" color={colors.onHero}>{answer.text}</Text>
        </View>
      }
    >
      <Card title="Your goal">
        <NumberStepper
          label="CGPA at the end"
          value={Math.round(goal * STEPS)}
          min={2 * STEPS}
          max={4 * STEPS}
          format={(value) => (value / STEPS).toFixed(2)}
          onChange={(value) => {
            setGoal(value / STEPS);
            void change((db) => saveGoal(db, value / STEPS));
          }}
        />
      </Card>
      {open.length ? (
        <Card
          title="Try some grades"
          action={guessed.length ? <Button small kind="link" icon={RotateCcw} label="Clear" accessibilityLabel="Clear the grades you tried" onPress={() => setTried({})} /> : null}
        >
          <Text variant="small" mute>Your open courses. What you choose here is only a test and is not saved.</Text>
          {open.map((course) => (
            <Select
              key={course.id}
              label={describe(course)}
              placeholder="No grade yet"
              options={OPTIONS}
              value={tried[course.id] ?? null}
              onChange={(grade) => setTried({ ...tried, [course.id]: grade })}
            />
          ))}
        </Card>
      ) : (
        <Card title="Next semester">
          <NumberStepper label="Credit hours" value={nextHours} min={1} max={30} onChange={setNextHours} />
          <Text variant="small" mute>All your courses have a grade, so the plan is for the hours to come. Courses you add without a grade appear here.</Text>
        </Card>
      )}
    </Screen>
  );
}

function explain(plan: Plan, goal: number): { big: string; text: string } {
  const wanted = goal.toFixed(2);
  switch (plan.state) {
    case 'possible':
      return { big: `You need ${plan.needed.toFixed(2)}`, text: `That is the average for what is open. ${withArticle(plan.grade)} each time is enough for ${wanted}.` };
    case 'impossible':
      return { big: `${plan.best.toFixed(2)} at best`, text: `Even with an A everywhere you do not reach ${wanted} this time. More semesters can still lift it.` };
    case 'safe':
      return { big: 'Goal is safe', text: `You stay above ${wanted}, whatever the open grades are.` };
    case 'fixed':
      return { big: plan.result.toFixed(2), text: plan.result >= goal - 0.005 ? `With these grades you reach your goal of ${wanted}.` : `With these grades you miss your goal of ${wanted} by ${(goal - plan.result).toFixed(2)}.` };
  }
}

const withArticle = (grade: Grade) => (/^[AF]/.test(grade) ? `An ${grade}` : `A ${grade}`);
