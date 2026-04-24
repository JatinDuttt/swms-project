import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../utils/api";

const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];

function Dashboard({ user, onLogout }) {
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeUpdateId, setActiveUpdateId] = useState(null);

  const fetchReports = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/reports");
      setReports(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const updateStatus = async (id, status) => {
    setActiveUpdateId(id);

    try {
      await apiRequest(`/update-status/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status })
      });
      await fetchReports();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setActiveUpdateId(null);
    }
  };

  const filteredReports = reports.filter((report) => {
    const matchesSearch = [report.title, report.description, report.location]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || (report.status || "Pending") === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const summary = STATUS_OPTIONS.reduce(
    (totals, status) => {
      totals[status] = reports.filter(
        (report) => (report.status || "Pending") === status
      ).length;

      return totals;
    },
    { total: reports.length }
  );

  const canManageStatuses = user?.role === "admin" || user?.role === "worker";

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <div className="brand-pill">Operations Dashboard</div>
          <h1 className="page-title">Welcome back, {user?.name}</h1>
          <p className="page-copy">
            Role: {user?.role}. This dashboard now reacts to live API data instead of fixed content.
          </p>
        </div>
        <div className="page-actions">
          <Link className="secondary-button" to="/report">
            New report
          </Link>
          <button className="ghost-button" type="button" onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      <section className="hero-banner">
        <div className="hero-banner-grid">
          <div>
            <p className="section-kicker">Live City Overview</p>
            <h2>Track issues, spot bottlenecks, and move reports to resolution.</h2>
            <p>
              Search reports, monitor queue health, and keep workers aligned from one clean
              command view.
            </p>
          </div>
          <div className="hero-mini-card">
            <p className="section-kicker">Current Focus</p>
            <strong>{summary.Pending} open items need attention</strong>
            <p>
              Use filters to narrow down locations, then update report status as field work
              progresses.
            </p>
          </div>
        </div>
      </section>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total reports</span>
          <strong>{summary.total}</strong>
          <div className="stat-line" />
        </div>
        <div className="stat-card">
          <span>Pending</span>
          <strong>{summary.Pending}</strong>
          <div className="stat-line" />
        </div>
        <div className="stat-card">
          <span>In progress</span>
          <strong>{summary["In Progress"]}</strong>
          <div className="stat-line" />
        </div>
        <div className="stat-card">
          <span>Completed</span>
          <strong>{summary.Completed}</strong>
          <div className="stat-line" />
        </div>
      </div>

      <div className="page-panel filter-bar">
        <label className="field compact-field">
          <span>Search</span>
          <input
            placeholder="Search by title, description, or location"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </label>

        <label className="field compact-field">
          <span>Status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error ? <p className="message error">{error}</p> : null}

      {loading ? (
        <div className="empty-state">Loading reports...</div>
      ) : filteredReports.length === 0 ? (
        <div className="empty-state">No reports match the current filters.</div>
      ) : (
        <>
          <div className="feature-grid">
            <div className="feature-card">
              <h3>Search smarter</h3>
              <p>Quickly narrow reports by location, title, or issue details.</p>
            </div>
            <div className="feature-card">
              <h3>Status visibility</h3>
              <p>See whether work is pending, active, or completed at a glance.</p>
            </div>
            <div className="feature-card">
              <h3>Role-aware controls</h3>
              <p>Admins and workers can update progress without leaving the dashboard.</p>
            </div>
          </div>

          <div className="report-grid">
          {filteredReports.map((report) => {
            const currentStatus = report.status || "Pending";
            const statusClassName = currentStatus
              .toLowerCase()
              .replace(/\s+/g, "-");

            return (
              <article key={report.id} className="report-card">
                <div className="report-card-top">
                  <h3>{report.title}</h3>
                  <span className={`status-badge status-${statusClassName}`}>
                    {currentStatus}
                  </span>
                </div>

                <p>{report.description}</p>
                <div className="report-card-meta">
                  <p className="meta-line">
                    <strong>Location:</strong> {report.location}
                  </p>
                  <p className="status-note">Report #{report.id}</p>
                </div>

                {canManageStatuses ? (
                  <label className="field compact-field">
                    <span>Update status</span>
                    <select
                      value={currentStatus}
                      onChange={(event) => updateStatus(report.id, event.target.value)}
                      disabled={activeUpdateId === report.id}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>
                ) : (
                  <p className="meta-line">
                    Status updates are available for admins and workers.
                  </p>
                )}
              </article>
            );
          })}
          </div>
        </>
      )}
    </div>
  );
}

export default Dashboard;
