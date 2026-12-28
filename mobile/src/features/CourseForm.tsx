import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { gpa, GRADE_POINTS, GRADES, hasGrade, type Course, type Grade } from '../domain/gpa';
import { parseAmount } from '../domain/number';
import { Button } from '../kit/components/Button';
import { Notice } from '../kit/components/Card';
import { Field } from '../kit/components/Field';
import { Press } from '../kit/components/Press';
import { Sheet } from '../kit/components/Sheet';
import { Text } from '../kit/components/Text';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';

type Draft = Omit<Course, 'id'>;

type Props = {
  open: boolean;
  semesterId: number;
  /** The course to change. Without it the form is for a new one. */
  course?: Course;
  /** The other courses of the semester, to show what this one changes. */
  others: Course[];
  onClose: () => void;
  onSave: (course: Draft) => void;
  onRemove: (course: Course) => void;
};

export function CourseForm({ open, ...rest }: Props) {
  // The form is made new each time it opens, so nothing is left from last time.
  const [opened, setOpened] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setOpened(opened + 1);
  }
  return <Form key={opened} open={open} {...rest} />;
}

function Form({ open, semesterId, course: shown, others, onClose, onSave, onRemove }: Props) {
  // Stays the same while the sheet slides away.
  const [course] = useState(shown);
  const [name, setName] = useState(course?.name ?? '');
  const [hoursText, setHoursText] = useState(course ? String(course.hours) : '3');
  const [grade, setGrade] = useState<Grade | null>(course?.grade ?? null);
  const [tried, setTried] = useState(false);

  const draft: Draft = { semesterId, name: name.trim(), hours: parseAmount(hoursText), grade };
  const nameProblem = draft.name ? null : 'Please write a name.';
  // 0 is fine: some courses have a grade but no credit hours.
  const hoursProblem = /^\s*\d/.test(hoursText) ? null : 'Please write the credit hours, for example 3.';
  const graded = [...others, { ...draft, id: 0 }].filter(hasGrade);

  return (
    <Sheet
      open={open}
      title={course ? 'Change the course' : 'New course'}
      onClose={onClose}
      footer={<Button label="Save the course" onPress={() => (nameProblem || hoursProblem ? setTried(true) : onSave(draft))} />}
    >
      <Field label="Course" placeholder="Statistics" autoCapitalize="words" value={name} onChangeText={setName} error={tried ? nameProblem : null} />
      <Field label="Credit hours" keyboardType="decimal-pad" value={hoursText} onChangeText={setHoursText} error={tried ? hoursProblem : null} />
      <View style={{ gap: 6 }}>
        <Text variant="small" mute>Grade</Text>
        <View accessibilityRole="radiogroup" accessibilityLabel="Grade" style={styles.grid}>
          {GRADES.map((item) => (
            <GradeButton key={item} label={`Grade ${item}`} title={item} detail={GRADE_POINTS[item].toFixed(2)} chosen={item === grade} onPress={() => setGrade(item)} />
          ))}
          <GradeButton label="No grade yet" title="Open" chosen={grade === null} onPress={() => setGrade(null)} />
        </View>
      </View>
      {grade ? <Notice tone="info">{`The semester is at ${gpa(graded).toFixed(2)} with this course.`}</Notice> : null}
      {course ? <Button kind="danger" label="Remove the course" onPress={() => onRemove(course)} /> : null}
    </Sheet>
  );
}

function GradeButton({ label, title, detail, chosen, onPress }: { label: string; title: string; detail?: string; chosen: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Press
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={chosen}
      onPress={onPress}
      style={[styles.grade, { backgroundColor: chosen ? colors.accent : colors.soft }]}
    >
      <Text variant="strong" color={chosen ? colors.onAccent : colors.ink}>{title}</Text>
      {detail ? <Text variant="tiny" color={chosen ? colors.onAccent : colors.mute}>{detail}</Text> : null}
    </Press>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  grade: { flexGrow: 1, flexBasis: '17%', minHeight: 54, borderRadius: radius.m, alignItems: 'center', justifyContent: 'center' },
});
