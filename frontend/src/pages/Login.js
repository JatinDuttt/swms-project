import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";

function Login({ onLogin }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.email.trim() || !form.password.trim()) {
      setError("Enter both email and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await apiRequest("/login", {
        method: "POST",
        body: JSON.stringify(form)
      });

      onLogin(data.user);
      navigate("/dashboard");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-layout">
        <section className="auth-hero">
          <div className="hero-content">
            <div className="brand-pill">SWMS Portal</div>
            <h1 className="hero-title">A sharper control room for waste reporting.</h1>
            <p className="hero-copy">
              Monitor civic issues, route action faster, and keep everyone aligned with a
              cleaner city workflow.
            </p>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>24/7</strong>
                <span>issue visibility</span>
              </div>
              <div className="hero-metric">
                <strong>3 roles</strong>
                <span>citizen, worker, admin</span>
              </div>
              <div className="hero-metric">
                <strong>Live</strong>
                <span>status tracking</span>
              </div>
            </div>
          </div>

          <div className="hero-notes">
            <div className="hero-note">
              <div className="hero-icon">1</div>
              <div>
                <strong>Capture the issue</strong>
                <p>Citizens log location-based waste problems with enough context to act.</p>
              </div>
            </div>
            <div className="hero-note">
              <div className="hero-icon">2</div>
              <div>
                <strong>Coordinate response</strong>
                <p>Workers and admins update progress so the dashboard reflects reality.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-card">
          <div className="auth-card-inner">
            <div className="brand-pill">Login</div>
            <h1 className="auth-title">Sign in and continue</h1>
            <p className="auth-copy">
              Access your dashboard, submit new issues, and track cleanup progress in one
              place.
            </p>

            <form className="form-grid" onSubmit={handleSubmit}>
              <label className="field">
                <span>Email</span>
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                />
              </label>

              <label className="field">
                <span>Password</span>
                <input
                  name="password"
                  type="password"
                  placeholder="Enter password"
                  value={form.password}
                  onChange={handleChange}
                />
              </label>

              {error ? <p className="message error">{error}</p> : null}

              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Signing in..." : "Login"}
              </button>
            </form>

            <p className="muted-row">
              New here? <Link to="/">Create an account</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Login;
