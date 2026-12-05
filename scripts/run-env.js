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
let tuNgay = (process.env.TU_NGAY || '').trim();
let denNgay = (process.env.DEN_NGAY || '').trim();
let shouldPromptMnv = false;
let shouldPromptDate = false;
const playwrightArgs = [];

for (let i = 0; i < rawArgs.length; i++) {
  const arg = rawArgs[i];
  if (arg === '--prompt-mnv') {
    shouldPromptMnv = true;
  } else if (arg === '--prompt-date') {
    shouldPromptDate = true;
  } else if (arg.startsWith('--ma-nghiep-vu=')) {
    maNghiepVu = arg.slice('--ma-nghiep-vu='.length).trim();
  } else if (arg === '--ma-nghiep-vu' && i + 1 < rawArgs.length) {
    maNghiepVu = rawArgs[++i].trim();
  } else if (arg.startsWith('--tu-ngay=')) {
    tuNgay = arg.slice('--tu-ngay='.length).trim();
  } else if (arg === '--tu-ngay' && i + 1 < rawArgs.length) {
    tuNgay = rawArgs[++i].trim();
  } else if (arg.startsWith('--den-ngay=')) {
    denNgay = arg.slice('--den-ngay='.length).trim();
  } else if (arg === '--den-ngay' && i + 1 < rawArgs.length) {
    denNgay = rawArgs[++i].trim();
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
  if (process.stdin.isTTY && !process.env.CI) {
    if (shouldPromptMnv && !maNghiepVu) {
      maNghiepVu = await askQuestion(
        `[${normalizedEnv.toUpperCase()}] Nhập Mã nghiệp vụ cần check (Enter để chọn Tất cả): `
      );
    }
    if (shouldPromptDate) {
      if (!tuNgay) {
        tuNgay = await askQuestion(
          `[${normalizedEnv.toUpperCase()}] Nhập Từ ngày (DD/MM/YYYY, Enter để giữ mặc định): `
        );
      }
      if (!denNgay) {
        denNgay = await askQuestion(
          `[${normalizedEnv.toUpperCase()}] Nhập Đến ngày (DD/MM/YYYY, Enter để giữ mặc định): `
        );
      }
    }
  }

  if (maNghiepVu) {
    console.log(`[${normalizedEnv.toUpperCase()}] Đang chạy với Mã nghiệp vụ: ${maNghiepVu}`);
  }
  if (tuNgay || denNgay) {
    console.log(`[${normalizedEnv.toUpperCase()}] Khoảng ngày: ${tuNgay || '(mặc định)'} -> ${denNgay || '(mặc định)'}`);
  }

  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const child = spawn(npxCmd, ['playwright', 'test', ...playwrightArgs], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
    env: {
      ...process.env,
      TEST_ENV: normalizedEnv,
      MA_NGHIEP_VU: maNghiepVu,
      TU_NGAY: tuNgay,
      DEN_NGAY: denNgay,
    },
  });

  child.on('exit', (code) => {
    process.exit(code ?? 1);
  });
}

main();
