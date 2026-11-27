import { kycInfo233 } from "../../tests/fixtures/kyc233";
import { accountSettingsReadFixture } from "./account-settings";

export function merchantWorkspaceAccountRead(
  path: string,
): unknown | undefined {
  if (path.endsWith("/account/certificate/info"))
    return kycInfo233({ cert_corpopen: true, ocr_type: "aliyun" });
  if (path.endsWith("/public/merchant-access"))
    return { close_keylogin: 0, user_refund: 1 };
  if (path.endsWith("/account/buyer-fees"))
    return {
      merchant_id: "1000",
      mode: 0,
      mode_feerate: "",
      configured: false,
      revision: "0",
      fingerprint: "a".repeat(64),
      can_update: true,
      partial_available: true,
    };
  if (path.endsWith("/account/bindings"))
    return {
      mobile: "",
      mobile_bound: false,
      sms_ready: false,
      third_party: [],
    };
  if (path.endsWith("/security/totp"))
    return { enabled: false, enrollable: true };
  if (path.endsWith("/account/settlement-schedule"))
    return {
      merchant_id: "1000",
      enabled: false,
      revision: "0",
      recipient_config_id: "0",
      recipient: {
        state: "configured",
        config_id: "2",
        type: "alipay",
        app_id: "",
        account_masked: "***@example.test",
        name_masked: "***",
      },
    };
  return accountSettingsReadFixture(path);
}
