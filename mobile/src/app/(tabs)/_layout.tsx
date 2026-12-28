import GraduationCap from 'lucide-react-native/icons/graduation-cap';
import Target from 'lucide-react-native/icons/target';

import { AppTabs } from '../../kit/components/AppTabs';
import { Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Semesters', icon: GraduationCap },
        { name: 'planner', href: '/planner', label: 'Planner', icon: Target },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
