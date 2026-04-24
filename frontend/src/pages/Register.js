import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../utils/api";

function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "citizen"
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setError("");
    setSuccess("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError("Fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await apiRequest("/register", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setSuccess(data.message);
      setForm({
        name: "",
        email: "",
        password: "",
        role: "citizen"
      });
      window.setTimeout(() => navigate("/login"), 800);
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
            <div className="brand-pill">Smart Waste System</div>
            <h1 className="hero-title">Build a cleaner city with faster reporting.</h1>
            <p className="hero-copy">
              Join the workflow that connects residents, field teams, and decision makers
              in a single responsive system.
            </p>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>Simple</strong>
                <span>signup process</span>
              </div>
              <div className="hero-metric">
                <strong>Clear</strong>
                <span>role-based access</span>
              </div>
              <div className="hero-metric">
                <strong>Action</strong>
                <span>from report to resolution</span>
              </div>
            </div>
          </div>

          <div className="hero-notes">
            <div className="hero-note">
              <div className="hero-icon">A</div>
              <div>
                <strong>Citizens</strong>
                <p>Report overflowing bins, roadside dumping, and area-level cleanliness issues.</p>
              </div>
            </div>
            <div className="hero-note">
              <div className="hero-icon">B</div>
              <div>
                <strong>Teams</strong>
                <p>Track requests in one place and move reports from pending to completed.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="auth-card">
          <div className="auth-card-inner">
            <div className="brand-pill">Register</div>
            <h1 className="auth-title">Create your account</h1>
            <p className="auth-copy">
              Choose your role and get into the reporting system with a cleaner, more guided
              entry point.
            </p>

            <form className="form-grid" onSubmit={handleSubmit}>
              <label className="field">
                <span>Name</span>
                <input
                  name="name"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange}
                />
              </label>

              <div className="grid-2">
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
                  <span>Role</span>
                  <select name="role" value={form.role} onChange={handleChange}>
                    <option value="citizen">Citizen</option>
                    <option value="admin">Admin</option>
                    <option value="worker">Worker</option>
                  </select>
                </label>
              </div>

              <label className="field">
                <span>Password</span>
                <input
                  name="password"
                  type="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                />
              </label>

              {error ? <p className="message error">{error}</p> : null}
              {success ? <p className="message success">{success}</p> : null}

              <button className="primary-button" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Creating account..." : "Register"}
              </button>
            </form>

            <p className="muted-row">
              Already registered? <Link to="/login">Go to login</Link>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default Register;
