const { spawnSync } = require('child_process');

// Cypress/Electron needs this env variable removed, not set to 0/1
delete process.env.ELECTRON_RUN_AS_NODE;

const baseUrl = process.env.CYPRESS_BASE_URL || 'http://localhost:3000';

const result = spawnSync(
  'npx',
  ['cypress', 'open', '--config', `baseUrl=${baseUrl}`],
  { stdio: 'inherit', shell: true }
);

process.exit(result.status ?? 1);
