import { describe, it, expect } from "vitest";
import { stripHtmlTags } from "../utils";

describe("stripHtmlTags (XSS defense)", () => {
  it("strips HTML and script tags cleanly into plain text", () => {
    const raw =
      'Surat <i>Al Faatihah</i> <script>alert("xss")</script> &amp; pembukaan.';
    const clean = stripHtmlTags(raw);
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("<i>");
    expect(clean).toContain("Al Faatihah");
    expect(clean).toContain("& pembukaan.");
  });
});
