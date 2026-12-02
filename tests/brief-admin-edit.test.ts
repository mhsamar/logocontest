import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

// Owner, 2026-12-02: Admin › contest › Edit details opened the older form for a new-brief contest, with old fields and
// not the brief the client wrote.
describe("staff edit a new-brief contest on its brief page", () => {
  it("Edit details sends a new-wizard logo contest to its brief page while the new brief is on", () => {
    const page = read("src/app/dashboard/contests/[slug]/edit/page.tsx");
    expect(page).toContain('if (record.briefCompletion && record.service === "logo" && (await briefV3On())) redirect(`/contest/${contest.slug}/brief`);');
  });

  it("the brief page lets in its client or staff with Contests › Manage, and staff go back to the admin page", () => {
    const page = read("src/app/contest/[slug]/brief/page.tsx");
    expect(page).toContain('await adminUser("contests.manage")');
    expect(page).toContain("if (!row || (row.client_id !== user.id && !staff)) notFound();");
    expect(page).toContain("backHref={staff ? `/admin/contests/${contest.slug}` : `/client/contests/${contest.slug}`}");
    // An older contest has no brief page: staff go to Edit details (which doesn't redirect back for it).
    expect(page).toContain("redirect(staff ? `/dashboard/contests/${contest.slug}/edit` : `/client/contests/${contest.slug}`)");
  });

  it("its saves accept staff with Contests › Manage and log what they did", () => {
    const a = read("src/lib/brief-v3/actions.ts");
    expect(a).toContain('const staff = user.role === "admin" ? await adminUser("contests.manage") : null;');
    expect(a).toContain("(!staff && contest.clientId !== user.id)");
    expect(a).toContain('if (own.isAdmin) await audit(own.userId, "edit_brief", "contest", own.contest.id, { brand: name });');
    const photos = read("src/lib/onboarding/brief-actions.ts");
    expect(photos).toContain('"add_contest_files"');
    expect(photos).toContain('"remove_contest_file"');
  });
});
