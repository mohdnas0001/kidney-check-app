import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '../../../components/TabBar';
import { useApp } from '../../../store';
import { firstScreen } from '../../../store/firstScreen';

export default function TabsLayout() {
  const first = useApp((s) => firstScreen(s, Date.now()));
  if (first !== '(tabs)') return <Redirect href={`/${first}`} />;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Tabs.Screen name="queue" options={{ title: 'Queue' }} />
      <Tabs.Screen name="follow-up" options={{ title: 'Follow-up' }} />
      <Tabs.Screen name="today" options={{ title: 'Today' }} />
    </Tabs>
  );
}
