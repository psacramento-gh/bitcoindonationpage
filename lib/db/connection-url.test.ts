import { describe, expect, it } from "vitest";
import {
  databaseIdentitiesMatch,
  databaseIdentityFromUrl,
  normalizeDatabaseIdentity,
  stripNeonPoolerHostname,
} from "@/lib/db/connection-url";

describe("database identity normalization", () => {
  it("strips Neon -pooler hostname marker", () => {
    expect(
      stripNeonPoolerHostname("ep-cool-name-pooler.us-east-1.aws.neon.tech")
    ).toBe("ep-cool-name.us-east-1.aws.neon.tech");
  });

  it("treats pooled and direct Neon hosts as the same identity", () => {
    const direct = "ep-cool-name.us-east-1.aws.neon.tech/neondb";
    const pooledUrl =
      "postgres://u:p@ep-cool-name-pooler.us-east-1.aws.neon.tech/neondb";
    const directUrl =
      "postgres://u:p@ep-cool-name.us-east-1.aws.neon.tech/neondb";

    expect(databaseIdentitiesMatch(pooledUrl, direct)).toBe(true);
    expect(databaseIdentitiesMatch(directUrl, direct)).toBe(true);
    expect(
      databaseIdentitiesMatch(
        pooledUrl,
        "ep-cool-name-pooler.us-east-1.aws.neon.tech/neondb"
      )
    ).toBe(true);
  });

  it("ignores default Postgres port 5432", () => {
    expect(
      normalizeDatabaseIdentity("db.example.com:5432/app")
    ).toBe("db.example.com/app");
    expect(
      databaseIdentitiesMatch(
        "postgres://u:p@db.example.com:5432/app",
        "db.example.com/app"
      )
    ).toBe(true);
  });

  it("keeps non-default ports", () => {
    expect(
      normalizeDatabaseIdentity("db.example.com:6543/app")
    ).toBe("db.example.com:6543/app");
  });

  it("distinguishes different databases on the same host", () => {
    expect(
      databaseIdentitiesMatch(
        "postgres://u:p@ep-cool-name-pooler.us-east-1.aws.neon.tech/neondb",
        "ep-cool-name.us-east-1.aws.neon.tech/other"
      )
    ).toBe(false);
  });

  it("databaseIdentityFromUrl omits credentials and normalizes pooler", () => {
    expect(
      databaseIdentityFromUrl(
        "postgres://user:secret@ep-x-pooler.us-east-1.aws.neon.tech:5432/neondb"
      )
    ).toBe("ep-x.us-east-1.aws.neon.tech/neondb");
  });
});
