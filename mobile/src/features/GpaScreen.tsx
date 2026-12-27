import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/subjectRepository';
import { useWriteQueue } from '../data/useWriteQueue';
import { BEST_GPA, creditHours, encouragement, gpa, type Subject } from '../domain/gpa';
import { colors } from '../theme';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { ConfirmButton } from '../ui/ConfirmButton';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Ring } from '../ui/Ring';
import { Screen } from '../ui/Screen';
import { Text } from '../ui/Text';
import { GradePicker } from './GradePicker';

export function GpaScreen() {
  const db = useSQLiteContext();
  const { enqueue, problem } = useWriteQueue();
  const [subjects, setSubjects] = useState<Subject[] | null>(null);

  useEffect(() => {
    enqueue(async () => setSubjects(await repository.listSubjects(db)));
  }, [db, enqueue]);

  if (!subjects) return <Screen problem={problem}>{null}</Screen>;

  // The screen changes at once and the database follows, so typing never waits.
  function changeSubject(subject: Subject) {
    setSubjects(subjects!.map((old) => (old.id === subject.id ? subject : old)));
    enqueue(() => repository.saveSubject(db, subject));
  }

  function removeSubject(id: number) {
    setSubjects(subjects!.filter((subject) => subject.id !== id));
    enqueue(() => repository.removeSubject(db, id));
  }

  function addSubject() {
    enqueue(async () => {
      const subject = await repository.addSubject(db);
      setSubjects((current) => [...(current ?? []), subject]);
    });
  }

  function removeAll() {
    setSubjects([]);
    enqueue(() => repository.removeAllSubjects(db));
  }

  const hours = creditHours(subjects);
  const value = gpa(subjects);

  return (
    <Screen problem={problem}>
      <Text variant="title" accessibilityRole="header">GPA calculator</Text>

      <Card style={[styles.row, { gap: 16 }]}>
        <Ring
          size={150}
          thickness={18}
          progress={value / BEST_GPA}
          color={colors.pop}
          trackColor="#d5e8f4"
          label={`GPA ${value.toFixed(2)} out of 4`}
        >
          <Text testID="gpa" variant="huge" style={{ fontSize: 38, lineHeight: 44 }}>{value.toFixed(2)}</Text>
          <Text variant="small">out of 4</Text>
        </Ring>
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="heading">{hours > 0 ? encouragement(value) : 'Add a subject.'}</Text>
          <Text testID="hours" variant="small">{hours} credit hours</Text>
        </View>
      </Card>

      <Card style={{ gap: 8 }}>
        <View style={styles.row}>
          <Text variant="small" style={{ flex: 1 }}>Subject</Text>
          <Text variant="small" style={styles.hours}>Hours</Text>
          <Text variant="small" style={{ width: 68 }}>Grade</Text>
          <View style={styles.remove} />
        </View>
        {subjects.map((subject, index) => (
          <View key={subject.id} style={styles.row}>
            <Field
              label={`Subject ${index + 1}`}
              placeholder="Subject"
              style={{ flex: 1, paddingHorizontal: 9 }}
              value={subject.name}
              onChangeText={(name) => changeSubject({ ...subject, name })}
            />
            <NumberField
              label={`Subject ${index + 1} credit hours`}
              style={styles.hours}
              value={subject.hours}
              onChange={(next) => changeSubject({ ...subject, hours: next })}
            />
            <GradePicker
              label={`Grade for ${subject.name || `subject ${index + 1}`}`}
              value={subject.grade}
              onChange={(grade) => changeSubject({ ...subject, grade })}
            />
            <Button
              label="×"
              kind="link"
              small
              style={styles.remove}
              accessibilityLabel={`Remove subject ${index + 1}`}
              onPress={() => removeSubject(subject.id)}
            />
          </View>
        ))}
        <Button label="+ Add subject" onPress={addSubject} />
      </Card>

      {subjects.length > 0 ? (
        <ConfirmButton label="Start a new semester" confirmLabel="Tap again to delete all subjects" onConfirm={removeAll} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hours: { width: 50, textAlign: 'center', paddingHorizontal: 2 },
  remove: { width: 24 },
});
