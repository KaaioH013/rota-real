import { readFileSync } from "node:fs";
import { resolve } from "node:path";

function loadEnvFile(filePath) {
  const env = {};
  const text = readFileSync(filePath, "utf8");

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }

    const separator = line.indexOf("=");
    if (separator === -1) {
      continue;
    }

    const name = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    env[name] = value;
  }

  return env;
}

function keyKind(value) {
  if (value.startsWith("sb_secret_")) {
    return "secret";
  }
  if (value.startsWith("sb_publishable_")) {
    return "publishable";
  }
  if (value.split(".").length === 3) {
    return "jwt";
  }
  return "other";
}

const env = loadEnvFile(resolve(process.cwd(), ".env.local"));
const url = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const publicKey =
  env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "";

const names = Object.keys(env).filter((name) => name.includes("SUPABASE"));

if (!url || !publicKey) {
  console.log(
    JSON.stringify({
      ok: false,
      reason: "missing_public_env",
      supabaseVarNames: names,
    }),
  );
  process.exit(1);
}

if (keyKind(publicKey) === "secret") {
  console.log(JSON.stringify({ ok: false, reason: "secret_key_in_public_env" }));
  process.exit(1);
}

const response = await fetch(`${url.replace(/\/$/, "")}/auth/v1/health`, {
  headers: {
    apikey: publicKey,
    Authorization: `Bearer ${publicKey}`,
  },
});

console.log(
  JSON.stringify({
    ok: response.ok,
    status: response.status,
    keyKind: keyKind(publicKey),
    usedPublishable: Boolean(env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),
    usedAnonFallback: Boolean(
      !env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY &&
        env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
    supabaseVarNames: names,
  }),
);

if (!response.ok) {
  process.exit(1);
}
