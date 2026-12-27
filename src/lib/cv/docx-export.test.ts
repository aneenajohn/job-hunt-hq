import { describe, expect, it } from "vitest";
import { resumeToDocx } from "./docx-export";
import { parseJobDescription } from "./jd-parser";
import { defaultPresets, sampleRepository } from "./sample";
import { tailorResume } from "./tailor";

describe("resumeToDocx", () => {
  it("builds a Word document containing the tailored text", async () => {
    const jd = parseJobDescription("Requirements\n- React.js\n- TypeScript");
    const resume = await tailorResume(sampleRepository, defaultPresets[0], jd);
    const blob = await resumeToDocx(resume);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    // .docx files are zip archives.
    expect(String.fromCharCode(bytes[0], bytes[1])).toBe("PK");
    expect(bytes.length).toBeGreaterThan(2000);

    const { strFromU8, unzipSync } = await import("fflate");
    const xml = strFromU8(unzipSync(bytes)["word/document.xml"]);
    expect(xml).toContain("Sample Candidate");
    expect(xml).toContain("React.js");
    expect(xml).toContain("Fintrail Systems");
  });
});
