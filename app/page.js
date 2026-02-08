"use client";
import { useState, useEffect, useRef } from "react";

// ─── Color tokens & theme ───────────────────────────────────────
const T = {
  bg: "#0B0E11",
  surface: "#12161C",
  surfaceHover: "#1A1F27",
  card: "#161B23",
  cardBorder: "#1E2530",
  accent: "#3B82F6",
  accentMuted: "rgba(59,130,246,0.12)",
  accentText: "#60A5FA",
  red: "#EF4444",
  redMuted: "rgba(239,68,68,0.12)",
  orange: "#F59E0B",
  orangeMuted: "rgba(245,158,11,0.12)",
  green: "#22C55E",
  greenMuted: "rgba(34,197,94,0.12)",
  purple: "#A855F7",
  purpleMuted: "rgba(168,85,247,0.12)",
  text: "#E2E8F0",
  textSecondary: "#8B95A5",
  textMuted: "#4A5568",
  border: "#1E2530",
};

// ─── Mock data ──────────────────────────────────────────────────
const TRACKED_COMPANIES = [
  { name: "Salesforce", ticker: "CRM", color: "#00A1E0" },
  { name: "ServiceNow", ticker: "NOW", color: "#81B5A1" },
  { name: "Datadog", ticker: "DDOG", color: "#632CA6" },
  { name: "Snowflake", ticker: "SNOW", color: "#29B5E8" },
  { name: "Palantir", ticker: "PLTR", color: "#1D1D1D" },
  { name: "CrowdStrike", ticker: "CRWD", color: "#E01F27" },
  { name: "MongoDB", ticker: "MDB", color: "#00ED64" },
  { name: "Confluent", ticker: "CFLT", color: "#173361" },
  { name: "HubSpot", ticker: "HUBS", color: "#FF5C35" },
  { name: "Cloudflare", ticker: "NET", color: "#F48120" },
];

const SIGNAL_TYPES = {
  competitive_threat: { label: "Competitive Threat", color: T.red, bg: T.redMuted, icon: "⚔️" },
  llm_disruption: { label: "LLM / AI Disruption", color: T.orange, bg: T.orangeMuted, icon: "🤖" },
  viral_discourse: { label: "Viral Discourse", color: T.purple, bg: T.purpleMuted, icon: "🔥" },
  product_launch: { label: "Product Launch", color: T.accent, bg: T.accentMuted, icon: "🚀" },
  sentiment_shift: { label: "Sentiment Shift", color: T.green, bg: T.greenMuted, icon: "📊" },
};

const MOCK_ALERTS = [
  {
    id: 1,
    timestamp: "2026-02-07T08:12:00Z",
    signalType: "competitive_threat",
    severity: "high",
    title: "New startup 'Nexus AI' raises $80M Series B to compete with ServiceNow's ITSM",
    summary: "Y Combinator-backed startup Nexus AI announced an $80M Series B led by a16z. Their AI-native IT service management platform claims 10x faster ticket resolution than ServiceNow. Multiple X threads gaining traction with enterprise IT buyers expressing interest.",
    companies: ["NOW"],
    sources: [
      { platform: "x", author: "@levie", engagement: "2.4K likes, 412 retweets", url: "#" },
      { platform: "reddit", subreddit: "r/ITManagers", upvotes: 847, comments: 234, url: "#" },
      { platform: "hackernews", points: 312, comments: 189, url: "#" },
    ],
    keyQuotes: [
      '"Just demoed Nexus AI — this is what ServiceNow should have built 5 years ago" — @enterprise_cto (14K followers)',
      '"We\'re moving our entire ITSM stack to Nexus. 60% cost reduction." — r/ITManagers top comment',
    ],
  },
  {
    id: 2,
    timestamp: "2026-02-07T07:45:00Z",
    signalType: "llm_disruption",
    severity: "high",
    title: "Anthropic launches 'Claude for Enterprise Analytics' — direct Datadog/Splunk competitor",
    summary: "Anthropic announced Claude Enterprise Analytics, an AI-native observability platform that uses Claude to automatically detect, diagnose, and resolve infrastructure issues. Priced at 70% below Datadog. Significant social media reaction from DevOps community.",
    companies: ["DDOG"],
    sources: [
      { platform: "x", author: "@AnthropicAI", engagement: "8.1K likes, 2.1K retweets", url: "#" },
      { platform: "reddit", subreddit: "r/devops", upvotes: 2103, comments: 567, url: "#" },
      { platform: "hackernews", points: 891, comments: 423, url: "#" },
    ],
    keyQuotes: [
      '"This could genuinely be the beginning of the end for $300K+ Datadog bills" — HN top comment',
      '"Tested the beta for 2 weeks. It caught 3 issues our DD monitors missed." — r/devops',
    ],
  },
  {
    id: 3,
    timestamp: "2026-02-07T06:30:00Z",
    signalType: "viral_discourse",
    severity: "medium",
    title: "Viral thread: 'CrowdStrike is losing enterprise deals to Wiz + AI-native startups'",
    summary: "A former CrowdStrike enterprise AE posted a detailed thread about losing 4 major deals in Q4 to Wiz and two AI-native security startups. Thread has gone viral with multiple CISOs confirming similar experiences. Sentiment notably negative.",
    companies: ["CRWD"],
    sources: [
      { platform: "x", author: "@ex_crwd_ae", engagement: "5.7K likes, 1.8K retweets", url: "#" },
      { platform: "reddit", subreddit: "r/cybersecurity", upvotes: 1456, comments: 389, url: "#" },
    ],
    keyQuotes: [
      '"After the July incident, trust never fully recovered. And now the AI-native alternatives are genuinely better." — thread author',
      '"We switched from CRWD to Wiz + a small AI startup. Saving $200K/yr with better coverage." — r/cybersecurity',
    ],
  },
  {
    id: 4,
    timestamp: "2026-02-07T05:15:00Z",
    signalType: "product_launch",
    severity: "medium",
    title: "OpenAI launches 'Operator for Salesforce' — automated CRM workflows",
    summary: "OpenAI's new Operator integration with Salesforce automates common CRM tasks like lead scoring, pipeline management, and report generation. Early users report 80% reduction in manual CRM work. Some questioning whether this helps or hurts Salesforce long-term.",
    companies: ["CRM"],
    sources: [
      { platform: "x", author: "@OpenAI", engagement: "12K likes, 3.4K retweets", url: "#" },
      { platform: "reddit", subreddit: "r/salesforce", upvotes: 923, comments: 312, url: "#" },
    ],
    keyQuotes: [
      '"If AI does 80% of CRM work, why am I paying Salesforce $300/seat?" — viral reply',
    ],
  },
  {
    id: 5,
    timestamp: "2026-02-07T04:00:00Z",
    signalType: "sentiment_shift",
    severity: "low",
    title: "Growing positive sentiment around MongoDB's new vector search capabilities",
    summary: "Multiple developer communities praising MongoDB's latest Atlas Vector Search updates. Developers comparing favorably to Pinecone and noting it simplifies their stack. Steady increase in positive mentions over past 72 hours.",
    companies: ["MDB"],
    sources: [
      { platform: "reddit", subreddit: "r/mongodb", upvotes: 456, comments: 89, url: "#" },
      { platform: "hackernews", points: 178, comments: 67, url: "#" },
    ],
    keyQuotes: [
      '"MongoDB Atlas Vector Search just eliminated our need for a separate vector DB. One less vendor to manage." — HN',
    ],
  },
  {
    id: 6,
    timestamp: "2026-02-06T22:00:00Z",
    signalType: "competitive_threat",
    severity: "medium",
    title: "Cloudflare R2 + Workers AI gaining rapid adoption, threatening cloud incumbents",
    summary: "Series of posts showing developers migrating from AWS to Cloudflare's integrated compute + AI stack. Cost comparisons going viral showing 5-10x savings for certain workloads.",
    companies: ["NET"],
    sources: [
      { platform: "x", author: "@eastdakota", engagement: "3.2K likes, 890 retweets", url: "#" },
      { platform: "reddit", subreddit: "r/webdev", upvotes: 1234, comments: 278, url: "#" },
    ],
    keyQuotes: [
      '"Moved our entire inference pipeline to Cloudflare Workers AI. Went from $4K/mo to $400/mo." — r/webdev',
    ],
  },
];

const DIGEST_EMAILS = [
  { time: "7:00 AM", label: "Morning Brief", status: "sent", alerts: 3 },
  { time: "12:00 PM", label: "Midday Update", status: "pending", alerts: 0 },
  { time: "5:00 PM", label: "End of Day", status: "pending", alerts: 0 },
];

// ─── Components ─────────────────────────────────────────────────

function Badge({ children, color, bg }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "3px 10px", borderRadius: 6, fontSize: 11, fontWeight: 600,
      color, backgroundColor: bg, letterSpacing: "0.02em",
    }}>
      {children}
    </span>
  );
}

function SeverityDot({ severity }) {
  const colors = { high: T.red, medium: T.orange, low: T.textMuted };
  return (
    <span style={{
      width: 8, height: 8, borderRadius: "50%",
      backgroundColor: colors[severity] || T.textMuted,
      display: "inline-block", flexShrink: 0,
      boxShadow: severity === "high" ? `0 0 8px ${colors.high}40` : "none",
    }} />
  );
}

function SourcePill({ source }) {
  const icons = { x: "𝕏", reddit: "↑", hackernews: "▲" };
  const labels = {
    x: source.engagement,
    reddit: `${source.subreddit} · ${source.upvotes} pts`,
    hackernews: `HN · ${source.points} pts`,
  };
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      padding: "4px 10px", borderRadius: 6, fontSize: 11,
      backgroundColor: T.surfaceHover, color: T.textSecondary,
      border: `1px solid ${T.border}`,
    }}>
      <span style={{ fontSize: 12 }}>{icons[source.platform]}</span>
      {labels[source.platform]}
    </span>
  );
}

function AlertCard({ alert, isExpanded, onToggle }) {
  const signal = SIGNAL_TYPES[alert.signalType];
  const companies = TRACKED_COMPANIES.filter(c => alert.companies.includes(c.ticker));
  const timeAgo = getTimeAgo(alert.timestamp);

  return (
    <div
      onClick={onToggle}
      style={{
        backgroundColor: T.card,
        border: `1px solid ${alert.severity === "high" ? `${T.red}30` : T.cardBorder}`,
        borderRadius: 12,
        padding: "18px 20px",
        cursor: "pointer",
        transition: "all 0.2s ease",
        borderLeft: `3px solid ${signal.color}`,
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
        <SeverityDot severity={alert.severity} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 6 }}>
            <Badge color={signal.color} bg={signal.bg}>
              {signal.icon} {signal.label}
            </Badge>
            {companies.map(c => (
              <Badge key={c.ticker} color={T.text} bg={T.surfaceHover}>
                ${c.ticker}
              </Badge>
            ))}
            <span style={{ fontSize: 11, color: T.textMuted, marginLeft: "auto", whiteSpace: "nowrap" }}>
              {timeAgo}
            </span>
          </div>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: T.text, lineHeight: 1.45 }}>
            {alert.title}
          </h3>

          {isExpanded && (
            <div style={{ marginTop: 14 }}>
              <p style={{ margin: "0 0 14px", fontSize: 13, color: T.textSecondary, lineHeight: 1.6 }}>
                {alert.summary}
              </p>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                {alert.sources.map((s, i) => <SourcePill key={i} source={s} />)}
              </div>

              {alert.keyQuotes.length > 0 && (
                <div style={{
                  backgroundColor: T.bg, borderRadius: 8, padding: 14,
                  borderLeft: `2px solid ${T.textMuted}`,
                }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: T.textMuted, marginBottom: 8, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                    Key Quotes
                  </div>
                  {alert.keyQuotes.map((q, i) => (
                    <p key={i} style={{
                      margin: i === 0 ? 0 : "8px 0 0",
                      fontSize: 12, color: T.textSecondary, lineHeight: 1.5,
                      fontStyle: "italic",
                    }}>
                      {q}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DigestSchedule() {
  return (
    <div style={{
      backgroundColor: T.card, border: `1px solid ${T.cardBorder}`,
      borderRadius: 12, padding: 18,
    }}>
      <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: T.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        Daily Digest Schedule
      </h3>
      {DIGEST_EMAILS.map((d, i) => (
        <div key={i} style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: "10px 0",
          borderTop: i > 0 ? `1px solid ${T.border}` : "none",
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: "50%",
            backgroundColor: d.status === "sent" ? T.green : T.textMuted,
          }} />
          <span style={{ fontSize: 13, color: T.text, fontWeight: 600, width: 70 }}>{d.time}</span>
          <span style={{ fontSize: 13, color: T.textSecondary, flex: 1 }}>{d.label}</span>
          {d.status === "sent" ? (
            <Badge color={T.green} bg={T.greenMuted}>{d.alerts} alerts</Badge>
          ) : (
            <span style={{ fontSize: 11, color: T.textMuted }}>Scheduled</span>
          )}
        </div>
      ))}
    </div>
  );
}

function CompanyWatchlist({ companies, onAdd, onRemove }) {
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTicker, setNewTicker] = useState("");

  const handleAdd = () => {
    const name = newName.trim();
    const ticker = newTicker.trim().toUpperCase();
    if (!name || !ticker) return;
    const colors = ["#E01F27","#00A1E0","#632CA6","#F48120","#22C55E","#FF5C35","#29B5E8","#A855F7"];
    const color = colors[companies.length % colors.length];
    onAdd({ name, ticker, color });
    setNewName("");
    setNewTicker("");
    setShowForm(false);
  };

  return (
    <div style={{
      backgroundColor: T.card, border: `1px solid ${T.cardBorder}`,
      borderRadius: 12, padding: 18,
    }}>
      <h3 style={{ margin: "0 0 14px", fontSize: 13, fontWeight: 700, color: T.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" }}>
        Watchlist
      </h3>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
        {companies.map(c => (
          <span key={c.ticker} style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "6px 12px", borderRadius: 8, fontSize: 12,
            backgroundColor: T.surfaceHover, color: T.text,
            border: `1px solid ${T.border}`,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: c.color }} />
            <span style={{ fontWeight: 600 }}>${c.ticker}</span>
            <span style={{ color: T.textMuted }}>{c.name}</span>
            <span
              onClick={() => onRemove(c.ticker)}
              style={{ marginLeft: 4, color: T.textMuted, cursor: "pointer", fontSize: 14, lineHeight: 1 }}
              title="Remove"
            >
              x
            </span>
          </span>
        ))}
        <span
          onClick={() => setShowForm(true)}
          style={{
            display: showForm ? "none" : "inline-flex", alignItems: "center",
            padding: "6px 12px", borderRadius: 8, fontSize: 12,
            backgroundColor: T.accentMuted, color: T.accentText,
            border: `1px dashed ${T.accent}40`, cursor: "pointer",
          }}
        >
          + Add company
        </span>
      </div>

      {showForm && (
        <div style={{
          marginTop: 12, padding: 14, borderRadius: 8,
          backgroundColor: T.bg, border: `1px solid ${T.border}`,
          display: "flex", flexDirection: "column", gap: 8,
        }}>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type="text"
              placeholder="Ticker (e.g. MSFT)"
              value={newTicker}
              onChange={e => setNewTicker(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAdd()}
              style={{
                flex: 1, padding: "8px 12px", borderRadius: 6, fontSize: 12,
                backgroundColor: T.surface, color: T.text,
                border: `1px solid ${T.border}`, outline: "none",
                fontFamily: "inherit",
              }}
            />
            <input
              type="text"
              placeholder="Company name"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAdd()}
              style={{
                flex: 2, padding: "8px 12px", borderRadius: 6, fontSize: 12,
                backgroundColor: T.surface, color: T.text,
                border: `1px solid ${T.border}`, outline: "none",
                fontFamily: "inherit",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button
              onClick={() => { setShowForm(false); setNewName(""); setNewTicker(""); }}
              style={{
                padding: "6px 14px", borderRadius: 6, fontSize: 12,
                backgroundColor: "transparent", color: T.textMuted,
                border: `1px solid ${T.border}`, cursor: "pointer", fontFamily: "inherit",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              style={{
                padding: "6px 14px", borderRadius: 6, fontSize: 12, fontWeight: 600,
                backgroundColor: T.accent, color: "#fff",
                border: "none", cursor: "pointer", fontFamily: "inherit",
              }}
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SignalFilters({ activeFilters, onToggle }) {
  return (
    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
      {Object.entries(SIGNAL_TYPES).map(([key, val]) => {
        const active = activeFilters.includes(key);
        return (
          <button
            key={key}
            onClick={() => onToggle(key)}
            style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 500,
              backgroundColor: active ? val.bg : T.surfaceHover,
              color: active ? val.color : T.textMuted,
              border: `1px solid ${active ? `${val.color}40` : T.border}`,
              cursor: "pointer", transition: "all 0.15s ease",
            }}
          >
            {val.icon} {val.label}
          </button>
        );
      })}
    </div>
  );
}

function StatsBar({ companyCount }) {
  const stats = [
    { label: "Alerts Today", value: "6", change: "+2 vs avg" },
    { label: "High Severity", value: "2", change: "Action needed" },
    { label: "Sources Monitored", value: "847", change: "X, Reddit, HN" },
    { label: "Companies Tracked", value: String(companyCount), change: "Active" },
  ];
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
      {stats.map((s, i) => (
        <div key={i} style={{
          backgroundColor: T.card, border: `1px solid ${T.cardBorder}`,
          borderRadius: 12, padding: "16px 18px",
        }}>
          <div style={{ fontSize: 11, color: T.textMuted, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 6 }}>
            {s.label}
          </div>
          <div style={{ fontSize: 28, fontWeight: 700, color: T.text, lineHeight: 1 }}>
            {s.value}
          </div>
          <div style={{ fontSize: 11, color: T.textSecondary, marginTop: 4 }}>{s.change}</div>
        </div>
      ))}
    </div>
  );
}

function ArchitectureTab() {
  return (
    <div style={{ maxWidth: 800 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: T.text, margin: "0 0 8px" }}>
        System Architecture
      </h2>
      <p style={{ fontSize: 13, color: T.textSecondary, lineHeight: 1.6, margin: "0 0 24px" }}>
        The full pipeline to power this dashboard in production. Each component is independently deployable.
      </p>

      {[
        {
          num: "01",
          title: "Data Collection Layer",
          desc: "Scheduled scrapers & API listeners",
          details: [
            "X/Twitter API v2 — filtered stream + search endpoints for tracked keywords, $tickers, competitor names",
            "Reddit API (PRAW) — monitor subreddits: r/devops, r/sysadmin, r/cybersecurity, r/salesforce, r/dataengineering, etc.",
            "Hacker News API — poll /topstories, /newstories, filter by keyword relevance",
            "Product Hunt API — new launches in SaaS/Dev Tools categories",
            "RSS feeds — TechCrunch, The Information, SaaStr, company engineering blogs",
          ],
        },
        {
          num: "02",
          title: "Processing & Enrichment",
          desc: "Claude API for intelligent filtering",
          details: [
            "Relevance scoring — Claude classifies each item against your watchlist companies (0-100 relevance score)",
            "Signal classification — competitive_threat | llm_disruption | viral_discourse | product_launch | sentiment_shift",
            "Severity assessment — high / medium / low based on engagement velocity, source authority, and content impact",
            "Entity extraction — companies mentioned, people quoted, products referenced",
            "Deduplication — cluster related posts/threads about the same event",
          ],
        },
        {
          num: "03",
          title: "Storage & State",
          desc: "PostgreSQL + Redis",
          details: [
            "PostgreSQL — alerts, companies, user preferences, digest history",
            "Redis — real-time engagement tracking, deduplication cache, rate limiting",
            "S3 — raw scraped content archive for audit trail",
          ],
        },
        {
          num: "04",
          title: "Digest Generation",
          desc: "Claude-powered summaries at scheduled intervals",
          details: [
            "3x daily digests (7 AM, 12 PM, 5 PM) configurable per user",
            "Claude generates executive-style briefing from accumulated alerts",
            "Priority ranking: high severity first, then by engagement velocity",
            "Delivery via email (SendGrid), Slack webhook, or SMS (Twilio)",
            "Urgent high-severity alerts can trigger immediate notifications",
          ],
        },
        {
          num: "05",
          title: "Recommended Tech Stack",
          desc: "Production-ready infrastructure",
          details: [
            "Runtime: Python 3.12 (data collection) + Next.js (dashboard)",
            "Orchestration: Temporal.io or Prefect for scheduled jobs",
            "Queue: Redis Streams or SQS for async processing",
            "Hosting: Railway / Fly.io (app) + Supabase (DB) or AWS",
            "Monitoring: Sentry + simple uptime checks",
            "Cost estimate: ~$150-300/mo for moderate usage (API costs dominate)",
          ],
        },
      ].map((section, i) => (
        <div key={i} style={{
          backgroundColor: T.card, border: `1px solid ${T.cardBorder}`,
          borderRadius: 12, padding: 20, marginBottom: 12,
        }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 10 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: T.accentText, fontFamily: "monospace" }}>{section.num}</span>
            <div>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: T.text }}>{section.title}</h3>
              <p style={{ margin: "2px 0 0", fontSize: 12, color: T.textMuted }}>{section.desc}</p>
            </div>
          </div>
          <div style={{ marginLeft: 30 }}>
            {section.details.map((d, j) => (
              <div key={j} style={{
                padding: "6px 0", fontSize: 13, color: T.textSecondary, lineHeight: 1.5,
                borderTop: j > 0 ? `1px solid ${T.border}` : "none",
              }}>
                <span style={{ color: T.textMuted, marginRight: 8 }}>→</span>{d}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div style={{
        backgroundColor: T.accentMuted, border: `1px solid ${T.accent}30`,
        borderRadius: 12, padding: 20, marginTop: 20,
      }}>
        <h3 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700, color: T.accentText }}>
          🚀 Quick Start: MVP in a Weekend
        </h3>
        <p style={{ margin: 0, fontSize: 13, color: T.textSecondary, lineHeight: 1.6 }}>
          Start with just Python + Claude API + a cron job. Use PRAW for Reddit, Tweepy for X, and the HN Firebase API.
          Run classification through Claude Haiku (cheap & fast). Store in SQLite. Send digests via a simple email template.
          You can have a working prototype scanning 5-10 subreddits and keyword-filtered X streams within a weekend.
          Scale to the full architecture once you've validated the signal quality.
        </p>
      </div>
    </div>
  );
}

function DigestPreviewTab() {
  return (
    <div style={{ maxWidth: 680 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: T.text, margin: "0 0 4px" }}>
        Morning Brief — Feb 7, 2026
      </h2>
      <p style={{ fontSize: 12, color: T.textMuted, margin: "0 0 24px" }}>
        Auto-generated digest preview · 3 high-priority signals detected
      </p>

      <div style={{
        backgroundColor: "#0D1117",
        border: `1px solid ${T.cardBorder}`,
        borderRadius: 12, padding: 28,
        fontFamily: "'Georgia', serif",
      }}>
        {/* Email header */}
        <div style={{ borderBottom: `2px solid ${T.accent}`, paddingBottom: 16, marginBottom: 20 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.accentText, letterSpacing: "0.12em", textTransform: "uppercase" }}>
            Software Coverage Intelligence
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, color: T.text, marginTop: 4, fontFamily: "'Georgia', serif" }}>
            Morning Brief
          </div>
          <div style={{ fontSize: 12, color: T.textMuted, marginTop: 2 }}>
            Saturday, February 7, 2026 · 6 alerts · 2 high severity
          </div>
        </div>

        {/* TL;DR */}
        <div style={{
          backgroundColor: T.redMuted, border: `1px solid ${T.red}25`,
          borderRadius: 8, padding: 16, marginBottom: 20,
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: T.red, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 6 }}>
            ⚡ TL;DR — Action Required
          </div>
          <p style={{ margin: 0, fontSize: 13, color: T.text, lineHeight: 1.6, fontFamily: "system-ui, sans-serif" }}>
            Two high-severity signals overnight: (1) Anthropic launched an observability product directly competing with <strong style={{color: T.red}}>$DDOG</strong>, priced 70% below. DevOps community reaction is overwhelmingly positive.
            (2) Well-funded AI startup Nexus AI targeting <strong style={{color: T.red}}>$NOW</strong>'s ITSM business with enterprise traction claims. Both warrant immediate attention for model updates.
          </p>
        </div>

        {/* Signals */}
        {[
          {
            priority: "🔴",
            title: "Anthropic enters observability — $DDOG directly threatened",
            body: "Claude Enterprise Analytics launched with AI-native monitoring at ~70% below Datadog's pricing. 8.1K likes on X, 2.1K upvotes on r/devops. The HN thread (891 points) is filled with Datadog customers expressing intent to switch. Key concern: this isn't a toy — early beta testers report catching issues Datadog missed. The pricing undercut is aggressive and sustainable given Anthropic's model cost advantages.",
          },
          {
            priority: "🔴",
            title: "Nexus AI ($80M Series B) gunning for ServiceNow ITSM",
            body: "a16z-backed Nexus AI claims AI-native ITSM with 10x faster resolution. The discourse is notable not for the startup itself but for enterprise IT buyers openly expressing willingness to switch. Multiple CIOs engaging on X. r/ITManagers thread (847 upvotes) has detailed comparisons showing ServiceNow's complexity as the main pain point Nexus is exploiting.",
          },
          {
            priority: "🟡",
            title: "CrowdStrike losing enterprise deals — viral insider thread",
            body: "Former CRWD AE's detailed account of losing 4 enterprise deals to Wiz + AI startups went viral (5.7K likes). The post-July-incident trust deficit remains the underlying theme. r/cybersecurity confirms with first-hand switching accounts. Sentiment is notably negative and accelerating.",
          },
        ].map((s, i) => (
          <div key={i} style={{
            padding: "16px 0",
            borderTop: i > 0 ? `1px solid ${T.border}` : "none",
          }}>
            <h3 style={{ margin: "0 0 8px", fontSize: 14, fontWeight: 700, color: T.text, fontFamily: "system-ui, sans-serif" }}>
              {s.priority} {s.title}
            </h3>
            <p style={{ margin: 0, fontSize: 13, color: T.textSecondary, lineHeight: 1.65, fontFamily: "system-ui, sans-serif" }}>
              {s.body}
            </p>
          </div>
        ))}

        {/* Footer */}
        <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: 16, marginTop: 8 }}>
          <p style={{ margin: 0, fontSize: 11, color: T.textMuted, fontFamily: "system-ui, sans-serif" }}>
            Also monitoring: OpenAI × Salesforce Operator integration ($CRM) · MongoDB vector search traction ($MDB) · Cloudflare Workers AI adoption ($NET)
          </p>
          <p style={{ margin: "8px 0 0", fontSize: 11, color: T.textMuted, fontFamily: "system-ui, sans-serif" }}>
            Next digest: 12:00 PM ET · Reply "STOP" to pause · Manage settings at dashboard
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────
function getTimeAgo(ts) {
  const diff = Date.now() - new Date(ts).getTime();
  const hrs = Math.floor(diff / 3600000);
  if (hrs < 1) return "Just now";
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── Main App ───────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("alerts");
  const [expandedAlert, setExpandedAlert] = useState(1);
  const [activeFilters, setActiveFilters] = useState(Object.keys(SIGNAL_TYPES));
  const [companies, setCompanies] = useState(TRACKED_COMPANIES);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const intervalRef = useRef(null);

  const doRefresh = () => {
    setIsRefreshing(true);
    // In production this would fetch from your API
    setTimeout(() => {
      setLastRefresh(new Date());
      setIsRefreshing(false);
    }, 800);
  };

  useEffect(() => {
    intervalRef.current = setInterval(doRefresh, 60 * 60 * 1000); // every hour
    return () => clearInterval(intervalRef.current);
  }, []);

  const toggleFilter = (key) => {
    setActiveFilters(prev =>
      prev.includes(key) ? prev.filter(f => f !== key) : [...prev, key]
    );
  };

  // Load saved companies on mount
  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get("watchlist-companies");
        if (result && result.value) {
          setCompanies(JSON.parse(result.value));
        }
      } catch (e) {
        // No saved data yet, keep defaults
      }
    })();
  }, []);

  // Save companies whenever they change
  const saveCompanies = async (newCompanies) => {
    setCompanies(newCompanies);
    try {
      await window.storage.set("watchlist-companies", JSON.stringify(newCompanies));
    } catch (e) {
      console.error("Failed to save watchlist:", e);
    }
  };

  const addCompany = (company) => {
    if (companies.some(c => c.ticker === company.ticker)) return;
    saveCompanies([...companies, company]);
  };

  const removeCompany = (ticker) => {
    saveCompanies(companies.filter(c => c.ticker !== ticker));
  };

  const filteredAlerts = MOCK_ALERTS.filter(a => activeFilters.includes(a.signalType));

  const tabs = [
    { key: "alerts", label: "Live Alerts" },
    { key: "digest", label: "Digest Preview" },
    { key: "architecture", label: "Architecture" },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: T.bg,
      color: T.text,
      fontFamily: "'SF Pro Text', -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif",
    }}>

      {/* Header */}
      <div style={{
        borderBottom: `1px solid ${T.border}`,
        padding: "16px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: `linear-gradient(135deg, ${T.accent}, ${T.purple})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 16, fontWeight: 800, color: "#fff",
          }}>
            S
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: T.text }}>
              Signal
            </h1>
            <p style={{ margin: 0, fontSize: 11, color: T.textMuted }}>
              Software Coverage Intelligence
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: 4 }}>
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: "8px 16px", borderRadius: 8, fontSize: 13, fontWeight: 500,
                backgroundColor: tab === t.key ? T.surfaceHover : "transparent",
                color: tab === t.key ? T.text : T.textMuted,
                border: tab === t.key ? `1px solid ${T.border}` : "1px solid transparent",
                cursor: "pointer",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 8, height: 8, borderRadius: "50%", backgroundColor: T.green,
              boxShadow: `0 0 8px ${T.green}60`,
            }} />
            <span style={{ fontSize: 12, color: T.textSecondary }}>
              Updated {lastRefresh.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
            </span>
          </div>
          <span style={{ color: T.border }}>|</span>
          <span style={{ fontSize: 11, color: T.textMuted }}>Auto-refresh: 1h</span>
          <button
            onClick={doRefresh}
            disabled={isRefreshing}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "6px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
              backgroundColor: isRefreshing ? T.surfaceHover : T.accentMuted,
              color: isRefreshing ? T.textMuted : T.accentText,
              border: `1px solid ${isRefreshing ? T.border : T.accent + "40"}`,
              cursor: isRefreshing ? "not-allowed" : "pointer",
              fontFamily: "inherit",
              transition: "all 0.2s ease",
            }}
          >
            <span style={{
              display: "inline-block",
              animation: isRefreshing ? "spin 1s linear infinite" : "none",
            }}>
              {isRefreshing ? "\u21BB" : "\u21BB"}
            </span>
            {isRefreshing ? "Refreshing..." : "Refresh"}
          </button>
          <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: "24px 32px", maxWidth: 1200, margin: "0 auto" }}>
        {tab === "alerts" && (
          <>
            <StatsBar companyCount={companies.length} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 20, marginTop: 20 }}>
              <div>
                <div style={{ marginBottom: 16 }}>
                  <SignalFilters activeFilters={activeFilters} onToggle={toggleFilter} />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {filteredAlerts.map(a => (
                    <AlertCard
                      key={a.id}
                      alert={a}
                      isExpanded={expandedAlert === a.id}
                      onToggle={() => setExpandedAlert(expandedAlert === a.id ? null : a.id)}
                    />
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <DigestSchedule />
                <CompanyWatchlist companies={companies} onAdd={addCompany} onRemove={removeCompany} />
              </div>
            </div>
          </>
        )}
        {tab === "digest" && <DigestPreviewTab />}
        {tab === "architecture" && <ArchitectureTab />}
      </div>
    </div>
  );
}
