import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isBlockedRecruitmentCode,
  isBlockedRecruitmentCountry,
  recruitmentCountryDecision,
} from "./recruitment-region.ts";

describe("recruitment country — developing countries only", () => {
  it("refuses Canada, the United States and Europe by ISO code", () => {
    for (const code of ["CA", "US", "FR", "DE", "GB", "UK", "ES", "IT", "CH", "NO", "UA", "RU", "PL"]) {
      assert.equal(isBlockedRecruitmentCode(code), true, code);
    }
  });

  it("refuses US and EU overseas territories that would otherwise look Caribbean or African", () => {
    for (const code of ["PR", "GU", "VI", "GF", "GP", "MQ", "RE", "YT"]) {
      assert.equal(isBlockedRecruitmentCode(code), true, code);
    }
  });

  it("accepts developing-country codes used by OPC (Africa, Caribbean, much of Asia and South America)", () => {
    for (const code of ["SN", "KE", "NG", "ZA", "HT", "JM", "IN", "PH", "BR", "CO", "GH", "CI", "MA"]) {
      assert.equal(isBlockedRecruitmentCode(code), false, code);
    }
  });

  it("recognises country names in French, English and Spanish", () => {
    for (const name of [
      "Canada",
      "États-Unis",
      "United States",
      "USA",
      "France",
      "Allemagne",
      "Germany",
      "España",
      "Royaume-Uni",
      "United Kingdom",
      "Suisse",
      "Europe",
    ]) {
      assert.equal(isBlockedRecruitmentCountry(name), true, name);
      assert.equal(recruitmentCountryDecision(name).blocked, true);
    }
    for (const name of ["Sénégal", "Kenya", "Haïti", "Nigeria", "Côte d'Ivoire", "Afrique du Sud", "Brésil"]) {
      const decision = recruitmentCountryDecision(name);
      assert.equal(decision.blocked, false, name);
    }
  });

  it("treats a blank or one-letter answer as empty, not as a blocked country", () => {
    assert.deepEqual(recruitmentCountryDecision(" "), { blocked: true, reason: "empty" });
    assert.deepEqual(recruitmentCountryDecision("A"), { blocked: true, reason: "empty" });
    assert.equal(isBlockedRecruitmentCountry(""), false);
  });
});
