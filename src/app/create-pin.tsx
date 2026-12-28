import { Brand } from '../components/Brand';
import { PinSetup } from '../components/PinSetup';
import { Screen } from '../components/ui';
import { createPin } from '../services/session';
import { useApp } from '../store';

export default function CreatePin() {
  const name = useApp((s) => s.user?.name.split(' ')[0]);
  return (
    <Screen>
      <Brand title="Create your PIN" sub={`Hello ${name}. You will use this PIN each time you open the app, even without internet.`} />
      <PinSetup onDone={createPin} />
    </Screen>
  );
}
