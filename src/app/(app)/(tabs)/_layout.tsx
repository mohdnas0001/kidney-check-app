import { Tabs } from 'expo-router/js-tabs';
import { TabBar } from '../../../components/TabBar';

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false, animation: 'shift' }}>
      <Tabs.Screen name="queue" options={{ title: 'Queue' }} />
      <Tabs.Screen name="follow-up" options={{ title: 'Follow-up' }} />
      <Tabs.Screen name="today" options={{ title: 'Today' }} />
    </Tabs>
  );
}
