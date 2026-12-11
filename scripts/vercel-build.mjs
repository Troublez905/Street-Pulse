import { execSync } from "node:child_process";

function run(cmd, extraEnv = {}) {
  execSync(cmd, {
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
}

run("npx prisma generate");

const dbUrl = process.env.DATABASE_URL || "";
if (process.env.VERCEL === "1" && dbUrl.includes("postgres")) {
  const pushUrl =
    dbUrl.startsWith("prisma+") && process.env.POSTGRES_URL
      ? process.env.POSTGRES_URL
      : dbUrl;
  run("npx prisma db push --skip-generate", { DATABASE_URL: pushUrl });
  run("npx tsx prisma/seed.ts --if-empty", { DATABASE_URL: pushUrl });
  run("npx tsx scripts/upgrade-seed-media.ts", { DATABASE_URL: pushUrl });
}

run("npx next build");
