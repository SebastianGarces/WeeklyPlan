import { describe, it, expect } from "vitest";
import * as fs from "fs";
import * as path from "path";

describe("WI-2b: RCDO frontend path migration", () => {
  const frontendSrc = path.resolve(__dirname, "..");

  it("manager-rcdo.ts action file should not exist", () => {
    const exists = fs.existsSync(
      path.join(frontendSrc, "actions/manager-rcdo.ts")
    );
    expect(exists).toBe(false);
  });

  it("admin.ts should revalidate /manager/rcdo path", () => {
    const content = fs.readFileSync(
      path.join(frontendSrc, "actions/admin.ts"),
      "utf-8"
    );
    expect(content).toContain('revalidatePath("/manager/rcdo")');
  });

  it("manager/rcdo/page.tsx should import from @/actions/admin", () => {
    const content = fs.readFileSync(
      path.join(frontendSrc, "app/manager/rcdo/page.tsx"),
      "utf-8"
    );
    expect(content).toContain("@/actions/admin");
    expect(content).not.toContain("@/actions/manager-rcdo");
  });

  it("manager/rcdo/page.tsx should fetch from /api/admin/rcdo", () => {
    const content = fs.readFileSync(
      path.join(frontendSrc, "app/manager/rcdo/page.tsx"),
      "utf-8"
    );
    expect(content).toContain("/api/admin/rcdo");
    expect(content).not.toContain("/api/manager/rcdo");
  });
});
