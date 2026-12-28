import { Card, Chip, Row } from './ui';

/** Stands in for the text message while there is no real SMS service. */
export function DemoMessage({ code, onUse }: { code: string; onUse: (code: string) => void }) {
  return (
    <Card title="Demo text message">
      <Row icon="message" title={`Your code is ${code}`} sub="A real message will come from the server later" last right={<Chip tone="dark" label="Use this code" onPress={() => onUse(code)}>Use</Chip>} />
    </Card>
  );
}
