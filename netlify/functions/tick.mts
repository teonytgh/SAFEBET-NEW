import type { Config } from '@netlify/functions';
import { runTick } from '../../server/tick';

export default async () => {
  console.log('tick', JSON.stringify(await runTick()));
};

// Every minute (UTC): expire 5-minute trade windows and auto-open battles nobody joined.
export const config: Config = { schedule: '* * * * *' };
