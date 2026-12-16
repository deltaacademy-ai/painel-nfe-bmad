import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";
import { LogoutButton } from "./logout-button";

const push = vi.fn();
const signOut = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { signOut } }),
}));

it("Sair encerra a sessão e depois vai para /auth/login", async () => {
  signOut.mockResolvedValue({ error: null });
  render(<LogoutButton />);
  await userEvent.setup().click(screen.getByRole("button", { name: "Sair" }));
  expect(signOut).toHaveBeenCalledTimes(1);
  expect(push).toHaveBeenCalledWith("/auth/login");
  expect(signOut.mock.invocationCallOrder[0]).toBeLessThan(push.mock.invocationCallOrder[0]);
});
