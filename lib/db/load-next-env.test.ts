import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { loadNextEnvFiles } from "@/lib/db/load-next-env";

const dirs: string[] = [];

afterEach(() => {
  delete process.env.BDP_MIGRATE_ENV_PROBE;
  while (dirs.length) {
    const dir = dirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe("loadNextEnvFiles", () => {
  it("loads DATABASE-style values from .env.local for standalone migrate scripts", () => {
    const dir = mkdtempSync(join(tmpdir(), "bdp-env-"));
    dirs.push(dir);
    writeFileSync(
      join(dir, ".env.local"),
      "BDP_MIGRATE_ENV_PROBE=from-env-local\n",
      "utf8"
    );

    const previousNodeEnv = process.env.NODE_ENV;
    Object.assign(process.env, { NODE_ENV: "development" });
    try {
      delete process.env.BDP_MIGRATE_ENV_PROBE;
      loadNextEnvFiles(dir, process.env, { forceReload: true });
      expect(process.env.BDP_MIGRATE_ENV_PROBE).toBe("from-env-local");
    } finally {
      Object.assign(process.env, { NODE_ENV: previousNodeEnv });
    }
  });

  it("does not override an already-set process env value", () => {
    const dir = mkdtempSync(join(tmpdir(), "bdp-env-keep-"));
    dirs.push(dir);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, ".env.local"),
      "BDP_MIGRATE_ENV_PROBE=from-file\n",
      "utf8"
    );

    process.env.BDP_MIGRATE_ENV_PROBE = "already-set";
    const previousNodeEnv = process.env.NODE_ENV;
    Object.assign(process.env, { NODE_ENV: "development" });
    try {
      loadNextEnvFiles(dir);
      expect(process.env.BDP_MIGRATE_ENV_PROBE).toBe("already-set");
    } finally {
      Object.assign(process.env, { NODE_ENV: previousNodeEnv });
    }
  });
});

