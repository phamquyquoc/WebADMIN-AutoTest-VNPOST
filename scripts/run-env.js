const { spawn } = require('child_process');
const readline = require('readline');

const [, , envName = 'stg', ...rawArgs] = process.argv;
const allowedEnvs = ['dev', 'stg', 'prod'];
const normalizedEnv = envName.toLowerCase();

if (!allowedEnvs.includes(normalizedEnv)) {
  console.error(`Môi trường không hợp lệ: "${envName}". Chỉ hỗ trợ: ${allowedEnvs.join(', ')}`);
  process.exit(1);
}

let maNghiepVu = (process.env.MA_NGHIEP_VU || '').trim();
let shouldPromptMnv = false;
const playwrightArgs = [];

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === '--prompt-mnv') {
    shouldPromptMnv = true;
  } else if (arg.startsWith('--ma-nghiep-vu=')) {
    maNghiepVu = arg.slice('--ma-nghiep-vu='.length).trim();
  } else if (arg === '--ma-nghiep-vu' && i + 1 < rawArgs.length) {
    maNghiepVu = rawArgs[++i].trim();
  } else {
    playwrightArgs.push(arg);
  }
}

function askQuestion(question) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  if (shouldPromptMnv && !maNghiepVu && process.stdin.isTTY && !process.env.CI) {
    maNghiepVu = await askQuestion(
      `[${normalizedEnv.toUpperCase()}] Nhập Mã nghiệp vụ cần check (Enter để chọn Tất cả): `
    );
  }

  if (maNghiepVu) {
    console.log(`[${normalizedEnv.toUpperCase()}] Đang chạy với Mã nghiệp vụ: ${maNghiepVu}`);
  }

  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const child = spawn(npxCmd, ['playwright', 'test', ...playwrightArgs], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      TEST_ENV: normalizedEnv,
      MA_NGHIEP_VU: maNghiepVu,
    },
  });

  child.on('exit', (code) => {
    process.exit(code ?? 1);
  });
}

main();
