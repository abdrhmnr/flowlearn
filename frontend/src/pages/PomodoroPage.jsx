import { useState, useEffect, useRef, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Maximize2,
  Minimize2,
  Music2,
} from "lucide-react";
import toast from "react-hot-toast";
import { pomodoroAPI } from "../lib/api";

const MODES = {
  focus: { label: "pomodoro.focus", mins: 25, color: "text-primary-500" },
  shortBreak: {
    label: "pomodoro.shortBreak",
    mins: 5,
    color: "text-emerald-500",
  },
  longBreak: { label: "pomodoro.longBreak", mins: 15, color: "text-blue-500" },
};

export default function PomodoroPage() {
  const { t } = useTranslation();
  const qc = useQueryClient();

  const [mode, setMode] = useState("focus");
  const [running, setRunning] = useState(false);
  const [secs, setSecs] = useState(25 * 60);
  const [session, setSession] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [task, setTask] = useState("");
  const intervalRef = useRef(null);

  const { data: stats } = useQuery({
    queryKey: ["pomo-today"],
    queryFn: () => pomodoroAPI.today().then((r) => r.data),
  });

  const completeMut = useMutation({
    mutationFn: (d) => pomodoroAPI.complete(d),
    onSuccess: () => {
      qc.invalidateQueries(["pomo-today"]);
      qc.invalidateQueries(["stats"]);
    },
  });

  const switchMode = useCallback((m) => {
    setMode(m);
    setRunning(false);
    setSecs(MODES[m].mins * 60);
    clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => {
        setSecs((s) => {
          if (s <= 1) {
            clearInterval(intervalRef.current);
            setRunning(false);
            handleComplete();
            return 0;
          }
          return s - 1;
        });
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [running]);

  // const handleComplete = () => {
  // const newSess = session + 1
  //setSession(newSess)
  //completeMut.mutate({ type: mode, minutes: MODES[mode].mins, task })
  //toast.success(mode === 'focus' ? '🎉 جلسة تركيز مكتملة! +50 XP' : '✅ انتهت الاستراحة')
  //if (mode === 'focus') {
  // new Notification?.('FlowLearn', { body: 'جلسة التركيز انتهت! خذ استراحة' })
  //switchMode(newSess % 4 === 0 ? 'longBreak' : 'shortBreak')
  //} else {
  // switchMode('focus')
  //}
  //}
  const handleComplete = () => {
    const newSess = session + 1;
    setSession(newSess);
    completeMut.mutate({ type: mode, minutes: MODES[mode].mins, task });
    toast.success(
      mode === "focus" ? "🎉 جلسة تركيز مكتملة! +50 XP" : "✅ انتهت الاستراحة",
    );
    if (mode === "focus") {
      if (typeof Notification !== "undefined") {
        new Notification("FlowLearn", {
          body: "جلسة التركيز انتهت! خذ استراحة",
        });
      }
      switchMode(newSess % 4 === 0 ? "longBreak" : "shortBreak");
    } else {
      switchMode("focus");
    }
  };

  const mins = String(Math.floor(secs / 60)).padStart(2, "0");
  const sec = String(secs % 60).padStart(2, "0");
  const pct = 1 - secs / (MODES[mode].mins * 60);
  const CIRC = 2 * Math.PI * 110;

  if (focusMode)
    return (
      <div className="fixed inset-0 bg-[--bg] flex flex-col items-center justify-center z-50 page-enter">
        <button
          onClick={() => setFocusMode(false)}
          className="absolute top-6 end-6 btn-ghost btn-icon"
        >
          <Minimize2 size={20} />
        </button>
        <p className="text-[--text-3] text-sm mb-8 font-medium">
          {task || t("pomodoro.focus")}
        </p>
        <TimerRing
          mins={mins}
          sec={sec}
          pct={pct}
          mode={mode}
          CIRC={CIRC}
          big
        />
        <div className="flex gap-4 mt-10">
          <button onClick={() => switchMode(mode)} className="btn-secondary">
            <RotateCcw size={16} />
          </button>
          <button
            onClick={() => setRunning((v) => !v)}
            className="btn-primary px-10 py-3 text-base"
          >
            {running ? <Pause size={20} /> : <Play size={20} />}
          </button>
          <button
            onClick={() =>
              switchMode(mode === "focus" ? "shortBreak" : "focus")
            }
            className="btn-secondary"
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto space-y-6 page-enter">
      <div className="flex items-center justify-between">
        <h1 className="section-title">{t("pomodoro.title")}</h1>
        <button onClick={() => setFocusMode(true)} className="btn-ghost gap-2">
          <Maximize2 size={16} /> {t("pomodoro.focusMode")}
        </button>
      </div>

      {/* Mode tabs */}
      <div className="card p-1.5 flex gap-1">
        {Object.entries(MODES).map(([k, v]) => (
          <button
            key={k}
            onClick={() => switchMode(k)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
              mode === k
                ? "bg-primary-600 text-white"
                : "text-[--text-2] hover:text-[--text]"
            }`}
          >
            {t(v.label)}
          </button>
        ))}
      </div>

      {/* Timer */}
      <div className="card p-8 flex flex-col items-center gap-6">
        <TimerRing mins={mins} sec={sec} pct={pct} mode={mode} CIRC={CIRC} />
        <input
          value={task}
          onChange={(e) => setTask(e.target.value)}
          className="input text-center max-w-xs"
          placeholder="ما الذي تعمل عليه؟"
        />
        <div className="flex gap-3">
          <button onClick={() => switchMode(mode)} className="btn-secondary">
            <RotateCcw size={16} />
          </button>
          <button
            onClick={() => setRunning((v) => !v)}
            className="btn-primary px-10 py-3"
          >
            {running ? (
              <>
                <Pause size={18} /> {t("pomodoro.pause")}
              </>
            ) : (
              <>
                <Play size={18} /> {t("pomodoro.start")}
              </>
            )}
          </button>
          <button
            onClick={() => {
              setRunning(false);
              handleComplete();
            }}
            className="btn-secondary"
          >
            <SkipForward size={16} />
          </button>
        </div>
      </div>

      {/* Sessions dots */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-[--text]">
            {t("pomodoro.session")} #{session + 1}
          </p>
          <p className="text-xs text-[--text-3]">
            {t("pomodoro.totalToday")}: {stats?.sessions || 0}
          </p>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 8 }, (_, i) => (
            <div
              key={i}
              className={`h-2 flex-1 rounded-full transition-all ${
                i < (stats?.sessions || 0) % 8
                  ? "bg-primary-500"
                  : "bg-[--bg-2]"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: t("pomodoro.totalToday"), value: `${stats?.minutes || 0}m` },
          { label: t("dashboard.streak"), value: `${stats?.streak || 0}🔥` },
          { label: t("pomodoro.goal"), value: `${stats?.sessions || 0}/8` },
        ].map((s, i) => (
          <div key={i} className="stat-card items-center text-center">
            <p className="stat-value text-xl">{s.value}</p>
            <p className="stat-label text-xs">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TimerRing({ mins, sec, pct, mode, CIRC, big }) {
  const SIZE = big ? 280 : 240;
  const R = (SIZE - 12) / 2;
  const dash = pct * 2 * Math.PI * R;
  const colors = {
    focus: "#8b5cf6",
    shortBreak: "#10b981",
    longBreak: "#3b82f6",
  };

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} className="-rotate-90">
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="var(--bg-2)"
          strokeWidth={10}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke={colors[mode]}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${2 * Math.PI * R}`}
          style={{ transition: "stroke-dasharray 1s linear" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-bold text-[--text] ${big ? "text-6xl" : "text-5xl"}`}
        >
          {mins}:{sec}
        </span>
        <span className="text-xs text-[--text-3] mt-1">min : sec</span>
      </div>
    </div>
  );
}
