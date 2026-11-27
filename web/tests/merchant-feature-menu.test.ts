import { describe, it, expect } from "vitest";
import { navigationFor, pageAuthorizedFor, flattenMenu } from "../src/menu";

// internal_transfer / recharge / onecode default ON (server sends true unless
// turned off); complain_open / applyments_open / mchrisk_open default OFF
// (server sends false unless turned on). The menu hides a feature's entry when
// its flag is false, and shows it when true or absent — mirroring the original
// user/head.php `$conf['x']==1` guards.
describe("merchant feature menu-hide", () => {
  const ids = (features?: Record<string, boolean>) =>
    flattenMenu(
      navigationFor("merchant", "merchant", undefined, undefined, features),
    ).map((n) => n.id);

  it("shows all feature entries when no flags are supplied", () => {
    const all = ids();
    for (const id of [
      "InternalTransfer",
      "Recharge",
      "Onecode",
      "Complain",
      "MerchantTransferBatches",
    ])
      expect(all, id).toContain(id);
  });

  it("hides the 批量付款 entry when user_transfer_batch is off, keeps it when on", () => {
    expect(ids({ user_transfer_batch: false })).not.toContain(
      "MerchantTransferBatches",
    );
    expect(ids({ user_transfer_batch: true })).toContain(
      "MerchantTransferBatches",
    );
    expect(ids()).toContain("MerchantTransferBatches");
  });

  it("hides the 支付通道 (子通道) entry and route when subchannel_open is off", () => {
    expect(ids()).toContain("SubChannel");
    expect(ids({ subchannel_open: true })).toContain("SubChannel");
    expect(ids({ subchannel_open: false })).not.toContain("SubChannel");
    expect(
      pageAuthorizedFor(
        "merchant",
        "/subchannel",
        "merchant",
        undefined,
        undefined,
        { subchannel_open: false },
      ),
    ).toBe(false);
  });

  it("hides an entry whose feature flag is false", () => {
    const shown = ids({
      internal_transfer: false,
      recharge: false,
      onecode: false,
      complain_open: false,
      applyments_open: false,
      mchrisk_open: false,
    });
    for (const id of [
      "InternalTransfer",
      "Recharge",
      "Onecode",
      "Complain",
      "ApplymentsManage",
      "MchRisk",
    ])
      expect(shown, id).not.toContain(id);
  });

  it("keeps an entry whose feature flag is true", () => {
    const shown = ids({ recharge: true, onecode: false });
    expect(shown).toContain("Recharge");
    expect(shown).not.toContain("Onecode");
  });

  it("drops the 商户进件 group when all its children are hidden", () => {
    const nav = navigationFor("merchant", "merchant", undefined, undefined, {
      applyments_open: false,
      mchrisk_open: false,
    });
    expect(nav.some((n) => n.id === "ApplymentsManage")).toBe(false);
  });

  it("matches onboarding deep links to their own feature, independently of risk records", () => {
    for (const applyments_open of [true, false]) {
      for (const mchrisk_open of [true, false]) {
        const features = { applyments_open, mchrisk_open };
        const canOpen = (path: string) =>
          pageAuthorizedFor(
            "merchant",
            "/applyments/" + path,
            "merchant",
            undefined,
            undefined,
            features,
          );
        for (const page of ["merchant", "create", "form"])
          expect(canOpen(page)).toBe(applyments_open);
        expect(ids(features).includes("ApplyMerchant")).toBe(applyments_open);
        expect(ids(features).includes("MchRisk")).toBe(mchrisk_open);
        expect(canOpen("mchrisk")).toBe(mchrisk_open);
      }
    }
  });

  it("refuses the page route of a feature that is off", () => {
    expect(
      pageAuthorizedFor(
        "merchant",
        "/onecode",
        "merchant",
        undefined,
        undefined,
        { onecode: false },
      ),
    ).toBe(false);
    expect(
      pageAuthorizedFor(
        "merchant",
        "/onecode",
        "merchant",
        undefined,
        undefined,
        { onecode: true },
      ),
    ).toBe(true);
    // No flags supplied → not narrowed.
    expect(
      pageAuthorizedFor(
        "merchant",
        "/onecode",
        "merchant",
        undefined,
        undefined,
      ),
    ).toBe(true);
  });
});
