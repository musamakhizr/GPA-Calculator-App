import { useLocalSearchParams, useRouter } from 'expo-router';
import BookOpen from 'lucide-react-native/icons/book-open';
import Pencil from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import * as repository from '../data/recordRepository';
import { encouragement, type Course } from '../domain/gpa';
import { termName } from '../domain/semesters';
import { IconButton } from '../kit/components/Button';
import { Card } from '../kit/components/Card';
import { useConfirm, useToast } from '../kit/components/Feedback';
import { Appear, ListRow } from '../kit/components/List';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus, Trash } from '../kit/icons';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { CourseForm } from './CourseForm';
import { SemesterForm } from './SemesterForm';
import { useRecord } from './useRecord';

export function SemesterScreen() {
  const router = useRouter();
  const toast = useToast();
  const confirm = useConfirm();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { summaries, semesters, today, change } = useRecord();
  const [sheet, setSheet] = useState<Course | 'new' | 'semester' | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const summary = summaries.find(({ semester }) => String(semester.id) === id);
  if (!summary) {
    return (
      <Screen title="Semester" onBack={back}>
        <EmptyState icon={BookOpen} title="This semester is gone" text="It was deleted, or the link is old." action={{ label: 'All semesters', onPress: back }} />
      </Screen>
    );
  }
  const { semester, courses, gpa, hours, gradedHours, open } = summary;
  const name = termName(semester.term);
  const editing = sheet !== null && typeof sheet === 'object' ? sheet : undefined;

  async function removeSemester() {
    const text = courses.length ? 'Its courses are deleted too. This cannot be undone.' : 'It has no courses.';
    if (!(await confirm({ title: `Delete ${name}?`, text, confirm: 'Delete', danger: true }))) return;
    back();
    if (await change((db) => repository.removeSemester(db, semester.id))) toast({ text: `${name} is deleted.` });
  }

  async function removeCourse(course: Course) {
    setSheet(null);
    if (!(await change((db) => repository.removeCourse(db, course.id)))) return;
    toast({ text: `${courseName(course)} is removed.`, action: { label: 'Undo', onPress: () => void change((db) => repository.addCourse(db, course)) } });
  }

  return (
    <>
      <Screen
        title={name}
        subtitle={!courses.length ? undefined : hours === gradedHours ? `${hours} credit hours` : `${hours} credit hours, ${gradedHours} of them with a grade`}
        onBack={back}
        actions={
          <>
            <IconButton icon={Pencil} label="Change the semester" on="hero" onPress={() => setSheet('semester')} />
            <IconButton icon={Trash} label="Delete this semester" on="hero" onPress={removeSemester} />
          </>
        }
        hero={
          courses.length ? (
            <View style={styles.hero}>
              <Text testID="gpa" variant="huge" color={colors.onHero} style={{ fontSize: 52, lineHeight: 58 }}>{gpa?.toFixed(2) ?? '–'}</Text>
              <View style={{ flex: 1, paddingBottom: 6 }}>
                <Text variant="strong" color={colors.onHero}>{gpa === null ? 'No GPA yet' : open ? 'So far' : encouragement(gpa)}</Text>
                <Text variant="small" color={colors.onHeroMute}>{gpa === null ? 'Add a grade when you get one' : 'GPA of this semester'}</Text>
              </View>
            </View>
          ) : null
        }
        fab={courses.length ? { label: 'New course', icon: Plus, onPress: () => setSheet('new') } : undefined}
      >
        {courses.length ? (
          courses.map((course) => (
            <Appear key={course.id}>
              <Card testID="course" accessibilityLabel={`Change ${courseName(course)}`} onPress={() => setSheet(course)} style={{ paddingVertical: space.m }}>
                <ListRow title={courseName(course)} detail={`${course.hours} credit ${course.hours === 1 ? 'hour' : 'hours'}`} trailing={<GradeTile grade={course.grade} />} />
              </Card>
            </Appear>
          ))
        ) : (
          <EmptyState icon={BookOpen} title="No courses yet" text="Add the courses of this semester. A grade can follow later." action={{ label: 'New course', onPress: () => setSheet('new') }} />
        )}
      </Screen>

      <CourseForm
        open={sheet === 'new' || editing !== undefined}
        course={editing}
        semesterId={semester.id}
        others={courses.filter((course) => course.id !== editing?.id)}
        onClose={() => setSheet(null)}
        onRemove={removeCourse}
        onSave={async (draft) => {
          setSheet(null);
          const saved = await change((db) => (editing ? repository.saveCourse(db, { ...draft, id: editing.id }) : repository.addCourse(db, draft)));
          if (saved) toast({ text: `${draft.name} is saved.` });
        }}
      />
      <SemesterForm
        open={sheet === 'semester'}
        semesters={semesters}
        semester={semester}
        today={today}
        onClose={() => setSheet(null)}
        onSave={async (term) => {
          setSheet(null);
          if (await change((db) => repository.moveSemester(db, semester.id, term))) toast({ text: 'The semester is changed.' });
        }}
      />
    </>
  );
}

/** Version 1 allowed courses without a name. */
const courseName = (course: Course) => course.name || 'Course without a name';

function GradeTile({ grade }: { grade: Course['grade'] }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.grade, { backgroundColor: grade ? colors.linkSoft : colors.soft }]}>
      <Text variant={grade ? 'heading' : 'small'} color={grade ? colors.link : colors.mute}>{grade ?? 'Open'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'flex-end', gap: space.m, marginTop: space.s },
  grade: { minWidth: 56, height: 44, borderRadius: radius.m, paddingHorizontal: space.s, alignItems: 'center', justifyContent: 'center' },
});
