import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import Target from 'lucide-react-native/icons/target';
import TrendingUp from 'lucide-react-native/icons/trending-up';

import { brand } from '../brand';
import { DATABASE_NAME, prepareDatabase, TABLES } from '../data/database';
import { KitProvider } from '../kit/KitProvider';
import { WelcomeGate } from '../kit/screens/WelcomeGate';
import { DataProvider, useData } from '../store';

const PAGES = [
  { icon: GraduationCap, title: 'The right GPA', text: 'Every grade counts as much as its credit hours. The app does the sums.' },
  { icon: TrendingUp, title: 'All your semesters', text: 'See each semester, your CGPA, and how it moves from term to term.' },
  { icon: Target, title: 'Plan your goal', text: 'Find out which grades you still need. No account, and nothing leaves your phone.' },
];

export default function RootLayout() {
  return (
    <KitProvider brand={brand}>
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={prepareDatabase}>
        <DataProvider>
          <Pages />
        </DataProvider>
      </SQLiteProvider>
    </KitProvider>
  );
}

function Pages() {
  const { data, change } = useData();
  // "Start" may only remove invented examples, never the data of someone who comes from version 1.
  return (
    <WelcomeGate pages={PAGES} tables={data.hasExamples ? TABLES : []} change={change}>
      <Stack screenOptions={{ headerShown: false }} />
    </WelcomeGate>
  );
}
