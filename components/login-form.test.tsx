import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "./login-form";

const push = vi.fn();
const signInWithPassword = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { signInWithPassword } }),
}));

async function enviar() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("E-mail"), "pessoa@exemplo.com");
  await user.type(screen.getByLabelText("Senha"), "senha-de-teste");
  await user.click(screen.getByRole("button", { name: "Entrar" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    push.mockReset();
    signInWithPassword.mockReset();
  });

  it("mostra título, rótulos, botão e link em pt-BR, sem cadastro", () => {
    render(<LoginForm />);
    expect(screen.getByRole("heading", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toBeInTheDocument();
    expect(screen.getByLabelText("Senha")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Entrar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Esqueci a senha" })).toHaveAttribute(
      "href",
      "/auth/forgot-password",
    );
    expect(screen.queryByText(/cadastr/i)).not.toBeInTheDocument();
  });

  it("credencial inválida mostra texto fixo, sem a mensagem do Supabase", async () => {
    signInWithPassword.mockResolvedValue({
      error: { code: "invalid_credentials", message: "Invalid login credentials" },
    });
    render(<LoginForm />);
    await enviar();
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("E-mail ou senha incorretos.");
    expect(alerta).toHaveClass("text-destructive");
    expect(screen.queryByText(/Invalid login credentials/)).not.toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("outra falha mostra a mensagem genérica", async () => {
    signInWithPassword.mockRejectedValue(new Error("Failed to fetch"));
    render(<LoginForm />);
    await enviar();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível entrar agora. Tente de novo.",
    );
  });

  it("durante o envio o botão fica desabilitado e mostra Entrando...", async () => {
    signInWithPassword.mockReturnValue(new Promise(() => {}));
    render(<LoginForm />);
    await enviar();
    const botao = screen.getByRole("button", { name: "Entrando..." });
    expect(botao).toBeDisabled();
  });

  it("sucesso vai para o next validado", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    render(<LoginForm next="/nota/abc" />);
    await enviar();
    expect(push).toHaveBeenCalledWith("/nota/abc");
  });

  it("sucesso sem next, ou com next externo, vai para /", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    const { unmount } = render(<LoginForm />);
    await enviar();
    expect(push).toHaveBeenLastCalledWith("/");
    unmount();

    render(<LoginForm next="//evil.example" />);
    await enviar();
    expect(push).toHaveBeenLastCalledWith("/");
  });
});
