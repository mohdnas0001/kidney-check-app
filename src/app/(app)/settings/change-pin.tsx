import { useState } from 'react';
import { Keypad, PinDots } from '../../../components/form';
import { PIN_LENGTH, PinSetup } from '../../../components/PinSetup';
import { goBack, Header, Note, Screen, Text } from '../../../components/ui';
import { warn } from '../../../services/haptics';
import { checkPin } from '../../../services/secure';
import { askToSignInAgain, createPin } from '../../../services/session';
import { useApp } from '../../../store';

const MAX_TRIES = 5;

export default function ChangePin() {
  const [allowed, setAllowed] = useState(false);
  const [pin, setPin] = useState('');
  const [wrong, setWrong] = useState(false);
  const wrongPin = useApp((s) => s.wrongPin);

  const press = async (digit: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + digit;
    setPin(next);
    setWrong(false);
    if (next.length < PIN_LENGTH) return;
    if (await checkPin(next)) return setAllowed(true);
    warn();
    setWrong(true);
    setPin('');
    if (wrongPin() >= MAX_TRIES) await askToSignInAgain();
  };

  return (
    <Screen>
      <Header title="Change PIN" back="/settings" />
      {allowed ? (
        <PinSetup onDone={async (next) => { await createPin(next); goBack('/settings'); }} />
      ) : (
        <>
          <Text variant="heading" center>Enter your current PIN</Text>
          <PinDots filled={pin.length} error={wrong} />
          <Keypad onKey={(d) => void press(d)} onDelete={() => setPin(pin.slice(0, -1))} />
          {wrong ? <Note tone="red">That PIN is not right. Try again.</Note> : null}
        </>
      )}
    </Screen>
  );
}
