import { expect, test } from "@playwright/test";

test("merchant can write a multiline reply and enter a refund amount without completing the complaint", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const requests: string[] = [];
  const complaint = {
    id: "19",
    trade_no: "mock-order",
    status: "open",
    pay_type: "alipay",
    subject: "本地模拟投诉",
  };
  await page.route("**/console/v1/**", (route) => {
    const request = route.request(),
      path = new URL(request.url()).pathname;
    if (request.method() !== "GET") requests.push(path);
    const data = path.endsWith("/session")
      ? { user: { id: "1000", role: "merchant" }, csrf_token: "local" }
      : path.endsWith("/complaints133/19")
        ? { ...complaint, negotiation: [], images: [] }
        : path.endsWith("/complaints133")
          ? { items: [complaint], total: 1 }
          : {};
    return route.fulfill({ json: { code: 0, data } });
  });
  await page.goto("/merchant/complain");
  await page.getByRole("button", { name: "处理投诉", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "处理投诉" });
  const reply = dialog.getByRole("textbox", { name: "回复内容" });
  await reply.fill("第一行");
  await reply.press("Enter");
  await reply.pressSequentially("reply");
  await expect(reply).toHaveValue("第一行\nreply");
  await dialog.getByRole("button", { name: "已与用户协商一致" }).click();
  await expect(reply).toBeFocused();
  await expect(reply).toHaveValue("第一行\nreply已与用户协商一致");
  const amount = dialog.getByRole("textbox", { name: "退款金额" });
  await amount.fill("1.00");
  await amount.press("Enter");
  await expect(dialog).toBeVisible();
  expect(requests).toEqual([]);
  await dialog.getByRole("button", { name: "回复用户", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText(
    "已通过渠道回复投诉人",
  );
  expect(requests).toEqual([
    "/console/v1/merchant/complaints/19/provider-reply",
  ]);
});
