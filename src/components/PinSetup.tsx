import { useState } from 'react';
import { View } from 'react-native';
import { PinDots, Keypad } from './form';
import { Note, Text } from './ui';
import { success, warn } from '../services/haptics';
import { isWeakPin } from '../services/secure';

export const PIN_LENGTH = 4;

/** Asks for a new PIN twice. Also used when the worker changes the PIN in Settings. */
export function PinSetup({ onDone }: { onDone: (pin: string) => Promise<void> | void }) {
  const [first, setFirst] = useState<string | null>(null);
  const [pin, setPin] = useState('');
  const [problem, setProblem] = useState<string | null>(null);

  const reject = (message: string) => {
    warn();
    setProblem(message);
    setPin('');
    setFirst(null);
  };

  const press = (digit: string) => {
    if (pin.length >= PIN_LENGTH) return;
    const next = pin + digit;
    setPin(next);
    setProblem(null);
    if (next.length < PIN_LENGTH) return;
    // A short pause, so the last dot can be seen.
    setTimeout(() => {
      if (first === null) {
        if (isWeakPin(next)) return reject('That PIN is easy to guess. Choose another one.');
        setFirst(next);
        setPin('');
      } else if (first !== next) {
        reject('The two PINs were different. Start again.');
      } else {
        success();
        void onDone(next);
      }
    }, 160);
  };

  return (
    <View style={{ gap: 16 }}>
      <Text variant="heading" center>{first === null ? 'Choose 4 numbers' : 'Enter the same 4 numbers again'}</Text>
      <PinDots filled={pin.length} error={!!problem} />
      <Keypad onKey={press} onDelete={() => setPin(pin.slice(0, -1))} />
      {problem ? <Note tone="red">{problem}</Note> : null}
    </View>
  );
}
