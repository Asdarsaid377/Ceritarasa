import { describe, expect, it } from "vitest";

import { SLUG_PATTERN, slugify } from "@/lib/utils";

describe("slugify", () => {
  it("membuat slug dari judul", () => {
    expect(slugify("Kontrak di Ujung Losari")).toBe("kontrak-di-ujung-losari");
  });

  it("membuang aksen, tanda baca, dan tanda hubung di tepi", () => {
    expect(slugify("  Café — Rahasia Ibu!  ")).toBe("cafe-rahasia-ibu");
  });

  it("hasilnya selalu lolos SLUG_PATTERN atau kosong", () => {
    for (const input of ["A/B?C", "--x--", "Bab 12: Akhir"]) {
      expect(slugify(input)).toMatch(SLUG_PATTERN);
    }
    expect(slugify("!!!")).toBe("");
  });
});

describe("SLUG_PATTERN", () => {
  it("menolak huruf besar, spasi, dan tanda hubung ganda", () => {
    expect(SLUG_PATTERN.test("Kontrak")).toBe(false);
    expect(SLUG_PATTERN.test("a b")).toBe(false);
    expect(SLUG_PATTERN.test("a--b")).toBe(false);
    expect(SLUG_PATTERN.test("a-b-1")).toBe(true);
  });
});
