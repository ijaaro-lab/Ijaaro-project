import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

// SEC-01 C1/H1: these Edge Functions were removed from source and are to be removed from
// production. Nothing in the app may depend on them, or on the database functions 1A blocks.
const root = resolve(__dirname, "../../..");
const REMOVED = ["provision-company-staff", "provision-company-customer"];
const BLOCKED = [
  "register_utility_house", "generate_flat_utility_bill", "issue_monthly_flat_bills_for_tenant",
  "issue_flat_bills_months_ahead", "create_utility_adhoc_charge", "adjust_utility_bill_by_ops",
  "register_utility_payment_by_ops", "update_utility_customer_by_ops",
  "deactivate_utility_account_by_admin", "list_company_member_profiles", "delete_tenant",
];

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === "node_modules" ? [] : sources(path);
    return /\.tsx?$/.test(e.name) && !/\.test\.tsx?$/.test(e.name) && !path.endsWith("database.ts")
      ? [path]
      : [];
  });
}

describe("legacy functions have no callers", () => {
  const files = [join(root, "frontend/src"), join(root, "supabase/functions")].flatMap(sources);

  it("reads the application and Edge Function sources", () => {
    expect(files.length).toBeGreaterThan(50);
  });

  it.each([...REMOVED, ...BLOCKED])("nothing refers to %s", (name) => {
    const callers = files.filter((f) => new RegExp(`\\b${name}\\b`).test(readFileSync(f, "utf8")));
    expect(callers).toEqual([]);
  });

  it.each(REMOVED)("%s is not in the repository", (name) => {
    expect(existsSync(join(root, "supabase/functions", name))).toBe(false);
  });
});
