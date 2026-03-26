// packages/api/src/server.ts
import 'dotenv/config';
import app from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`
╔══════════════════════════════════════════════╗
║  🏋️  Anti Gravity API                        ║
║  Port:    ${env.port}                               ║
║  Adapter: ${env.dataAdapter.padEnd(4)} (${env.dataAdapter === 'json' ? 'local files' : 'MongoDB'})         ║
║  Env:     ${env.nodeEnv}                   ║
╚══════════════════════════════════════════════╝
  `);
});
