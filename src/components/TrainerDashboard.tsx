"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DEFAULT_USER, EXERCISES } from "@/engine/defaultUserSeed.ts";
import { allGoalReadiness } from "@/engine/dagPropagator.ts";
import { inferCapacitiesFromLogs } from "@/engine/model.ts";
import { estimateGoalArrivalDate, simulateFourteenDays, type GoalForecast, type TrainingLog } from "@/engine/scheduler.ts";
import { loadLogs } from "@/lib/localStore";

function Trajectory({ values }: { values: GoalForecast[] }) {
  const points = values
    .map((value, index) => `${(index / (values.length - 1)) * 100},${100 - value.readiness}`)
    .join(" ");
  const upper = values
    .map((value, index) => `${(index / (values.length - 1)) * 100},${100 - value.upper}`)
    .join(" ");
  const lower = values
    .map((value, index) => `${(index / (values.length - 1)) * 100},${100 - value.lower}`)
    .reverse()
    .join(" ");
  return (
    <svg className="trajectory" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label="14 day readiness forecast">
      <polygon points={`${upper} ${lower}`} className="trajectory-band" />
      <polyline points={points} className="trajectory-line" />
    </svg>
  );
}

export default function TrainerDashboard() {
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [trainToday, setTrainToday] = useState(true);
  const [ready, setReady] = useState(false);
  const [asOf, setAsOf] = useState<Date | null>(null);

  useEffect(() => {
    void loadLogs().then((items) => {
      setLogs(items);
      setReady(true);
    });
    const timer = window.setTimeout(() => setAsOf(new Date()), 0);
    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker.register("/sw.js");
    }
    return () => window.clearTimeout(timer);
  }, []);

  const model = useMemo(
    () => inferCapacitiesFromLogs(logs, asOf ?? undefined),
    [logs, asOf],
  );
  const goals = allGoalReadiness(model.capacities, model.particles);
  const primaryGoal = goals[0];
  const forecast = simulateFourteenDays(
    model.capacities,
    "pull-ups",
    trainToday,
    model.particles,
  );
  const primaryTrend = forecast.map(
    (day) =>
      day[primaryGoal.goal.id] ?? { readiness: 0, lower: 0, upper: 0 },
  );
  const recentLogs = logs.filter((log) => log.exerciseId !== "tendon-check").slice(0, 3);
  const latestCheck = logs
    .filter((log) => log.exerciseId === "tendon-check")
    .sort((left, right) => right.loggedAt.localeCompare(left.loggedAt))[0];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand"><span className="brand-mark">f</span> form</Link>
        <span className="nav-caption">YOUR TRAINING</span>
        <a className="nav-link active" href="#overview"><span>◫</span> Overview</a>
        <Link className="nav-link" href="/workout"><span>＋</span> Log a session</Link>
        <a className="nav-link" href="#goals"><span>◎</span> Goals</a>
        <div className="sidebar-bottom">
          <div className="profile-avatar">JM</div>
          <div><strong>My profile</strong><small>{DEFAULT_USER.weightLb} lb · {DEFAULT_USER.height}</small></div>
          <span className="sync-dot" title="Saved on this device" />
        </div>
      </aside>

      <section className="workspace" id="overview">
        <header className="topbar">
          <div className="breadcrumb">YOUR SPACE <span>/</span> OVERVIEW</div>
          <div className="today-label"><span className="status-dot" /> LOCAL PROFILE</div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <p className="eyebrow">YOUR TRAINING, AS IT IS TODAY</p>
              <h1>Train with your body,<br className="mobile-break" /> not against it.</h1>
              <p className="lede">A clearer read on your capacity. A smarter next step.</p>
            </div>
            <Link href="/workout" className="primary-button">Log a session <span>↗</span></Link>
          </section>

          <section className="signal-card">
            <div className="signal-copy">
              <span className="section-label"><span className="pulse-dot" /> TODAY&apos;S SIGNAL</span>
              <h2>{DEFAULT_USER.maxPullUps} pull-ups logged as your starting point.</h2>
              <p>Your current development focus is <strong>{primaryGoal.weakLink.replaceAll("_", " ")}</strong>. Keep hard finger loading easy if morning tendon stiffness is above 3/10.</p>
              <Link href="/workout" className="text-link">Start a session <span>→</span></Link>
            </div>
            <div className="body-map" aria-label="Body readiness map">
              <svg viewBox="0 0 180 230" role="img" aria-label="Illustration of muscle and tendon readiness">
                <circle cx="90" cy="24" r="15" className="body-outline" />
                <path d="M75 45 Q90 38 105 45 L116 100 L106 110 L102 169 L112 211 L97 215 L89 176 L82 215 L67 211 L78 169 L74 110 L64 100 Z" className="body-outline" />
                <path d="M67 54 L48 103 L54 108 L77 78 M103 54 L122 103 L116 108 L93 78" className="body-outline" />
                <path d="M77 62 L90 70 L103 62 L100 105 L80 105 Z" className="body-highlight" />
                <circle cx="50" cy="104" r="5" className="body-hotspot" />
                <circle cx="130" cy="103" r="5" className="body-hotspot" />
                <circle cx="83" cy="142" r="5" className="body-warmspot" />
              </svg>
              <span className="map-key">TISSUE READINESS</span>
            </div>
            <div className="signal-meta">
              <div><span>Morning stiffness</span><strong>{latestCheck?.stiffness ?? DEFAULT_USER.morningTendonStiffness} <small>/ 10</small></strong></div>
              <div><span>Training history</span><strong>{ready ? logs.filter((log) => log.exerciseId !== "tendon-check").length : "—"} <small>sets</small></strong></div>
              <div><span>Data stays</span><strong>On device</strong></div>
            </div>
          </section>

          <section className="section-heading" id="goals">
            <div><p className="eyebrow">THE BIG PICTURE</p><h2>Your goals, in motion</h2></div>
            <span className="subtle-text">Updated from your logged sets</span>
          </section>
          <section className="goal-grid">
            {goals.map(({ goal, readiness, weakLink, confidenceInterval }, index) => (
              <article className="goal-card" key={goal.id}>
                <div className="goal-card-top"><span className={`goal-icon goal-icon-${index}`}>{["↗", "⌁", "⌑", "↑"][index]}</span><span className="goal-baseline">FROM {goal.baseline.toUpperCase()}</span></div>
                <h3>{goal.name}</h3>
                <p className="goal-target">{goal.target}</p>
                <div className="readiness-line"><span>READINESS</span><strong>{readiness}<small>%</small></strong></div>
                <p className="confidence-label">80% range · {confidenceInterval[0]}–{confidenceInterval[1]}%</p>
                <div className="progress-track"><span style={{ width: `${readiness}%` }} /></div>
                <div className="weak-link"><span>Next focus</span><strong>{weakLink.replaceAll("_", " ")}</strong></div>
                <div className="goal-eta"><span>Directional ETA</span><strong>{asOf ? estimateGoalArrivalDate(readiness, asOf).toLocaleDateString("en", { month: "short", year: "numeric" }) : "Estimating…"}</strong></div>
              </article>
            ))}
          </section>

          <section className="bottom-grid">
            <article className="panel forecast-panel">
              <div className="panel-heading">
                <div><p className="eyebrow">PLAN AHEAD</p><h2>What if you train today?</h2></div>
                <div className="toggle-group" role="group" aria-label="Training forecast scenario">
                  <button className={trainToday ? "selected" : ""} onClick={() => setTrainToday(true)}>Train</button>
                  <button className={!trainToday ? "selected" : ""} onClick={() => setTrainToday(false)}>Rest</button>
                </div>
              </div>
              <div className="forecast-number"><strong>{primaryTrend.at(-1)?.readiness}%</strong><span>projected climbing readiness in 14 days</span></div>
              <Trajectory values={primaryTrend} />
              <div className="chart-labels"><span>Today</span><span>7 days</span><span>14 days</span></div>
              <p className="chart-note">Illustrative forecast · shaded band shows an 80% confidence range</p>
            </article>
            <article className="panel activity-panel">
              <div className="panel-heading"><div><p className="eyebrow">RECENT WORK</p><h2>Training log</h2></div><Link href="/workout" className="text-link">Add set →</Link></div>
              {recentLogs.length ? (
                <div className="activity-list">
                  {recentLogs.map((log) => {
                    const exercise = EXERCISES.find((item) => item.id === log.exerciseId);
                    return <div className="activity-row" key={log.id}><span className="activity-icon">↗</span><div><strong>{exercise?.name ?? "Training set"}</strong><small>{new Date(log.loggedAt).toLocaleDateString()}</small></div><span className="activity-value">{log.reps} × <small>{log.rir} RIR</small></span></div>;
                  })}
                </div>
              ) : (
                <div className="empty-activity"><span className="empty-icon">✳</span><strong>Your training story starts here.</strong><p>Log a set to start learning from your sessions.</p><Link href="/workout" className="text-link">Log your first set →</Link></div>
              )}
            </article>
          </section>
          <footer className="footer-note">Goal dates are directional estimates based on a 1.2-point weekly readiness trend and recalibrate as you log sets. Form is a training companion, not medical advice; seek qualified advice about pain or injury.</footer>
        </div>
      </section>
    </main>
  );
}
