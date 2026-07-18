import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import "./LoginPage.css";

// WHATWG HTML5 email pattern (a practical RFC 5322 subset), tightened to
// require a dotted domain so bare hosts like "a@b" are rejected.
const EMAIL_PATTERN =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

const loginSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Name is required.")
    .min(2, "Name must be at least 2 characters.")
    .max(50, "Name must be 50 characters or fewer.")
    .regex(/^[A-Za-z ]+$/, "Name may only contain letters and spaces."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .regex(EMAIL_PATTERN, "Enter a valid email address."),
  notifications: z.boolean().default(false),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export interface LoginPageProps {
  /** Called with validated values on submit. Defaults to a simulated request. */
  onSubmit?: (values: LoginFormValues) => Promise<void> | void;
}

export function LoginPage({ onSubmit }: LoginPageProps) {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { fullName: "", email: "", notifications: false },
  });

  // The disabled button covers most cases, but a second click can land
  // before React re-renders; this ref closes that window.
  const inFlight = useRef(false);
  const submit = handleSubmit(async (values) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      if (onSubmit) {
        await onSubmit(values);
      } else {
        await new Promise((resolve) => setTimeout(resolve, 800));
      }
      setSubmitted(true);
    } finally {
      inFlight.current = false;
    }
  });

  if (submitted) {
    return (
      <main className="login-page">
        <p className="login-success" role="status">
          You&rsquo;re signed in. Welcome!
        </p>
      </main>
    );
  }

  return (
    <main className="login-page">
      <h1>Sign in</h1>
      <form onSubmit={submit} noValidate>
        <div className="form-field">
          <label htmlFor="login-fullName">Full name</label>
          <input
            id="login-fullName"
            type="text"
            autoComplete="name"
            aria-invalid={errors.fullName ? "true" : undefined}
            aria-describedby={errors.fullName ? "login-fullName-error" : undefined}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p id="login-fullName-error" className="form-error">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-invalid={errors.email ? "true" : undefined}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            {...register("email")}
          />
          {errors.email && (
            <p id="login-email-error" className="form-error">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="form-field form-field--toggle">
          <input
            id="login-notifications"
            type="checkbox"
            role="switch"
            {...register("notifications")}
          />
          <label htmlFor="login-notifications">Email me about updates</label>
        </div>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}

export default LoginPage;
