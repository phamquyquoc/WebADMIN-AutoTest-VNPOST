const { spawn } = require('child_process');

const [, , envName = 'stg', ...extraArgs] = process.argv;
const allowedEnvs = ['dev', 'stg', 'prod'];
const normalizedEnv = envName.toLowerCase();

if (!allowedEnvs.includes(normalizedEnv)) {
  console.error(`Môi trường không hợp lệ: "${envName}". Chỉ hỗ trợ: ${allowedEnvs.join(', ')}`);
  process.exit(1);
}

const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const child = spawn(npxCmd, ['playwright', 'test', ...extraArgs], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
  env: {
    ...process.env,
    TEST_ENV: normalizedEnv,
  },
});

child.on('exit', (code) => {
  process.exit(code ?? 1);
});

