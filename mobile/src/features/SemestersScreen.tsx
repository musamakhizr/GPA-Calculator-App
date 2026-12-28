import { useRouter } from 'expo-router';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { addSemester } from '../data/recordRepository';
import { BEST_GPA } from '../domain/gpa';
import { termName, termShort, type SemesterSummary } from '../domain/semesters';
import { Card } from '../kit/components/Card';
import { BarChart } from '../kit/components/Charts';
import { Badge, ListRow } from '../kit/components/List';
import { Ring } from '../kit/components/Progress';
import { Screen } from '../kit/components/Screen';
import { EmptyState } from '../kit/components/States';
import { Text } from '../kit/components/Text';
import { Plus } from '../kit/icons';
import { readable, SYMBOL_CONTRAST } from '../kit/theme/colors';
import { useTheme } from '../kit/theme/ThemeProvider';
import { space } from '../kit/theme/tokens';
import { SemesterForm } from './SemesterForm';
import { useRecord } from './useRecord';

/** More columns than this are too narrow to read. */
const IN_CHART = 6;

export function SemestersScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { semesters, summaries, cgpa, gradedHours, goal, today, change } = useRecord();
  const [adding, setAdding] = useState(false);
  /** A running semester with one early grade would say too much. */
  const finished = summaries.filter((item) => item.gpa !== null && !item.open);

  return (
    <>
      <Screen
        title="GPA calculator"
        hero={
          semesters.length ? (
            <View style={styles.hero}>
              <Ring part={cgpa / BEST_GPA} label={`CGPA ${cgpa.toFixed(2)} out of 4`} size={148} color={readable(colors.accent, [colors.hero], SYMBOL_CONTRAST)} back={colors.heroSoft}>
                <Text testID="cgpa" variant="huge" color={colors.onHero}>{cgpa.toFixed(2)}</Text>
                <Text variant="tiny" color={colors.onHeroMute}>CGPA of 4</Text>
              </Ring>
              <View style={{ flex: 1, gap: space.xs }}>
                <Text variant="heading" color={colors.onHero}>{compare(cgpa, goal, gradedHours)}</Text>
                <Text testID="hours" variant="small" color={colors.onHeroMute}>{`${gradedHours} credit hours with a grade`}</Text>
              </View>
            </View>
          ) : null
        }
        fab={semesters.length ? { label: 'New semester', icon: Plus, onPress: () => setAdding(true) } : undefined}
      >
        {semesters.length ? null : (
          <EmptyState icon={GraduationCap} title="Your first semester" text="Add a semester, then its courses with credit hours and grades." action={{ label: 'New semester', onPress: () => setAdding(true) }} />
        )}
        {finished.length > 1 ? (
          <Card title="GPA by semester">
            <BarChart
              label="GPA by semester"
              height={110}
              bars={finished.slice(-IN_CHART).map(({ semester, gpa }, index, all) => ({ label: termShort(semester.term), value: gpa!, strong: index === all.length - 1 }))}
              format={(value) => value.toFixed(2)}
            />
          </Card>
        ) : null}
        {[...summaries].reverse().map((item) => (
          <Card key={item.semester.id} testID="semester" accessibilityLabel={`Open ${termName(item.semester.term)}`} onPress={() => router.push(`/semester/${item.semester.id}`)}>
            <ListRow title={termName(item.semester.term)} detail={describe(item)} value={item.gpa?.toFixed(2) ?? undefined} below={item.open ? <Badge label={openText(item.open)} tone="info" /> : null} arrow />
          </Card>
        ))}
      </Screen>
      <SemesterForm
        open={adding}
        semesters={semesters}
        today={today}
        onClose={() => setAdding(false)}
        onSave={async (term) => {
          setAdding(false);
          let id = 0;
          const saved = await change(async (db) => {
            id = await addSemester(db, term);
          });
          if (saved) router.push(`/semester/${id}`);
        }}
      />
    </>
  );
}

function compare(cgpa: number, goal: number, hours: number): string {
  if (!hours) return 'No grades yet';
  const missing = goal - cgpa;
  return missing < 0.005 ? `You reach your goal of ${goal.toFixed(2)}` : `${missing.toFixed(2)} below your goal of ${goal.toFixed(2)}`;
}

const openText = (open: number) => (open === 1 ? '1 grade open' : `${open} grades open`);

function describe({ courses, hours }: SemesterSummary): string {
  if (!courses.length) return 'No courses yet';
  return `${courses.length} ${courses.length === 1 ? 'course' : 'courses'}, ${hours} hours`;
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: space.l, marginTop: space.s },
});
