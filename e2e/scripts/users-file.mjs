import { mkdirSync, readFileSync, writeFileSync, existsSync, unlinkSync } from "node:fs";
import { dirname } from "node:path";

export const USERS_FILE = "e2e/.runtime/users.json";

export function writeUsersFile(payload) {
  mkdirSync(dirname(USERS_FILE), { recursive: true });
  writeFileSync(USERS_FILE, JSON.stringify(payload), { encoding: "utf8" });
}

export function readUsersFile() {
  if (!existsSync(USERS_FILE)) return null;
  try {
    return JSON.parse(readFileSync(USERS_FILE, "utf8"));
  } catch {
    return null;
  }
}

export function removeUsersFile() {
  if (existsSync(USERS_FILE)) {
    unlinkSync(USERS_FILE);
  }
}
