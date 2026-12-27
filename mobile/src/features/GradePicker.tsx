import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { GRADE_POINTS, GRADES, type Grade } from '../domain/gpa';
import { colors, radius } from '../theme';
import { Text } from '../ui/Text';

type Props = { label: string; value: Grade; onChange: (grade: Grade) => void };

/** Shows the grade, and opens all nine grades as large buttons. */
export function GradePicker({ label, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={() => setOpen(true)}
        style={styles.field}
      >
        <Text variant="strong">{value}</Text>
        <Text variant="small">▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable accessibilityLabel="Close" style={styles.backdrop} onPress={close}>
          <View style={styles.sheet} onStartShouldSetResponder={() => true}>
            <Text variant="heading">{label}</Text>
            <View style={styles.grid}>
              {GRADES.map((grade) => {
                const chosen = grade === value;
                return (
                  <Pressable
                    key={grade}
                    accessibilityRole="button"
                    accessibilityLabel={`Grade ${grade}`}
                    onPress={() => {
                      onChange(grade);
                      close();
                    }}
                    style={[styles.grade, chosen && { backgroundColor: colors.pop }]}
                  >
                    <Text variant="heading" style={chosen && { color: colors.onPop }}>{grade}</Text>
                    <Text variant="small" style={chosen && { color: colors.onPop }}>{GRADE_POINTS[grade].toFixed(2)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  field: {
    width: 68,
    minHeight: 48,
    borderRadius: radius.control,
    backgroundColor: colors.soft,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backdrop: { flex: 1, backgroundColor: 'rgba(6,40,61,0.55)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 20,
    paddingBottom: 40,
    gap: 14,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  grade: { flexGrow: 1, flexBasis: '30%', minHeight: 64, borderRadius: radius.control, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
});
