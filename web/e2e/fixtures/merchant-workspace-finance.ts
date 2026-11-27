import { settlementListFixture } from "../../tests/fixtures/settlement-list";
import { transferListFixture } from "../../tests/fixtures/transfer-list";

const recipient = {
  state: "configured",
  config_id: "42",
  type: "alipay",
  app_id: "",
  account_masked: "***1234",
  name_masked: "***",
};
const funds = {
  settle_type: 0,
  available_money: "368.00",
  ledger_available_money: "368.00",
  today_blocked_money: "0.00",
};
const day = {
  realmoney: "66.50",
  getmoney: "66.10",
  refundmoney: "0.00",
  orderCount: "1",
  successCount: "1",
  successRate: "100.00",
};

export function merchantWorkspaceFinanceRead(path: string): unknown {
  switch (path.replace(/^\/console\/v1\/merchant\//, "")) {
    case "reports/provinces":
      return {
        items: [{ name: "广东省", money: "66.50", count: "1" }],
        total_money: "66.50",
        total_count: "1",
        unknown_money: "0.00",
        unknown_count: "0",
      };
    case "reports/daily":
      return {
        items: Array.from({ length: 7 }, (_, i) => ({
          ...day,
          day: `2026-11-${13 + i}`,
        })),
        summary: {
          ...day,
          day: "合计",
          realmoney: "465.50",
          getmoney: "462.70",
          orderCount: "7",
          successCount: "7",
        },
        total: 7,
      };
    case "workflows/settlement-recipient/allowed-types":
      return { settlement: ["alipay", "wxpay", "bank"], can_write: true };
    case "workflows/settlement-recipient":
      return { ...recipient, can_write: true };
    case "workflows/funds-availability":
      return funds;
    case "workflows/settlements":
      return {
        items: [{ ...settlementListFixture(), merchant_id: "1000" }],
        total: 1,
      };
    case "transfers":
      return {
        items: [transferListFixture({ merchant_id: "1000" })],
        total: 1,
      };
    case "transfers/capabilities":
      return {
        ...funds,
        platform_enabled: true,
        merchant_enabled: true,
        writes_enabled: true,
        channels: [{ id: "7", types: ["alipay"] }],
      };
    case "transfer-batches":
      return { items: [], total: 0, next_before_id: "0" };
    case "channel-sharing/channels":
      return {
        merchant_id: "1000",
        available: true,
        reason: "",
        channels: [
          {
            channel_id: "7",
            provider: "wxpay",
            product: "wxpay_v3_direct",
            methods: ["native"],
            receiver_types: ["MERCHANT_ID"],
          },
        ],
      };
    case "channel-sharing/receivers":
      return {
        items: [
          {
            id: "9",
            channel_id: "7",
            provider: "wxpay",
            type: "MERCHANT_ID",
            account_masked: "***1234",
            name_masked: "测***",
            state: "bound",
          },
        ],
        next_cursor: "0",
      };
    case "channel-sharing/rules/7":
      return {
        id: "15",
        revision: "1",
        enabled: true,
        minimum_amount: "0",
        methods: ["native"],
        items: [
          {
            receiver_id: "9",
            mode: "rate",
            rate_bps: "100",
            fixed_amount: "0",
          },
        ],
      };
    case "channel-sharing/orders":
      return { items: [], total: 0, limit: 20 };
    case "redpacks":
      return { items: [], open: true };
    default:
      return undefined;
  }
}
