import { beforeEach, describe, expect, it, vi } from "vitest";

const { API } = vi.hoisted(() => ({
  API: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock("./api", () => ({ default: API }));

import { expenseService, paymentMethodService, reportService } from "./index";

describe("critical service clients", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads reports through the report API", async () => {
    API.get.mockResolvedValue({ data: { data: { reports: [{ id: "r1" }] } } });

    await expect(reportService.mine()).resolves.toEqual([{ id: "r1" }]);
    expect(API.get).toHaveBeenCalledWith("/reports");
  });

  it("creates a payment method through the payment-method API", async () => {
    API.post.mockResolvedValue({
      data: { data: { method: { id: "pm1", label: "Cash" } } },
    });

    await expect(
      paymentMethodService.create({ type: "cash", label: "Cash", detail: "In person" }),
    ).resolves.toEqual({ id: "pm1", label: "Cash" });
    expect(API.post).toHaveBeenCalledWith("/payment-methods", {
      type: "cash",
      label: "Cash",
      detail: "In person",
    });
  });

  it("loads expense history through the history endpoint", async () => {
    API.get.mockResolvedValue({ data: { data: { history: [{ _id: "event1" }] } } });

    await expect(expenseService.history("expense1")).resolves.toEqual([{ _id: "event1" }]);
    expect(API.get).toHaveBeenCalledWith("/expenses/expense1/history");
  });
});
