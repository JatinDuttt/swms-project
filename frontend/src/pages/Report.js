import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api";

function Report({ user }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    location: ""
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setError("");
    setSuccess("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim() || !form.description.trim() || !form.location.trim()) {
      setError("Add a title, description, and location before submitting.");
      return;
    }

    setIsSubmitting(true);

    try {
      const data = await apiRequest("/report", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setSuccess(data.message);
      setForm({
        title: "",
        description: "",
        location: ""
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="brand-pill">Issue Reporting</div>
          <h1 className="page-title">Submit a new waste report</h1>
          <p className="page-copy">
            Logged in as {user?.name} ({user?.role}). Share enough detail so the cleanup team can act quickly.
          </p>
        </div>
        <div className="page-actions">
          <Link className="secondary-button" to="/dashboard">
            Back to dashboard
          </Link>
        </div>
      </div>

      <div className="page-grid">
        <aside className="page-panel sticky-panel">
          <p className="section-kicker">Before You Submit</p>
          <h2>Send a report that the cleanup team can act on immediately.</h2>
          <p className="page-copy">
            Better detail means better routing. Mention what happened, where it is, and how
            urgent it feels on the ground.
          </p>

          <div className="check-list">
            <div className="check-item">
              <div className="check-dot" />
              <div>
                <strong>Keep the title short</strong>
                <p className="meta-line">Example: Overflowing waste near bus stop.</p>
              </div>
            </div>
            <div className="check-item">
              <div className="check-dot" />
              <div>
                <strong>Add useful context</strong>
                <p className="meta-line">Describe size, smell, traffic impact, or repeat incidents.</p>
              </div>
            </div>
            <div className="check-item">
              <div className="check-dot" />
              <div>
                <strong>Be specific with location</strong>
                <p className="meta-line">Include area, road, ward, landmark, or market name.</p>
              </div>
            </div>
          </div>
        </aside>

        <div className="page-panel">
          <p className="section-kicker">Report Details</p>
          <form className="form-grid" onSubmit={handleSubmit}>
            <label className="field">
              <span>Report title</span>
              <input
                name="title"
                placeholder="Overflowing bin near market"
                value={form.title}
                onChange={handleChange}
              />
            </label>

            <label className="field">
              <span>Description</span>
              <textarea
                name="description"
                placeholder="Describe the issue, size, and urgency"
                rows="6"
                value={form.description}
                onChange={handleChange}
              />
            </label>

            <label className="field">
              <span>Location</span>
              <input
                name="location"
                placeholder="Ward 4, Main Road"
                value={form.location}
                onChange={handleChange}
              />
            </label>

            {error ? <p className="message error">{error}</p> : null}
            {success ? <p className="message success">{success}</p> : null}

            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit report"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Report;
