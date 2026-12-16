import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForgotPasswordForm } from "./forgot-password-form";

const resetPasswordForEmail = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { resetPasswordForEmail } }),
}));

const MENSAGEM = "Se o e-mail estiver cadastrado, enviamos um link para redefinir a senha.";

async function enviar() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("E-mail"), "pessoa@exemplo.com");
  await user.click(screen.getByRole("button", { name: "Enviar link" }));
}

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    resetPasswordForEmail.mockReset();
  });

  it("o contêiner de status já existe vazio antes do envio", () => {
    render(<ForgotPasswordForm />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it.each([
    ["sucesso", () => resetPasswordForEmail.mockResolvedValue({ error: null })],
    [
      "erro devolvido",
      () => resetPasswordForEmail.mockResolvedValue({ error: { message: "User not found" } }),
    ],
    ["rejeição", () => resetPasswordForEmail.mockRejectedValue(new Error("Failed to fetch"))],
  ])("com %s mostra sempre a mesma mensagem", async (_caso, preparar) => {
    preparar();
    render(<ForgotPasswordForm />);
    await enviar();
    expect(await screen.findByRole("status")).toHaveTextContent(MENSAGEM);
    expect(screen.queryByText(/User not found|Failed to fetch/)).not.toBeInTheDocument();
  });

  it("o link do e-mail aponta para /auth/confirm com next=/auth/update-password", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<ForgotPasswordForm />);
    await enviar();
    expect(resetPasswordForEmail).toHaveBeenCalledTimes(1);
    const [email, opcoes] = resetPasswordForEmail.mock.calls[0];
    expect(email).toBe("pessoa@exemplo.com");
    expect(opcoes.redirectTo.endsWith("/auth/confirm?next=/auth/update-password")).toBe(true);
  });
});
