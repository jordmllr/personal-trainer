"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { DEFAULT_USER, EXERCISES } from "@/engine/defaultUserSeed.ts";
import type { TrainingLog } from "@/engine/scheduler.ts";
import { loadLogs, saveLog } from "@/lib/localStore";

export default function WorkoutPage() {
  const [logs, setLogs] = useState<TrainingLog[]>([]);
  const [exerciseId, setExerciseId] = useState(EXERCISES[0].id);
  const [reps, setReps] = useState(4);
  const [rir, setRir] = useState(2);
  const [stiffness, setStiffness] = useState(DEFAULT_USER.morningTendonStiffness);
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [saved, setSaved] = useState(false);
  const [checkSaved, setCheckSaved] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    void loadLogs().then(setLogs);
    const timer = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!timerRunning || seconds <= 0) return;
    const timer = window.setTimeout(() => {
      setSeconds((value) => Math.max(0, value - 1));
      if (seconds === 1) setTimerRunning(false);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [timerRunning, seconds]);

  const exercise = EXERCISES.find((item) => item.id === exerciseId) ?? EXERCISES[0];
  const recentCheck = logs
    .filter((log) => log.exerciseId === "tendon-check" && log.stiffness > 3)
    .sort((left, right) => right.loggedAt.localeCompare(left.loggedAt))[0];
  const checkLock = recentCheck
    ? now === null
      ? 1
      : Math.max(0, 48 * 60 * 60 * 1000 - (now - new Date(recentCheck.loggedAt).getTime()))
    : 0;
  const tendonLocked = exercise.highStrain && (stiffness > 3 || checkLock > 0);
  const lockHours = Math.ceil(checkLock / (60 * 60 * 1000));

  async function recordCheck() {
    const log: TrainingLog = {
      id: `check-${Date.now()}`,
      exerciseId: "tendon-check",
      reps: 0,
      rir: 0,
      stiffness,
      loggedAt: new Date().toISOString(),
    };
    await saveLog(log);
    setLogs((current) => [log, ...current]);
    setNow(Date.now());
    setCheckSaved(true);
    window.setTimeout(() => setCheckSaved(false), 1800);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (tendonLocked) return;
    const log: TrainingLog = {
      id: crypto.randomUUID(),
      exerciseId,
      reps,
      rir,
      stiffness,
      loggedAt: new Date().toISOString(),
    };
    await saveLog(log);
    setLogs((current) => [log, ...current]);
    setSaved(true);
    setSeconds(90);
    setTimerRunning(true);
    window.setTimeout(() => setSaved(false), 1800);
  }

  return (
    <main className="workout-shell">
      <header className="workout-header"><Link href="/" className="brand"><span className="brand-mark">f</span> form</Link><Link href="/" className="back-link">← Back to overview</Link></header>
      <div className="workout-content">
        <p className="eyebrow">ACTIVE SESSION · LOCAL LOGGING</p>
        <h1>Make today count.</h1>
        <p className="lede">Log a set. We&apos;ll learn from it together.</p>

        <div className="workout-layout">
          <section className="panel logger-panel">
            <div className="panel-heading"><div><p className="eyebrow">SET LOGGER</p><h2>What did you work on?</h2></div><span className="step-count">01 / 02</span></div>
            <form onSubmit={handleSubmit}>
              <label className="field-label" htmlFor="exercise">Exercise</label>
              <select id="exercise" value={exerciseId} onChange={(event) => setExerciseId(event.target.value)}>
              {EXERCISES.map((item) => <option value={item.id} key={item.id}>{item.name}</option>)}
              </select>
              <div className="form-grid">
                <label className="field-label" htmlFor="reps">Reps / seconds<input id="reps" type="number" min="1" max="300" required value={reps} onChange={(event) => setReps(Number(event.target.value))} /></label>
                <label className="field-label" htmlFor="rir">Reps in reserve<input id="rir" type="number" min="0" max="10" required value={rir} onChange={(event) => setRir(Number(event.target.value))} /></label>
              </div>
              <div className="stiffness-box">
                <div className="stiffness-heading"><label htmlFor="stiffness">Morning tendon stiffness</label><strong>{stiffness}<small> / 10</small></strong></div>
                <input id="stiffness" className="range-input" type="range" min="0" max="10" value={stiffness} onChange={(event) => setStiffness(Number(event.target.value))} />
                <div className="range-labels"><span>None</span><span>High</span></div>
                <button type="button" className="check-button" onClick={recordCheck}>{checkSaved ? "Check saved" : "Save morning check"}</button>
              </div>
            {tendonLocked && <div className="gate-alert"><strong>Finger tendon gate is on.</strong><p>{stiffness > 3 ? "Stiffness above 3/10 means skip high-strain finger work today." : `A high-stiffness check was saved recently. The 48-hour gate has about ${lockHours} hours left.`} Choose a lower-strain exercise instead.</p></div>}
              <button type="submit" className="primary-button full-button" disabled={Boolean(tendonLocked)}>{saved ? "Set saved ✓" : "Log this set"} <span>→</span></button>
            </form>
          </section>

          <aside className="workout-side">
            <section className="panel rest-panel">
              <p className="eyebrow">SMART REST</p>
              <h2>Recover between sets.</h2>
              <p>Give your system a moment. Rest is part of the work.</p>
              <div className={`timer-display ${seconds > 0 ? "timer-active" : ""}`}>{`${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`}</div>
              <div className="timer-track"><span style={{ width: `${Math.min(100, seconds / 90 * 100)}%` }} /></div>
              <button className="timer-button" type="button" onClick={() => { if (seconds === 0) setSeconds(90); setTimerRunning((running) => !running); }}>{timerRunning ? "Pause timer" : seconds > 0 ? "Resume timer" : "Start 90 sec rest"}</button>
              <button className="timer-skip" type="button" onClick={() => { setTimerRunning(false); setSeconds(0); }}>Skip rest</button>
            </section>
            <section className="safety-note"><span>✳</span><div><strong>Train for the long run.</strong><p>Tendon stiffness is a useful signal. If pain is sharp or persistent, pause training and seek qualified advice.</p></div></section>
          </aside>
        </div>
        {saved && <p className="save-toast" role="status">Saved on this device.</p>}
      </div>
      {tendonLocked && (
        <TendonGateModal
          hours={lockHours}
          stiffness={stiffness}
          onChooseAlternative={() => setExerciseId("pull-ups")}
        />
      )}
    </main>
  );
}

function TendonGateModal({
  hours,
  stiffness,
  onChooseAlternative,
}: {
  hours: number;
  stiffness: number;
  onChooseAlternative: () => void;
}) {
  return (
    <div className="gate-modal-backdrop">
      <section className="gate-modal" role="alertdialog" aria-modal="true" aria-labelledby="gate-title" aria-describedby="gate-description">
        <span className="gate-modal-icon">✳</span>
        <p className="eyebrow">TENDON SAFETY CHECK</p>
        <h2 id="gate-title">Give your fingers a little space.</h2>
        <p id="gate-description">
          {stiffness > 3
            ? `Morning stiffness is ${stiffness}/10. High-strain finger loading is paused while stiffness is above 3.`
            : `A recent high-stiffness check keeps high-strain finger loading paused for about ${hours} more hours.`}
        </p>
        <button className="primary-button full-button" type="button" onClick={onChooseAlternative}>Choose a lower-strain session <span>→</span></button>
        <small>This training safeguard isn&apos;t a medical diagnosis.</small>
      </section>
    </div>
  );
}
