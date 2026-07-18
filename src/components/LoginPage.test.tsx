import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginPage } from "./LoginPage";

describe("LoginPage", () => {
  it("submits valid values and shows a success state", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<LoginPage onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("switch", { name: "Email me about updates" }));
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("status")).toHaveTextContent(/welcome/i);
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      fullName: "Ada Lovelace",
      email: "ada@example.com",
      notifications: true,
    });
  });

  it("shows a loading state on the button while submitting", async () => {
    const user = userEvent.setup();
    let resolveSubmit!: () => void;
    const onSubmit = vi.fn(
      () => new Promise<void>((resolve) => (resolveSubmit = resolve))
    );
    render(<LoginPage onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const pending = await screen.findByRole("button", { name: "Signing in…" });
    expect(pending).toBeDisabled();

    resolveSubmit();
    expect(await screen.findByRole("status")).toBeInTheDocument();
  });

  it.each([
    ["A", /at least 2 characters/i],
    ["Ada4Lovelace", /only contain letters and spaces/i],
    ["A".repeat(51), /50 characters or fewer/i],
  ])("rejects invalid name %j", async (name, message) => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginPage onSubmit={onSubmit} />);

    const nameInput = screen.getByLabelText("Full name");
    await user.type(nameInput, name);
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.click(screen.getByRole("button", { name: "Sign in" }));

    const error = await screen.findByText(message);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(nameInput).toHaveAttribute("aria-invalid", "true");
    expect(nameInput).toHaveAttribute("aria-describedby", error.id);
    expect(nameInput).toHaveFocus();
  });

  it.each(["not-an-email", "a@b", "a b@example.com", "a@example..com"])(
    "rejects invalid email %j",
    async (email) => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      render(<LoginPage onSubmit={onSubmit} />);

      const emailInput = screen.getByLabelText("Email");
      await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
      await user.type(emailInput, email);
      await user.click(screen.getByRole("button", { name: "Sign in" }));

      const error = await screen.findByText("Enter a valid email address.");
      expect(onSubmit).not.toHaveBeenCalled();
      expect(emailInput).toHaveAttribute("aria-invalid", "true");
      expect(emailInput).toHaveAttribute("aria-describedby", error.id);
      expect(emailInput).toHaveFocus();
    }
  );

  it("blocks submission of an empty form and focuses the first invalid field", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<LoginPage onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByText("Name is required.")).toBeInTheDocument();
    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Full name")).toHaveFocus();
  });

  it("only submits once on rapid double-click", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(
      () => new Promise<void>((resolve) => setTimeout(resolve, 50))
    );
    render(<LoginPage onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText("Full name"), "Ada Lovelace");
    await user.type(screen.getByLabelText("Email"), "ada@example.com");
    await user.dblClick(screen.getByRole("button", { name: "Sign in" }));

    expect(await screen.findByRole("status")).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("defaults the notification toggle to off", () => {
    render(<LoginPage />);
    expect(
      screen.getByRole("switch", { name: "Email me about updates" })
    ).not.toBeChecked();
  });
});
