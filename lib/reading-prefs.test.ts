import { describe, expect, it } from "vitest";

import { DEFAULT_READING_PREFS, parseReadingPrefs, serializeReadingPrefs } from "@/lib/reading-prefs";

describe("reading prefs cookie", () => {
  it("bolak-balik", () => {
    expect(parseReadingPrefs(serializeReadingPrefs({ theme: "dark", fontSize: 22 }))).toEqual({
      theme: "dark",
      fontSize: 22,
    });
  });

  it.each([undefined, "", "neon.18", "dark.19", "dark", "light.abc", "light.18.extra"])(
    "nilai rusak %s → default",
    (value) => {
      const parsed = parseReadingPrefs(value);
      if (value === "light.18.extra") expect(parsed).toEqual({ theme: "light", fontSize: 18 });
      else expect(parsed).toEqual(DEFAULT_READING_PREFS);
    },
  );
});
