// src/simulator/DrivingHUD.jsx
import React from "react";
import { CheckCircle2, Circle, AlertTriangle, Trophy, Navigation, Gauge, Power } from "lucide-react";
import BasicControlReport from "./BasicControlReport";
import { basicControlLogic, TARGET_SPEED_MIN, TARGET_SPEED_MAX } from "./gameplay/basicControlLogic";

export default function DrivingHUD({ sessionState, carState, onFinishSession }) {
  if (!sessionState || !carState) return null;

  const { score, status, objectives, notifications, distToFinish, activeSpeedLimit, isBasicControl, isLevel1, isTestMode, engineStarted, elapsedSeconds, maxSeconds } = sessionState;
  const { speedKmh, isReverse, isOffRoad } = carState;

  const isSpeeding = isBasicControl ? speedKmh > TARGET_SPEED_MAX + 5 : speedKmh > activeSpeedLimit + 8;
  const timeRemaining = isLevel1 ? Math.max(0, maxSeconds - elapsedSeconds) : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-50 flex flex-col justify-between p-4 font-mono text-white select-none">
      {/* ═══════════════ WARNINGS: fixed top-right corner ═══════════════ */}
      <div className="pointer-events-none absolute top-4 right-4 z-50 flex flex-col items-end gap-2 max-w-sm w-full">
        {notifications.map((notif) => (
          <div
            key={notif.id}
            className={`pointer-events-auto flex items-center gap-3 w-full rounded-lg border p-3 backdrop-blur-md shadow-xl transition-all animate-bounce ${
              notif.type === "danger"
                ? "border-red-500/80 bg-red-950/90 text-red-200"
                : notif.type === "success"
                ? "border-emerald-500/80 bg-emerald-950/90 text-emerald-200"
                : "border-cyan-500/80 bg-cyan-950/90 text-cyan-200"
            }`}
          >
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <div>
              <div className="text-xs font-bold uppercase tracking-wide">{notif.title}</div>
              <div className="text-[11px] opacity-90">{notif.message}</div>
            </div>
          </div>
        ))}

        {/* Suppressed in TEST mode: no on-screen text warning when a rule
            (lane discipline) is broken — the deduction still happens
            silently in the background via the score display. */}
        {isOffRoad && !isTestMode && (
          <div className="flex items-center gap-2 rounded bg-amber-950/90 border border-amber-500/80 px-3 py-1.5 text-xs font-bold text-amber-300 animate-pulse">
            <AlertTriangle className="h-4 w-4" /> {isLevel1 ? "OFF LANE — RETURN TO LANE" : "OFF ROAD — RETURN TO ASPHALT"}
          </div>
        )}
      </div>

      {/* ═══════════════ TOP BAR: TELEMETRY & SCORE ═══════════════ */}
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-4">
        {/* Left: Speedometer & Speed Limit */}
        <div className="pointer-events-auto flex items-center gap-3 rounded-lg border border-cyan-500/40 bg-black/80 p-3 backdrop-blur-md shadow-lg shadow-cyan-950/30">
          <div className="flex flex-col items-center justify-center min-w-[70px]">
            <span className={`text-3xl font-extrabold tracking-tight ${isSpeeding ? "text-red-400 animate-pulse" : "text-cyan-400"}`}>
              {speedKmh}
            </span>
            <span className="text-[10px] uppercase text-gray-400 font-semibold tracking-wider">KM/H</span>
          </div>

          <div className="h-8 w-px bg-white/20" />

          {/* Speed Limit / Target Band Badge */}
          <div className="flex flex-col items-center">
            {isBasicControl ? (
              <div className={`flex h-9 min-w-[3.25rem] items-center justify-center rounded-full border-2 px-1.5 font-bold text-[11px] ${isSpeeding ? "border-red-500 bg-red-950 text-red-300" : "border-emerald-500 bg-white text-black"}`}>
                {TARGET_SPEED_MIN}
              </div>
            ) : (
              <div className={`flex h-9 w-9 items-center justify-center rounded-full border-2 font-bold text-xs ${isSpeeding ? "border-red-500 bg-red-950 text-red-300" : "border-red-500 bg-white text-black"}`}>
                {activeSpeedLimit}
              </div>
            )}
            <span className="text-[9px] uppercase text-gray-400 mt-0.5">{isBasicControl ? "TARGET" : "LIMIT"}</span>
          </div>

          {/* Gear / Reverse Badge */}
          {isReverse && (
            <span className="rounded bg-amber-500/20 border border-amber-500 px-2 py-0.5 text-xs font-bold text-amber-400 animate-pulse">
              REV
            </span>
          )}

          {/* TEST MODE badge */}
          {isTestMode && (
            <span className="rounded bg-red-500/20 border border-red-500 px-2 py-0.5 text-xs font-bold text-red-400 uppercase tracking-wider animate-pulse">
              OFFICIAL TEST
            </span>
          )}

          {/* Session Timer (Level 1: Sessions 1, 2 & 3, but NOT test mode) */}
          {isLevel1 && !isTestMode && (
            <>
              <div className="h-8 w-px bg-white/20" />
              <div className="flex flex-col items-center min-w-[46px]">
                <span className={`text-lg font-bold ${timeRemaining <= 30 ? "text-red-400 animate-pulse" : "text-white"}`}>
                  {Math.floor(timeRemaining / 60)}:{String(timeRemaining % 60).padStart(2, "0")}
                </span>
                <span className="text-[9px] uppercase text-gray-400">TIME LEFT</span>
              </div>
            </>
          )}
        </div>

        {/* Start Engine control (Level 1: Sessions 1, 2 & 3, until engine is started; hidden in test mode) */}
        {isLevel1 && !isTestMode && !engineStarted && (
          <div className="pointer-events-auto flex items-center">
            <button
              type="button"
              onClick={() => basicControlLogic.startEngine()}
              className="flex items-center gap-2 rounded-lg border-2 border-emerald-500 bg-emerald-500/90 px-4 py-3 text-sm font-bold uppercase tracking-wider text-black shadow-lg shadow-emerald-500/30 hover:bg-emerald-400 animate-pulse cursor-pointer"
            >
              <Power className="h-5 w-5" /> Start Engine
            </button>
          </div>
        )}

        {/* Spacer: keeps the left telemetry / right score panels pinned to
            the edges now that the warning toasts no longer occupy the
            center column (moved to a fixed top-right block below). */}
        <div className="flex-1" />

        {/* Right: Score & Distance to Finish */}
        <div className="pointer-events-auto flex items-center gap-4 rounded-lg border border-cyan-500/40 bg-black/80 p-3 backdrop-blur-md shadow-lg shadow-cyan-950/30">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase text-gray-400 font-semibold tracking-wider flex items-center gap-1">
              <Trophy className="h-3 w-3 text-amber-400" /> SCORE
            </span>
            <span className={`text-2xl font-bold ${score >= (isTestMode ? 80 : 75) ? "text-emerald-400" : score >= 50 ? "text-amber-400" : "text-red-400"}`}>
              {score} / 100
            </span>
          </div>

          <div className="h-8 w-px bg-white/20" />

          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase text-gray-400 font-semibold tracking-wider flex items-center gap-1">
              <Navigation className="h-3 w-3 text-cyan-400" /> TO GO
            </span>
            <span className="text-lg font-bold text-cyan-300">{distToFinish}m</span>
          </div>
        </div>
        </div>
      </div>

      {/* ═══════════════ BOTTOM BAR: OBJECTIVES CHECKLIST ═══════════════ */}
      <div className="flex items-end justify-between gap-4">
        {/* Objectives Box — hidden from the simulator screen (kept in code, not deleted) */}
        <div className="hidden pointer-events-auto max-w-md w-full rounded-lg border border-cyan-500/40 bg-black/85 p-3.5 backdrop-blur-md shadow-lg">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-2 flex items-center gap-2">
            <Gauge className="h-4 w-4" /> SESSION OBJECTIVES
          </div>
          <div className="space-y-1.5 text-xs">
            {objectives.map((obj) => (
              <div key={obj.id} className="flex items-center gap-2">
                {obj.done ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-gray-500 flex-shrink-0" />
                )}
                <span className={obj.done ? "text-emerald-300 line-through opacity-80" : "text-gray-200"}>
                  {obj.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Session Complete / Failed Overlay — dedicated checklist report for Level 1 (Sessions 1, 2 & 3) */}
        {isLevel1 && !isTestMode && (status === "COMPLETED" || status === "FAILED") && (
          <BasicControlReport sessionState={sessionState} onFinishSession={onFinishSession} />
        )}

        {/* Session Complete Overlay Modal (all other levels/sessions, unchanged) */}
        {!isLevel1 && !isTestMode && status === "COMPLETED" && (
          <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="max-w-md w-full rounded-xl border-2 border-emerald-500 bg-gray-950 p-6 text-center shadow-2xl shadow-emerald-950/50 animate-in fade-in zoom-in duration-200">
              <Trophy className="h-12 w-12 text-emerald-400 mx-auto mb-3 animate-bounce" />
              <h2 className="text-2xl font-bold uppercase text-emerald-400 tracking-wider mb-1">Session Completed!</h2>
              <p className="text-xs text-gray-400 mb-4">All objectives have been successfully achieved on the roadmap.</p>

              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-4 mb-6">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-1">Final Score</div>
                <div className="text-4xl font-extrabold text-white mb-1">{score} / 100</div>
                <div className={`text-xs font-bold ${score >= 75 ? "text-emerald-400" : "text-amber-400"}`}>
                  {score >= 75 ? "EXCELLENT PERFORMANCE" : "NEEDS IMPROVEMENT"}
                </div>
              </div>

              <button
                type="button"
                onClick={onFinishSession}
                className="w-full rounded-lg bg-emerald-500 py-3 text-sm font-bold text-black uppercase tracking-wider hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20 cursor-pointer"
              >
                View Performance Report
              </button>
            </div>
          </div>
        )}

        {/* ═══ TEST MODE COMPLETE OVERLAY ═══ */}
        {isTestMode && status === "COMPLETED" && (
          <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
            <div className="max-w-lg w-full rounded-2xl border-2 bg-gray-950 p-8 text-center shadow-2xl animate-in fade-in zoom-in duration-300"
              style={{ borderColor: score >= 80 ? "#22c55e" : "#ef4444", boxShadow: score >= 80 ? "0 0 40px rgba(34,197,94,0.25)" : "0 0 40px rgba(239,68,68,0.25)" }}
            >
              <Trophy className={`h-14 w-14 mx-auto mb-4 animate-bounce ${score >= 80 ? "text-emerald-400" : "text-red-400"}`} />
              <h2 className={`text-3xl font-extrabold uppercase tracking-widest mb-1 ${score >= 80 ? "text-emerald-400" : "text-red-400"}`}>
                {score >= 80 ? "TEST PASSED" : "TEST FAILED"}
              </h2>
              <p className="text-xs text-gray-400 mb-6 uppercase tracking-wider">Official Driving Assessment · 1500m Completed</p>

              <div className={`rounded-xl border p-5 mb-6 ${score >= 80 ? "border-emerald-500/40 bg-emerald-950/30" : "border-red-500/40 bg-red-950/30"}`}>
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Final Score</div>
                <div className="text-5xl font-extrabold text-white mb-1">{score}<span className="text-2xl text-gray-400"> / 100</span></div>
                <div className={`text-sm font-bold ${score >= 80 ? "text-emerald-400" : "text-red-400"}`}>
                  {score >= 80 ? "✓ Passing — Driving License Eligible" : "✗ Below Passing Threshold (80)"}
                </div>
              </div>

              {/* Objectives summary */}
              <div className="text-left mb-6 space-y-1.5">
                {objectives.map((obj) => (
                  <div key={obj.id} className="flex items-center gap-2 text-xs">
                    <span className={obj.done ? "text-emerald-400" : "text-red-400"}>{obj.done ? "✓" : "✗"}</span>
                    <span className={obj.done ? "text-gray-300" : "text-red-300 line-through opacity-70"}>{obj.text}</span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={onFinishSession}
                className={`w-full rounded-lg py-3 text-sm font-bold text-black uppercase tracking-wider transition-all shadow-lg cursor-pointer ${
                  score >= 80
                    ? "bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20"
                    : "bg-red-500 hover:bg-red-400 shadow-red-500/20"
                }`}
              >
                {score >= 80 ? "Collect License & Return to Dashboard" : "Review Results & Return"}
              </button>
            </div>
          </div>
        )}

        {/* ═══ TEST MODE FAILED OVERLAY ═══ */}
        {isTestMode && status === "FAILED" && (
          <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
            <div className="max-w-lg w-full rounded-2xl border-2 border-red-500 bg-gray-950 p-8 text-center shadow-2xl shadow-red-950/50 animate-in fade-in zoom-in duration-300">
              <AlertTriangle className="h-14 w-14 text-red-400 mx-auto mb-4" />
              <h2 className="text-3xl font-extrabold uppercase tracking-widest mb-1 text-red-400">TEST TERMINATED</h2>
              <p className="text-xs text-gray-400 mb-6 uppercase tracking-wider">A critical violation ended your test early</p>
              <div className="rounded-xl border border-red-500/40 bg-red-950/30 p-5 mb-6">
                <div className="text-[10px] text-gray-400 uppercase tracking-widest mb-1">Score at Termination</div>
                <div className="text-5xl font-extrabold text-white mb-1">{score}<span className="text-2xl text-gray-400"> / 100</span></div>
              </div>
              <button
                type="button"
                onClick={onFinishSession}
                className="w-full rounded-lg bg-red-500 py-3 text-sm font-bold text-black uppercase tracking-wider hover:bg-red-400 transition-all shadow-lg shadow-red-500/20 cursor-pointer"
              >
                Return to Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
