const { spawnSync } = require('child_process');

delete process.env.ELECTRON_RUN_AS_NODE;
const baseUrl = process.env.CYPRESS_BASE_URL || 'http://localhost:3000';

const args = ['cypress', 'run', '--browser', 'electron', '--config', `baseUrl=${baseUrl},video=false`];
if (process.argv.includes('--spec')) {
  const specIndex = process.argv.indexOf('--spec') + 1;
  if (specIndex > 0 && process.argv[specIndex]) {
    args.push('--spec', process.argv[specIndex]);
  }
}

const result = spawnSync('npx', args, { stdio: 'inherit', shell: true });

process.exit(result.status ?? 1);
