import subchannels from "../subchannel168b-fixture.json" with { type: "json" };
import policies from "../referral170-policies.json" with { type: "json" };

const merchantID = "1000";
const created = "2026-11-20T03:00:00Z";
const reference = "local-reference-" + "7".repeat(60);

export function merchantWorkspaceChannelsRead(
  path: string,
): unknown | undefined {
  switch (path.replace(/^\/console\/v1\/merchant/, "")) {
    case "/payment-subchannels":
      return {
        ...subchannels.merchant,
        items: subchannels.merchant.items.map((row) => ({
          ...row,
          merchant_id: merchantID,
        })),
      };
    case "/payment-subchannels/policy":
      return { ...subchannels.policy, merchant_id: merchantID };
    case "/referral/overview":
      return {
        invited_count: "1",
        issued_amount: "50",
        voided_amount: "0",
        recovery_pending_amount: "0",
        today_issued: "50",
        yesterday_issued: "0",
      };
    case "/referral/token":
      return {
        id: "0",
        merchant_id: merchantID,
        version: "0",
        enabled: false,
        masked: "",
      };
    case "/referral/current-policy":
      return { ...policies[0], merchant_id: merchantID };
    case "/referral/invitees":
      return {
        items: [
          {
            id: "1",
            invited_id: "1001",
            token_version: "1",
            created_at: created,
          },
        ],
        next_cursor: "",
      };
    case "/referral/rewards":
      return {
        items: [
          {
            id: "2",
            invited_id: "1001",
            amount: "50",
            state: "active",
            trade_no: "LOCAL-REWARD-1",
            created_at: created,
          },
        ],
        next_cursor: "",
      };
    case "/workflows/deposits":
      return {
        items: [
          {
            id: "43",
            action: "hold",
            amount: "12.00",
            external_no: reference,
            status: "succeeded",
            created_at: created,
          },
        ],
        total: 1,
        deposit_money: "12.00",
        deposit_min_money: "0.00",
        deposit_shortfall_money: "0.00",
        pending_release_money: "0.00",
        deposit_enabled: true,
        deposit_policy_available: true,
      };
    case "/workflows/memberships":
      return {
        items: [
          {
            id: "43",
            external_no: reference,
            group_name: "本地会员",
            price: "12.00",
            quantity: 1,
            permanent: true,
            created_at: created,
          },
        ],
        total: 1,
      };
    case "/membership-sales":
      return {
        items: [
          {
            id: "19",
            name: "本地会员",
            price_cents: "1200",
            duration_months: 1,
            permanent: false,
            description: "按月购买",
          },
        ],
        enabled: true,
        current: {
          my_group: "本地会员",
          my_gid: "19",
          endtime: "2027-04-01",
          can_renew: true,
        },
      };
    case "/workflows/recharges":
      return {
        items: [
          {
            id: "43",
            trade_no: reference,
            amount: "12.00",
            status: "pending",
            created_at: created,
          },
        ],
        total: 1,
      };
    default:
      return undefined;
  }
}
