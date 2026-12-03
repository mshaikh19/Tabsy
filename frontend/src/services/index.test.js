import { beforeEach, describe, expect, it, vi } from "vitest";

const { API, getStoredUser, setStoredUser, setToken } = vi.hoisted(() => ({
  API: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  getStoredUser: vi.fn(),
  setStoredUser: vi.fn(),
  setToken: vi.fn(),
}));

vi.mock("./api", () => ({
  default: API,
  API_BASE_URL: "http://localhost/api/v1",
  getStoredUser,
  setStoredUser,
  setToken,
}));

import { expenseService, paymentMethodService, reportService } from "./index";
import { authService } from "./auth.service";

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

  it("submits a password change through the authenticated auth API", async () => {
    API.post.mockResolvedValue({ data: { status: "success" } });
    const payload = { currentPassword: "old-password", newPassword: "new-password" };

    await expect(authService.changePassword(payload)).resolves.toEqual({ status: "success" });
    expect(API.post).toHaveBeenCalledWith("/auth/change-password", payload);
  });

  it("requests and submits an email password reset through the auth API", async () => {
    API.post
      .mockResolvedValueOnce({
        data: {
          data: { message: "If an account exists, a password reset link has been sent." },
        },
      })
      .mockResolvedValueOnce({ data: { status: "success" } });

    await expect(authService.forgotPassword("person@example.com")).resolves.toEqual({
      message: "If an account exists, a password reset link has been sent.",
    });
    expect(API.post).toHaveBeenNthCalledWith(1, "/auth/forgot-password", {
      destination: "person@example.com",
    });

    await expect(authService.resetPassword("reset-token", "new-password")).resolves.toEqual({
      status: "success",
    });
    expect(API.post).toHaveBeenNthCalledWith(2, "/auth/reset-password", {
      token: "reset-token",
      newPassword: "new-password",
    });
  });
});
