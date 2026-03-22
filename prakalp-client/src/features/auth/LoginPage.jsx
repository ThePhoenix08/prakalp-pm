import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { useLoginMutation } from "../../app/apiService";
import { setCredentials } from "./authSlice";
import { Button, Input, ErrorBanner } from "../../components/ui";
import styles from "./Auth.module.css";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading, error }] = useLoginMutation();

  const validate = () => {
    const e = {};
    if (!form.email) e.email = "Email is required";
    if (!form.password) e.password = "Password is required";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setErrors({});

    try {
      const result = await login(form).unwrap();

      const user = result?.data;
      const token = result?.token?.replace(/^Bearer\s+/, "");

      if (!token) throw new Error("Token missing");

      dispatch(
        setCredentials({
          token,
          user: user || { email: form.email },
        }),
      );

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Login failed", err);
    }
  };
  const serverError = error?.data?.message || error?.error;

  return (
    <div className={styles.authPage}>
      <div className={styles.authBg}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
      </div>

      <div className={styles.authCard}>
        <div className={styles.authLogo}>
          <div className={styles.logoMark}>P</div>
          <span className={styles.logoText}>rakalp</span>
        </div>

        <div className={styles.authHeader}>
          <h1 className={styles.authTitle}>Welcome back</h1>
          <p className={styles.authSubtitle}>Sign in to your workspace</p>
        </div>

        {serverError && <ErrorBanner message={serverError} />}

        <form onSubmit={handleSubmit} className={styles.form}>
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) =>
              setForm((f) => ({ ...f, password: e.target.value }))
            }
            error={errors.password}
            autoComplete="current-password"
          />
          <Button
            type="submit"
            loading={isLoading}
            className={styles.submitBtn}
          >
            Sign in
          </Button>
        </form>

        <p className={styles.authSwitch}>
          Don't have an account?{" "}
          <Link to="/register" className={styles.authLink}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
