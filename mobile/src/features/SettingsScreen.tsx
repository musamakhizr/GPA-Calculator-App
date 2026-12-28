import { StyleSheet, View } from 'react-native';

import { TABLES } from '../data/database';
import { GRADE_POINTS, GRADES } from '../domain/gpa';
import { Card } from '../kit/components/Card';
import { Screen } from '../kit/components/Screen';
import { Text } from '../kit/components/Text';
import { AboutCard, AppearanceCard, DataCard } from '../kit/screens/SettingsParts';
import { useTheme } from '../kit/theme/ThemeProvider';
import { radius, space } from '../kit/theme/tokens';
import { useData } from '../store';

export function SettingsScreen() {
  const { change } = useData();
  const { colors } = useTheme();
  return (
    <Screen title="Settings">
      <Card title="Points for each grade">
        <View style={styles.scale}>
          {GRADES.map((grade) => (
            <View key={grade} accessible style={[styles.grade, { backgroundColor: colors.soft }]}>
              <Text variant="strong">{grade}</Text>
              <Text variant="small" mute>{GRADE_POINTS[grade].toFixed(2)}</Text>
            </View>
          ))}
        </View>
        <Text variant="small" mute>Universities use different scales. Compare this one with yours before you trust the result.</Text>
      </Card>
      <AppearanceCard />
      <DataCard tables={TABLES} change={change} />
      <AboutCard
        privacy="Your courses and grades are saved only on this phone. The app has no account, no advertising and no tracking, and it sends nothing anywhere."
        help={[
          { question: 'How is the GPA worked out?', answer: 'Hours times points for each course, added up, and divided by all hours. An F counts in the hours too. Courses without a grade do not count yet.' },
          { question: 'What is the CGPA?', answer: 'The same sum over all semesters. It is not the average of the semesters, because they can have different hours.' },
          { question: 'I took a course twice. What now?', answer: 'The app counts every course in the list. Many universities count only the better grade: then remove the other one.' },
          { question: 'How do I move to a new phone?', answer: 'Save a backup here, send the file to the new phone, and restore it there.' },
        ]}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  scale: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  grade: { flexGrow: 1, flexBasis: '28%', flexDirection: 'row', justifyContent: 'space-between', borderRadius: radius.s, paddingHorizontal: space.m, paddingVertical: space.s },
});
