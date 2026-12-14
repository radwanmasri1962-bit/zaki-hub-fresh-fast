import { expect, test } from "bun:test";
import { CATERING_PUBLIC, cateringVisible, isPreviewHostname } from "./launch-flags";

test("catering is publicly accessible after launch", () => {
  expect(CATERING_PUBLIC).toBe(true);
  expect(cateringVisible()).toBe(true);
});
test("public hosts are not mistaken for Lovable previews", () => {
  for (const h of ["eatzakigrill.com", "www.eatzakigrill.com", "zaki-hub-fresh-fast.lovable.app", "evil-id-preview--x.example.com"]) expect(isPreviewHostname(h)).toBe(false);
});
test("catering stays reachable in Lovable previews", () => {
  for (const h of ["id-preview--e3c120e1-3d7c-4ade-8027-13a5c25e2495.lovable.app", "localhost", "preview--zaki-hub-fresh-fast.lovable.app", "e3c120e1-3d7c-4ade-8027-13a5c25e2495.lovableproject.com"]) expect(isPreviewHostname(h)).toBe(true);
});
