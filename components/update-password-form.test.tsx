import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UpdatePasswordForm } from "./update-password-form";

const push = vi.fn();
const updateUser = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { updateUser } }),
}));

async function preencher(senha: string, confirmacao: string) {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Nova senha"), senha);
  await user.type(screen.getByLabelText("Confirmar senha"), confirmacao);
  await user.click(screen.getByRole("button", { name: "Salvar senha" }));
}

describe("UpdatePasswordForm", () => {
  beforeEach(() => {
    push.mockReset();
    updateUser.mockReset();
  });

  it("mostra os campos Nova senha e Confirmar senha", () => {
    render(<UpdatePasswordForm />);
    expect(screen.getByLabelText("Nova senha")).toBeInTheDocument();
    expect(screen.getByLabelText("Confirmar senha")).toBeInTheDocument();
  });

  it("senhas divergentes mostram o erro sem chamar o Supabase", async () => {
    render(<UpdatePasswordForm />);
    await preencher("senha-um", "senha-dois");
    expect(await screen.findByRole("alert")).toHaveTextContent("As senhas não conferem.");
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("falha do Supabase mostra texto fixo", async () => {
    updateUser.mockResolvedValue({ error: { message: "Password should be stronger" } });
    render(<UpdatePasswordForm />);
    await preencher("senha-igual", "senha-igual");
    const alerta = await screen.findByRole("alert");
    expect(alerta).toHaveTextContent("Não foi possível salvar a senha. Tente de novo.");
    expect(screen.queryByText(/stronger/)).not.toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("sucesso salva a senha e vai para /", async () => {
    updateUser.mockResolvedValue({ error: null });
    render(<UpdatePasswordForm />);
    await preencher("senha-igual", "senha-igual");
    expect(updateUser).toHaveBeenCalledWith({ password: "senha-igual" });
    expect(push).toHaveBeenCalledWith("/");
  });
});
