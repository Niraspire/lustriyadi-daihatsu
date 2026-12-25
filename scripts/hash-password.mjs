import readline from "node:readline";
import bcrypt from "bcryptjs";

// Generates a bcrypt cost-12 hash from interactive input or ADMIN_PASSWORD_INPUT env.
// Never pass passwords as CLI arguments or commit the generated hash to Git.
async function readPassword() {
  if (process.env.ADMIN_PASSWORD_INPUT) {
    return process.env.ADMIN_PASSWORD_INPUT;
  }

  if (!process.stdin.isTTY) {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });

  return new Promise((resolve) => {
    rl._writeToOutput = function writeHidden(str) {
      if (str.includes("\n") || str.includes("\r")) {
        rl.output.write("\n");
      }
    };
    process.stdout.write("Masukkan password admin baru (input tersembunyi): ");
    rl.question("", (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

const password = await readPassword();
if (!password || password.length < 10) {
  console.error("Password minimal 10 karakter.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log(hash);
console.error(
  "Hash berhasil dibuat. Masukkan ke Neon SQL Editor untuk username 'supriyadi', lalu bersihkan riwayat terminal."
);
