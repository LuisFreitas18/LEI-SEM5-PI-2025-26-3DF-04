const { spawn, spawnSync } = require('child_process');
const waitOn = require('wait-on');

const DEV_URL = process.env.CYPRESS_BASE_URL || 'http://localhost:3000';

// ensure Electron runs normally
delete process.env.ELECTRON_RUN_AS_NODE;

const devProc = spawn('npm', ['run', 'dev', '--', '--host', '--port', '3000'], {
  stdio: 'inherit',
  shell: true,
});

const shutdown = () => {
  if (devProc && !devProc.killed) {
    devProc.kill('SIGTERM');
  }
};

const run = async () => {
  try {
    await waitOn({ resources: [DEV_URL], timeout: 20000 });
  } catch (err) {
    console.error('Dev server did not start in time:', err.message);
    shutdown();
    process.exit(1);
  }

  const result = spawnSync(
    'npx',
    ['cypress', 'run', '--browser', 'electron', '--config', `baseUrl=${DEV_URL},video=false`],
    { stdio: 'inherit', shell: true }
  );

  shutdown();
  process.exit(result.status ?? 1);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

run();
