
import React, { useState } from "react";
import { jsPDF } from "jspdf";
import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [activePage, setActivePage] = useState("Overview");
  const [expandedIssue, setExpandedIssue] = useState(null);

  const [scanHistory, setScanHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);

  // Scan website
  const handleScan = async () => {
    if (!url.trim()) {
      setError("Please enter a website URL.");
      return;
    }

    let websiteUrl;

    try {
      websiteUrl = new URL(url.trim());

      if (
        websiteUrl.protocol !== "http:" &&
        websiteUrl.protocol !== "https:"
      ) {
        throw new Error();
      }
    } catch {
      setError("Please enter a valid website URL.");
      return;
    }

    setLoading(true);
    setError("");
    setResults(null);
    setExpandedIssue(null);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/scan/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: websiteUrl.href }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to scan website.");
      }

      setResults(data);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Get scan history
  const loadScanHistory = async () => {
    setHistoryLoading(true);
    setHistoryError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/history/");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load scan history.");
      }

      setScanHistory(data);
    } catch (err) {
      setHistoryError(err.message || "Unable to connect to the server.");
    } finally {
      setHistoryLoading(false);
    }
  };

  // Navigate between pages
  const handleNavigation = (page) => {
    setActivePage(page);

    if (page === "Scan History" || page === "Reports") {
      setSelectedReport(null);
      loadScanHistory();
    }
  };

  // View saved scan
  const viewSavedScan = (scan) => {
    setResults(scan);
    setActivePage("Overview");
    setExpandedIssue(null);
  };

  // Download PDF report
  const downloadPdf = (scan) => {
    const pdf = new jsPDF();
    let y = 20;

    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 15;
    const pageWidth = pdf.internal.pageSize.getWidth();

    const addText = (text, size = 10, bold = false) => {
      pdf.setFontSize(size);
      pdf.setFont("helvetica", bold ? "bold" : "normal");

      const lines = pdf.splitTextToSize(
        String(text || "-"),
        pageWidth - margin * 2
      );

      if (y + lines.length * 6 > pageHeight - margin) {
        pdf.addPage();
        y = 20;
      }

      pdf.text(lines, margin, y);
      y += lines.length * 6 + 3;
    };

    addText("AccessAble - Accessibility Report", 18, true);
    addText(`Website: ${scan.url}`, 11, true);
    addText(`Scan ID: ${scan.scan_id || scan.id || "-"}`);
    addText(
      `Scan Date: ${
        scan.created_at
          ? new Date(scan.created_at).toLocaleString()
          : "-"
      }`
    );

    addText(`Accessibility Score: ${scan.accessibility_score}/100`, 13, true);
    addText(`Total Violations: ${scan.total_violations}`);
    addText(`Affected Elements: ${scan.total_affected_elements}`);
    addText(`Passed Rules: ${scan.total_passes}`);
    addText(`Incomplete Checks: ${scan.total_incomplete}`);

    addText(
      "Note: This is an indicative automated score, not an official WCAG compliance rating.",
      9
    );

    y += 5;
    addText("ACCESSIBILITY VIOLATIONS", 14, true);

    if (!scan.violations || scan.violations.length === 0) {
      addText("No accessibility violations found.");
    } else {
      scan.violations.forEach((issue, index) => {
        y += 3;

        addText(`${index + 1}. ${issue.help || issue.id}`, 11, true);
        addText(`Rule ID: ${issue.id}`);
        addText(`Impact: ${issue.impact}`);
        addText(`Description: ${issue.description}`);

        (issue.nodes || []).forEach((node, nodeIndex) => {
          addText(`Affected Element ${nodeIndex + 1}`, 10, true);
          addText(`Location: ${(node.target || []).join(", ")}`);
          addText(`HTML: ${node.html || "-"}`);
          addText(`Failure: ${node.failureSummary || "-"}`, 9);
        });
      });
    }

    pdf.save(`AccessAble-Report-${scan.scan_id || scan.id || "scan"}.pdf`);
  };

  // Calculate issue counts
  const violations = results?.violations || [];

  const criticalCount = violations.filter(
    (issue) => issue.impact === "critical"
  ).length;

  const seriousCount = violations.filter(
    (issue) => issue.impact === "serious"
  ).length;

  const moderateCount = violations.filter(
    (issue) => issue.impact === "moderate"
  ).length;

  const minorCount = violations.filter(
    (issue) => issue.impact === "minor"
  ).length;

  const score = results ? results.accessibility_score : 0;

  const scoreColor =
    score >= 70 ? "#22c55e" : score >= 50 ? "#eab308" : "#ef4444";

  const navigationItems = [
    { name: "Overview", icon: "▦" },
    { name: "Website Scanner", icon: "⌕" },
    { name: "Scan History", icon: "◷" },
    { name: "Reports", icon: "▤" },
  ];

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">A</div>
          <h2>
            Access<span>Able</span>
          </h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="sidebar-nav">
          {navigationItems.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${
                activePage === item.name ? "active" : ""
              }`}
              onClick={() => handleNavigation(item.name)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-dot"></span>
            Scanner Ready
          </div>
          <p>AccessAble v1.0</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <header className="top-header">
          <div>
            <h2>{activePage}</h2>
            <p>Website Accessibility Analysis Platform</p>
          </div>

          <div className="header-right">
            <span className="header-badge">● System Online</span>
            <div className="profile-icon">A</div>
          </div>
        </header>

        {/* Overview Page */}
        {activePage === "Overview" && (
          <>
            <section className="welcome-section">
              <div>
                <h1>Welcome to AccessAble 👋</h1>
                <p>
                  Analyze your website and make the web accessible to everyone.
                </p>
              </div>
            </section>

            {/* Scanner */}
            <section className="scanner-panel">
              <div className="section-heading">
                <div>
                  <h2>Website Accessibility Scanner</h2>
                  <p>
                    Enter a website URL to analyze its accessibility.
                  </p>
                </div>
                <span className="live-tag">LIVE SCANNER</span>
              </div>

              <div className="scanner">
                <input
                  type="text"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !loading) handleScan();
                  }}
                />

                <button onClick={handleScan} disabled={loading}>
                  {loading ? "Scanning..." : "↗ Scan Website"}
                </button>
              </div>

              {error && <p className="error-message">{error}</p>}

              {loading && (
                <p className="loading-message">
                  Scanning website. Please wait...
                </p>
              )}

              <div className="scanner-note">
                ✓ Automated accessibility testing powered by axe-core
              </div>
            </section>

            {/* Score */}
            <section className="stats-section">
              <div className="section-title">
                <h2>Accessibility Overview</h2>
                <span>Latest scan results</span>
              </div>

              {results && (
                <div className="accessibility-score-panel">
                  <div className="score-heading">
                    <div>
                      <p>Overall Accessibility Score</p>
                      <h2 style={{ color: scoreColor }}>{score}/100</h2>
                      <span style={{ color: scoreColor }}>
                        {score >= 90
                          ? "Excellent"
                          : score >= 70
                          ? "Good"
                          : score >= 50
                          ? "Needs Improvement"
                          : "Poor"}
                      </span>
                    </div>

                    <div
                      className="score-circle"
                      style={{
                        background: `conic-gradient(${scoreColor} ${
                          score * 3.6
                        }deg, #273449 0deg)`,
                      }}
                    >
                      <div className="score-circle-inner">
                        <strong>{score}%</strong>
                      </div>
                    </div>
                  </div>

                  <div className="score-progress">
                    <div
                      className="score-progress-fill"
                      style={{
                        width: `${score}%`,
                        background: scoreColor,
                      }}
                    ></div>
                  </div>

                  <p className="score-description">
                    This score is based on automated rules passed and failed.
                    It is not an official WCAG compliance rating.
                  </p>
                </div>
              )}

              {/* Statistics */}
              <div className="stats-grid">
                {[
                  {
                    label: "Total Violations",
                    value: results?.total_violations,
                    description: "Detected rule violations",
                    icon: "▤",
                    iconClass: "blue-icon",
                  },
                  {
                    label: "Critical Issues",
                    value: criticalCount,
                    description: "Highest severity",
                    icon: "!",
                    iconClass: "red-icon",
                  },
                  {
                    label: "Serious Issues",
                    value: seriousCount,
                    description: "High severity",
                    icon: "▲",
                    iconClass: "orange-icon",
                  },
                  {
                    label: "Moderate Issues",
                    value: moderateCount,
                    description: "Medium severity",
                    icon: "●",
                    iconClass: "yellow-icon",
                  },
                  {
                    label: "Minor Issues",
                    value: minorCount,
                    description: "Lower severity",
                    icon: "○",
                    iconClass: "blue-icon",
                  },
                  {
                    label: "Affected Elements",
                    value: results?.total_affected_elements,
                    description: "Elements requiring fixes",
                    icon: "⌘",
                    iconClass: "blue-icon",
                  },
                  {
                    label: "Passed Rules",
                    value: results?.total_passes,
                    description: "Accessibility rules passed",
                    icon: "✓",
                    iconClass: "blue-icon",
                  },
                  {
                    label: "Incomplete Checks",
                    value: results?.total_incomplete,
                    description: "Require manual review",
                    icon: "!",
                    iconClass: "orange-icon",
                  },
                ].map((item) => (
                  <div className="stat-card" key={item.label}>
                    <div className={`stat-icon ${item.iconClass}`}>
                      {item.icon}
                    </div>
                    <p>{item.label}</p>
                    <h2>{results ? item.value ?? 0 : "--"}</h2>
                    <span>{item.description}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Severity Distribution */}
            <section className="severity-panel">
              <div className="section-title">
                <h2>Issue Severity Distribution</h2>
                <span>Based on latest scan</span>
              </div>

              {results ? (
                <div className="severity-content">
                  {[
                    { name: "Critical", count: criticalCount, color: "#ef4444" },
                    { name: "Serious", count: seriousCount, color: "#f97316" },
                    { name: "Moderate", count: moderateCount, color: "#eab308" },
                    { name: "Minor", count: minorCount, color: "#22d3ee" },
                  ].map((item) => (
                    <div className="severity-row" key={item.name}>
                      <div className="severity-label">
                        <span>{item.name}</span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{
                            width: `${
                              results.total_violations > 0
                                ? (item.count / results.total_violations) * 100
                                : 0
                            }%`,
                            background: item.color,
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">◉</div>
                  <h3>No scan data available</h3>
                  <p>Scan a website to view accessibility results.</p>
                </div>
              )}
            </section>

            {/* Violation Results */}
            {results && (
              <section className="results">
                <div className="section-title">
                  <h2>Accessibility Scan Results</h2>
                  <span>{violations.length} violation rules found</span>
                </div>

                <p className="scanned-url">Website: {results.url}</p>

                <button
                  className="view-details-btn"
                  onClick={() => downloadPdf(results)}
                >
                  Download PDF Report
                </button>

                {violations.length === 0 ? (
                  <div className="no-issues">
                    <h3>No violations detected!</h3>
                    <p>axe-core did not find any accessibility violations.</p>
                  </div>
                ) : (
                  <div className="results-grid">
                    {violations.map((issue) => (
                      <div className="issue-card" key={issue.id}>
                        <div className="issue-top">
                          <span
                            className={`impact-badge ${issue.impact}`}
                          >
                            {issue.impact}
                          </span>

                          <span className="affected-count">
                            {issue.nodes?.length || 0} affected
                          </span>
                        </div>

                        <h3>{issue.help}</h3>
                        <p>{issue.description}</p>

                        <div className="issue-footer">
                          <span>Rule ID</span>
                          <strong>{issue.id}</strong>
                        </div>

                        <button
                          className="view-details-btn"
                          onClick={() =>
                            setExpandedIssue(
                              expandedIssue === issue.id ? null : issue.id
                            )
                          }
                        >
                          {expandedIssue === issue.id
                            ? "Hide Details ↑"
                            : "View Details ↓"}
                        </button>

                        {expandedIssue === issue.id && (
                          <div className="issue-details">
                            <h4>Accessibility Issue Details</h4>

                            <p>{issue.description}</p>

                            <h4>Affected HTML Elements</h4>

                            {issue.nodes?.map((node, index) => (
                              <div className="affected-element" key={index}>
                                <strong>Element {index + 1}</strong>

                                <p>
                                  <strong>Location:</strong>{" "}
                                  {node.target?.join(", ")}
                                </p>

                                <pre>{node.html}</pre>

                                <p>
                                  {node.failureSummary ||
                                    "No additional details available."}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            <footer className="dashboard-footer">
              AccessAble © 2026 | Making the Web Accessible to Everyone
            </footer>
          </>
        )}

        {/* Website Scanner Page */}
        {activePage === "Website Scanner" && (
          <section className="coming-soon">
            <div className="coming-icon">⌕</div>
            <h2>Website Scanner</h2>
            <p>Use the scanner on the Overview page to scan a website.</p>
            <button onClick={() => setActivePage("Overview")}>
              Go to Scanner
            </button>
          </section>
        )}

        {/* Scan History Page */}
        {activePage === "Scan History" && (
          <section className="results" style={{ marginTop: 24 }}>
            <div className="section-title">
              <h2>Previous Website Scans</h2>
              <span>{scanHistory.length} saved scans</span>
            </div>

            <button
              className="view-details-btn"
              onClick={loadScanHistory}
              disabled={historyLoading}
              style={{marginBottom: 20}}
            >
              {historyLoading ? "Loading..." : "Refresh History"}
            </button>

            {historyError && (
              <p className="error-message">{historyError}</p>
            )}

            {historyLoading ? (
              <div className="empty-state">
                <h3>Loading scan history...</h3>
              </div>
            ) : scanHistory.length === 0 ? (
              <div className="empty-state">
                <h3>No saved scans yet</h3>
                <p>Your completed scans will appear here.</p>
              </div>
            ) : (
              <div className="results-grid">
                {scanHistory.map((scan) => (
                  <div className="issue-card" key={scan.scan_id || scan.id}>
                    <h3>{scan.url}</h3>

                    <p>
                      Date:{" "}
                      {scan.created_at
                        ? new Date(scan.created_at).toLocaleString()
                        : "-"}
                    </p>

                    <p>Score: {scan.accessibility_score}/100</p>
                    <p>Violations: {scan.total_violations}</p>
                    <p>Affected Elements: {scan.total_affected_elements}</p>

                    <button
                      className="view-details-btn"
                      onClick={() => viewSavedScan(scan)}
                    >
                      View Scan
                    </button>

                    <button
                      className="view-details-btn"
                      onClick={() => downloadPdf(scan)}
                    >
                      Download PDF
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Reports Page */}
        {activePage === "Reports" && (
          <section className="results" style={{ marginTop: 24 }}>
            {!selectedReport ? (
              <>
                <div className="section-title">
                  <h2>Accessibility Reports</h2>
                  <span>{scanHistory.length} reports available</span>
                </div>

                <button
                  className="view-details-btn"
                  onClick={loadScanHistory}
                  disabled={historyLoading}
                  style={{ marginBottom:20}}
                >
                  {historyLoading ? "Loading..." : "Refresh Reports"}
                </button>

                {historyError && (
                  <p className="error-message">{historyError}</p>
                )}

                {historyLoading ? (
                  <div className="empty-state">
                    <h3>Loading reports...</h3>
                  </div>
                ) : scanHistory.length === 0 ? (
                  <div className="empty-state">
                    <h3>No reports available</h3>
                    <p>Scan a website to generate a report.</p>
                  </div>
                ) : (
                  <div className="results-grid">
                    {scanHistory.map((scan) => (
                      <div className="issue-card" key={scan.scan_id || scan.id}>
                        <h3>{scan.url}</h3>

                        <p>
                          Date:{" "}
                          {scan.created_at
                            ? new Date(scan.created_at).toLocaleString()
                            : "-"}
                        </p>

                        <p>Score: {scan.accessibility_score}/100</p>
                        <p>Violations: {scan.total_violations}</p>

                        <button
                          className="view-details-btn"
                          onClick={() => setSelectedReport(scan)}
                        >
                          View Report
                        </button>

                        <button
                          className="view-details-btn"
                          onClick={() => downloadPdf(scan)}
                        >
                          Download PDF
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="section-title">
                  <h2>Report Details</h2>
                  <button
                    className="view-details-btn"
                    onClick={() => setSelectedReport(null)}
                  >
                    Back to Reports
                  </button>
                </div>

                <div className="issue-card">
                  <h3>{selectedReport.url}</h3>
                  <p>Score: {selectedReport.accessibility_score}/100</p>
                  <p>Violations: {selectedReport.total_violations}</p>
                  <p>
                    Affected Elements: {selectedReport.total_affected_elements}
                  </p>
                  <p>Passed Rules: {selectedReport.total_passes}</p>
                  <p>Incomplete Checks: {selectedReport.total_incomplete}</p>
                </div>

                <h3 style={{ marginTop: 24 }}>Accessibility Violations</h3>

                {selectedReport.violations?.map((issue) => (
                  <div className="issue-card" key={issue.id}>
                    <span className={`impact-badge ${issue.impact}`}>
                      {issue.impact}
                    </span>

                    <h3>{issue.help}</h3>
                    <p>{issue.description}</p>

                    {issue.nodes?.map((node, index) => (
                      <div className="affected-element" key={index}>
                        <strong>Element {index + 1}</strong>
                        <p>{node.target?.join(", ")}</p>
                        <pre>{node.html}</pre>
                        <p>{node.failureSummary}</p>
                      </div>
                    ))}
                  </div>
                ))}

                <button
                  className="view-details-btn"
                  onClick={() => downloadPdf(selectedReport)}
                >
                  Download PDF Report
                </button>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
