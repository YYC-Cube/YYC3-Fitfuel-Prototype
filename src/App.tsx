import { useState, useContext, createContext } from "react";

// ─── Design tokens ─────────────────────────────────────────────────────────────
type Tokens = typeof DARK_TOKENS;

const DARK_TOKENS = {
  bg:        "#0B0F1A",
  surface:   "#131929",
  surfaceHi: "#1A2236",
  neutral:   "#0E1117",
  border:    "#1E2D45",
  borderHi:  "#243352",
  cyan:      "#14C8FF",
  cyanDeep:  "#007EB8",
  cyanDim:   "rgba(20,200,255,0.15)",
  cyanGlow:  "rgba(20,200,255,0.35)",
  text:      "#FFFFFF",
  textSub:   "#8A9BBE",
  textMuted: "#7A8FAE",
};

const LIGHT_TOKENS: Tokens = {
  bg:        "#F0F4FA",
  surface:   "#FFFFFF",
  surfaceHi: "#E6EDF8",
  neutral:   "#F5F6F8",
  border:    "#D0DCF0",
  borderHi:  "#B8CDE6",
  cyan:      "#007DB8",
  cyanDeep:  "#005A8A",
  cyanDim:   "rgba(0,125,184,0.12)",
  cyanGlow:  "rgba(0,125,184,0.25)",
  text:      "#0D1B2A",
  textSub:   "#4A5F7A",
  textMuted: "#8A9BB8",
};

const ThemeCtx = createContext<{ tokens: Tokens; isDark: boolean; toggleTheme: () => void }>({
  tokens: DARK_TOKENS,
  isDark: true,
  toggleTheme: () => {},
});

function useTheme() { return useContext(ThemeCtx); }

// Backwards-compat alias used throughout the file — replaced by context at runtime
const C = DARK_TOKENS;

// ─── Types ─────────────────────────────────────────────────────────────────────
type Screen =
  | "home-standard" | "home-gap" | "home-rest"
  | "time-check" | "progress" | "plan" | "profile" | "notifications"
  | "workout-preview" | "exercise-player" | "mid-session"
  | "workout-complete" | "human-escalation";

type TimeOption = "short" | "medium" | "long";
type TabKey = "dashboard" | "activity" | "plan" | "profile";
type CheckInReason = "pain" | "tired" | "time" | "stop" | null;
type MoodOption = "great" | "good" | "okay" | "rough" | null;

interface WorkoutState {
  name: string;
  duration: string;
  intensity: "Light" | "Moderate" | "High";
  focus: string[];
  selectedTime: TimeOption | null;
}

interface Exercise {
  name: string;
  sets: number;
  reps: string;
  equipment: string;
  muscleGroup: string;
  excluded?: boolean;
}

// ─── Data ──────────────────────────────────────────────────────────────────────
const BASE_WORKOUT: WorkoutState = {
  name: "Upper Body Strength",
  duration: "45 min",
  intensity: "Moderate",
  focus: ["Bench Press", "Shoulder Press", "Bent-over Rows", "Tricep Dips"],
  selectedTime: null,
};

const SOFTENED_WORKOUT: WorkoutState = {
  name: "Movement & Restore",
  duration: "30 min",
  intensity: "Light",
  focus: ["Shoulder Rolls", "Hip Circles", "Light Rows", "Breathwork"],
  selectedTime: null,
};

const TIME_VARIANTS: Record<TimeOption, { duration: string; focus: string[]; intensity: WorkoutState["intensity"] }> = {
  short:  { duration: "5 min",  focus: ["Shoulder Press", "Push-ups"],                                       intensity: "Light"    },
  medium: { duration: "15 min", focus: ["Bench Press", "Rows", "Shoulder Press"],                            intensity: "Moderate" },
  long:   { duration: "45 min", focus: ["Bench Press", "Shoulder Press", "Bent-over Rows", "Tricep Dips"],   intensity: "High"     },
};

const EXERCISES: Exercise[] = [
  { name: "Bench Press",     sets: 3, reps: "8 reps",  equipment: "Barbell, bench", muscleGroup: "Chest" },
  { name: "Shoulder Press",  sets: 3, reps: "10 reps", equipment: "Dumbbells",      muscleGroup: "Shoulders" },
  { name: "Bent-over Rows",  sets: 3, reps: "10 reps", equipment: "Barbell",        muscleGroup: "Back" },
  { name: "Tricep Dips",     sets: 3, reps: "12 reps", equipment: "Parallel bars",  muscleGroup: "Triceps" },
];

const ADAPTED_EXERCISES: Exercise[] = [
  { name: "Shoulder Press",  sets: 2, reps: "8 reps",  equipment: "Dumbbells",      muscleGroup: "Shoulders" },
  { name: "Banded Rows",     sets: 2, reps: "12 reps", equipment: "Resistance band", muscleGroup: "Back" },
];

const METRICS = [
  { id: "sessions",    label: "Sessions Completed", value: "24",   unit: "this month",    spark: [4,6,8,5,9,7,10,8,11,9,12,10,14,12], hasData: true  },
  { id: "session-len", label: "Avg. Session Length", value: "38",  unit: "min",           spark: [30,42,35,38,45,36,39,38,40,37,38,41,38,38], hasData: true },
  { id: "resting-hr",  label: "Resting Heart Rate",  value: "61",  unit: "bpm",           spark: [68,66,65,64,63,62,62,61,61,61,61,61,61,61], hasData: true },
  { id: "hip-flexor",  label: "Hip Flexor Range",    value: "+12°", unit: "vs. baseline", spark: [0,2,3,5,6,7,8,9,10,11,12],           hasData: true  },
  { id: "a1c",         label: "A1C",                 value: null,  unit: "%",             spark: [],                                   hasData: false },
];

// ─── Micro components ──────────────────────────────────────────────────────────

function Lbl({ children, color }: { children: React.ReactNode; color?: string }) {
  const { tokens: c } = useTheme();
  return (
    <span className="font-raj font-600 text-[11px] uppercase tracking-[0.08em]" style={{ color: color ?? c.textMuted }}>
      {children}
    </span>
  );
}

function CyanBadge({ children }: { children: React.ReactNode }) {
  const { tokens: c } = useTheme();
  return (
    <span
      className="font-raj font-600 text-[11px] uppercase tracking-[0.06em] px-2.5 py-0.5 rounded-full"
      style={{ backgroundColor: c.cyanDim, color: c.cyan, border: `1px solid ${c.cyanGlow}` }}
    >
      {children}
    </span>
  );
}

function IntensityBar({ level }: { level: WorkoutState["intensity"] }) {
  const { tokens: c } = useTheme();
  const pct = level === "Light" ? 33 : level === "Moderate" ? 66 : 100;
  return (
    <div className="flex items-center gap-2">
      <div className="h-1 w-16 rounded-full overflow-hidden" style={{ backgroundColor: c.border }}>
        <div
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: c.cyan, boxShadow: `0 0 6px ${c.cyan}` }}
        />
      </div>
      <span className="font-dm text-[14px]" style={{ color: c.textSub }}>{level}</span>
    </div>
  );
}

function SparkPath({ values }: { values: number[] }) {
  const { tokens: c } = useTheme();
  if (values.length < 2) return null;
  const W = 80, H = 32;
  const min = Math.min(...values), max = Math.max(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * W},${H - ((v - min) / range) * H}`);
  const last = pts[pts.length - 1].split(",");
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} fill="none" style={{ overflow: "visible" }}>
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="2" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <path d={`M${pts.join(" L")}`} stroke={c.cyan} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" filter="url(#glow)" opacity="0.9" />
      <circle cx={last[0]} cy={last[1]} r="3" fill={c.cyan} filter="url(#glow)" />
    </svg>
  );
}

function ProgressRing({ pct = 74, label = "DAILY GOAL REACHED" }: { pct?: number; label?: string }) {
  const { tokens: c } = useTheme();
  const r = 88, cx = 108, cy = 108;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;
  return (
    <div className="relative flex items-center justify-center" style={{ width: 216, height: 216 }}>
      <svg width="216" height="216" viewBox="0 0 216 216">
        <defs>
          <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#007EB8" /><stop offset="100%" stopColor="#14C8FF" />
          </linearGradient>
          <filter id="ringGlow"><feGaussianBlur stdDeviation="3" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={c.border} strokeWidth="10" />
        {pct > 0 && (
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="url(#ringGrad)" strokeWidth="10" strokeLinecap="round"
            strokeDasharray={`${dash} ${circ}`} strokeDashoffset={circ * 0.25}
            transform={`rotate(-90 ${cx} ${cy})`} filter="url(#ringGlow)" />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="font-dm font-600 text-[11px] uppercase tracking-[0.18em] mb-1" style={{ color: c.cyan }}>{label}</p>
        <p className="font-dm font-800 text-[38px] leading-none" style={{ color: c.cyan }}>{pct}%</p>
        <p className="font-dm font-700 text-[22px] leading-tight" style={{ color: c.text }}>
          8,450 <span className="font-500 text-[14px]" style={{ color: c.textSub }}>/ 11,500</span>
        </p>
        <p className="font-dm font-600 text-[11px] uppercase tracking-[0.14em] mt-0.5" style={{ color: c.textMuted }}>Steps</p>
      </div>
    </div>
  );
}

function StatCard({ label, value, sub, icon, bar, labelColor }: {
  label: string; value: string; sub: string; icon: React.ReactNode; bar?: number; labelColor?: string;
}) {
  const { tokens: c } = useTheme();
  return (
    <div className="rounded-2xl p-4 flex flex-col gap-2.5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
      <div className="flex items-center justify-between">
        <span className="font-dm font-600 text-[11px] uppercase tracking-[0.06em]" style={{ color: labelColor ?? c.textMuted }}>{label}</span>
        <div style={{ color: c.cyan }}>{icon}</div>
      </div>
      <p className="font-dm font-700 text-[20px] leading-tight" style={{ color: c.text }}>
        {value} <span className="font-500 text-[14px]" style={{ color: c.textSub }}>{sub}</span>
      </p>
      {bar !== undefined && (
        <div className="h-1 rounded-full mt-1" style={{ backgroundColor: c.border }}>
          <div className="h-full rounded-full" style={{ width: `${bar}%`, background: `linear-gradient(90deg, ${c.cyanDeep}, ${c.cyan})`, boxShadow: `0 0 6px ${c.cyanGlow}` }} />
        </div>
      )}
    </div>
  );
}

function WorkoutCard({ workout, badge, onClick }: { workout: WorkoutState; badge?: string; onClick?: () => void }) {
  const { tokens: c } = useTheme();
  return (
    <div
      className="rounded-2xl p-5 transition-all duration-150"
      style={{ backgroundColor: c.surface, border: `1px solid ${c.border}`, cursor: onClick ? "pointer" : "default" }}
      onClick={onClick}
      onMouseEnter={(e) => { if (onClick) (e.currentTarget as HTMLDivElement).style.borderColor = c.cyan; }}
      onMouseLeave={(e) => { if (onClick) (e.currentTarget as HTMLDivElement).style.borderColor = c.border; }}
    >
      {badge && <div className="mb-3"><CyanBadge>{badge}</CyanBadge></div>}
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="font-dm font-700 text-[18px] leading-tight" style={{ color: c.text }}>{workout.name}</p>
          <p className="font-dm text-[13px] mt-1" style={{ color: c.textSub }}>{workout.duration}</p>
        </div>
        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: c.cyanDim, border: `1px solid ${c.cyanGlow}` }}>
          {onClick ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M6 4l8 5-8 5V4Z" fill={c.cyan} />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 6h14M2 12h14M6 2v14M12 2v14" stroke={c.cyan} strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </div>
      </div>
      <IntensityBar level={workout.intensity} />
      <div className="mt-4 pt-4 flex flex-wrap gap-x-4 gap-y-2" style={{ borderTop: `1px solid ${c.border}` }}>
        {workout.focus.map((f) => (
          <span key={f} className="flex items-center gap-1.5 font-dm text-[14px]" style={{ color: c.textSub }}>
            <span className="w-1 h-1 rounded-full" style={{ backgroundColor: c.cyan }} />
            {f}
          </span>
        ))}
      </div>
      {onClick && (
        <p className="font-dm text-[14px] mt-3 text-center" style={{ color: c.textMuted }}>Tap to preview workout →</p>
      )}
    </div>
  );
}

function PrimaryCTA({ label, onClick, loading = false, disabled = false }: {
  label: string; onClick: () => void; loading?: boolean; disabled?: boolean;
}) {
  const { tokens: c } = useTheme();
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl font-dm font-700 text-[15px] tracking-wide transition-all duration-150 active:scale-[0.97]"
      style={{
        padding: "17px 24px",
        background: disabled ? c.border : loading ? `linear-gradient(90deg, ${c.cyanDeep}, ${c.cyan})` : `linear-gradient(90deg, ${c.cyanDeep}, ${c.cyan})`,
        color: disabled ? c.textMuted : c.text,
        boxShadow: disabled ? "none" : `0 4px 24px ${c.cyanGlow}`,
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <svg className="animate-spin" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="white" strokeWidth="2" strokeOpacity="0.3" />
            <path d="M8 2a6 6 0 0 1 6 6" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Loading…
        </span>
      ) : label}
    </button>
  );
}

function SecondaryCTA({ label, onClick, danger }: { label: string; onClick: () => void; danger?: boolean }) {
  const { tokens: c } = useTheme();
  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl font-dm text-[14px] transition-all duration-150"
      style={{
        padding: "16px 24px",
        border: `1px solid ${danger ? "rgba(255,80,80,0.35)" : c.border}`,
        color: danger ? "#FF6B6B" : c.textSub,
        backgroundColor: danger ? "rgba(255,80,80,0.06)" : "transparent",
      }}
    >
      {label}
    </button>
  );
}

function BackButton({ onPress, label = "Back" }: { onPress: () => void; label?: string }) {
  const { tokens: c } = useTheme();
  return (
    <button
      onClick={onPress}
      className="inline-flex items-center gap-2 font-dm text-[13px] transition-colors"
      style={{ color: c.textSub }}
      onMouseEnter={(e) => (e.currentTarget.style.color = c.cyan)}
      onMouseLeave={(e) => (e.currentTarget.style.color = c.textSub)}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M10 12.5L5.5 8 10 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      {label}
    </button>
  );
}

// ─── App Header ────────────────────────────────────────────────────────────────

function AppHeader({ onScreen, onNavigate }: { onScreen: Screen; onNavigate: (s: Screen) => void }) {
  const { tokens: c, isDark, toggleTheme } = useTheme();
  const [showThemePopup, setShowThemePopup] = useState(false);
  const UNREAD = 3;
  return (
    <div className="relative flex items-center px-5 pt-10 pb-4" style={{ borderBottom: `1px solid ${c.border}` }}>
      <button className="flex items-center gap-3" onClick={() => onNavigate("profile")}>
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center font-dm font-700 text-[13px]"
          style={{ background: `linear-gradient(135deg, ${c.cyanDeep}, ${c.cyan})`, color: "#FFFFFF", boxShadow: `0 0 12px ${c.cyanGlow}` }}
        >A</div>
        <span className="font-dm text-[13px]" style={{ color: c.textSub }}>Hi, Alex R.</span>
      </button>
      <button className="absolute left-1/2 -translate-x-1/2 font-raj font-700 text-[16px] tracking-[0.1em]" style={{ color: c.cyan, textShadow: isDark ? `0 0 12px ${c.cyan}` : "none" }} onClick={() => onNavigate("home-standard")}>FITFUEL</button>
      <div className="flex items-center gap-3 ml-auto">
        {/* Bell */}
        <button
          className="relative w-8 h-8 flex items-center justify-center"
          style={{ color: onScreen === "notifications" ? c.cyan : c.textSub }}
          onClick={() => onNavigate("notifications")}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 2C6.24 2 4 4.24 4 7v4l-1.5 1.5V14h13v-1.5L14 11V7c0-2.76-2.24-5-5-5Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M9 17a2 2 0 0 0 2-2H7a2 2 0 0 0 2 2Z" fill="currentColor" />
          </svg>
          {UNREAD > 0 && onScreen !== "notifications" && (
            <span
              className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center font-dm font-700 text-[9px]"
              style={{ backgroundColor: c.cyan, color: "#0B0F1A" }}
            >{UNREAD}</span>
          )}
        </button>
        {/* Theme toggle button */}
        <div className="relative">
          <button
            className="w-8 h-8 flex items-center justify-center"
            style={{ color: showThemePopup ? c.cyan : c.textSub }}
            onClick={() => setShowThemePopup((v) => !v)}
          >
            {isDark ? (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M15 9.5A6.5 6.5 0 0 1 8.5 3a6.5 6.5 0 1 0 6.5 6.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.4" />
                <path d="M9 1v2M9 15v2M1 9h2M15 9h2M3.22 3.22l1.41 1.41M13.36 13.36l1.42 1.42M3.22 14.78l1.41-1.41M13.36 4.64l1.42-1.42" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>
            )}
          </button>
          {showThemePopup && (
            <div
              className="absolute right-0 top-10 z-50 rounded-2xl overflow-hidden"
              style={{
                backgroundColor: c.surface,
                border: `1px solid ${c.border}`,
                boxShadow: isDark ? `0 16px 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)` : `0 8px 32px rgba(0,0,0,0.15)`,
                width: 160,
              }}
            >
              <div className="px-4 pt-3 pb-2">
                <p className="font-raj text-[11px] tracking-[0.08em] uppercase" style={{ color: c.textMuted }}>Appearance</p>
              </div>
              {(["dark", "light"] as const).map((mode) => {
                const active = isDark ? mode === "dark" : mode === "light";
                return (
                  <button
                    key={mode}
                    className="w-full flex items-center gap-3 px-4 py-3 transition-colors"
                    style={{ backgroundColor: active ? c.cyanDim : "transparent", color: active ? c.cyan : c.textSub }}
                    onClick={() => { if (active) { setShowThemePopup(false); return; } toggleTheme(); setShowThemePopup(false); }}
                  >
                    <span className="flex-shrink-0">
                      {mode === "dark" ? (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <circle cx="7" cy="7" r="2" stroke="currentColor" strokeWidth="1.3" />
                          <path d="M7 1v1.5M7 11.5V13M1 7h1.5M11.5 7H13M2.7 2.7l1.1 1.1M10.2 10.2l1.1 1.1M2.7 11.3l1.1-1.1M10.2 3.8l1.1-1.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                      ) : (
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M12 7.4A5 5 0 0 1 6.6 2 5 5 0 1 0 12 7.4Z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                        </svg>
                      )}
                    </span>
                    <span className="font-dm text-[13px] capitalize">{mode}</span>
                    {active && (
                      <span className="ml-auto">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    )}
                  </button>
                );
              })}
              <div className="h-2" />
            </div>
          )}
        </div>
        {/* Dev nav button */}
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg border text-[9px] font-raj font-700 uppercase tracking-wider"
          style={{ borderColor: c.border, color: c.textMuted }}
          onClick={() => {
            const order: Screen[] = ["home-standard","home-gap","home-rest","time-check","progress","workout-preview","exercise-player","mid-session","workout-complete","human-escalation"];
            const cur = order.indexOf(onScreen);
            onNavigate(order[(cur + 1) % order.length]);
          }}
        >⇄</button>
      </div>
    </div>
  );
}

// ─── Tab bar ───────────────────────────────────────────────────────────────────

function TabBar({ active, onChange }: { active: TabKey; onChange: (t: TabKey) => void }) {
  const { tokens: c } = useTheme();
  const tabs: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: "dashboard", label: "Dashboard", icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="2" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><rect x="12" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><rect x="2" y="12" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><rect x="12" y="12" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" /></svg> },
    { key: "activity",  label: "Activity",  icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M2 14l4-5 3 3 4-6 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg> },
    { key: "plan",      label: "Plan",      icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" /><path d="M7 3v14M13 3v14M3 8h14M3 13h14" stroke="currentColor" strokeWidth="1.2" /></svg> },
    { key: "profile",   label: "Profile",   icon: <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><circle cx="10" cy="7" r="3.5" stroke="currentColor" strokeWidth="1.5" /><path d="M3 18c0-3.87 3.13-7 7-7s7 3.13 7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg> },
  ];
  return (
    <div className="flex items-center justify-around px-2 pt-2 pb-6" style={{ borderTop: `1px solid ${c.border}`, backgroundColor: c.neutral }}>
      {tabs.map(({ key, label, icon }) => {
        const isActive = active === key;
        return (
          <button key={key} onClick={() => onChange(key)} className="flex flex-col items-center gap-1 min-w-[56px]" style={{ color: isActive ? c.cyan : c.textMuted }}>
            <div style={{ filter: isActive ? `drop-shadow(0 0 6px ${c.cyan})` : "none" }}>{icon}</div>
            <span className="font-raj font-600 text-[11px] uppercase tracking-[0.05em]" style={{ color: isActive ? c.cyan : c.textMuted }}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Home screens ──────────────────────────────────────────────────────────────

function HomeStandard({ workout, onTimeCheck, onProgress, onStartWorkout }: {
  workout: WorkoutState; onTimeCheck: () => void; onProgress: () => void; onStartWorkout: () => void;
}) {
  const { tokens: c } = useTheme();
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
      <div className="mb-2">
        <h1 className="font-dm font-700 text-[21px]" style={{ color: c.text }}>Good Morning, Alex!</h1>
        <p className="font-dm font-500 text-[14px] mt-1.5" style={{ color: c.textSub }}>{"Let's hit your goals today."}</p>
      </div>
      <div className="rounded-2xl px-4 py-5 flex flex-col items-center" style={{ backgroundColor: c.neutral, border: `1px solid ${c.border}` }}>
        <div className="flex w-full items-center justify-between mb-4">
          <span className="font-raj font-700 text-[13px] uppercase tracking-[0.08em]" style={{ color: c.textSub }}>Today's Progress</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: c.textMuted }}><path d="M6 12l4-4-4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <ProgressRing pct={74} label="Daily Goal Reached" />
        <div className="flex justify-around w-full mt-5 pt-4" style={{ borderTop: `1px solid ${c.border}` }}>
          <div className="text-center">
            <p className="font-dm font-700 text-[17px]" style={{ color: c.text }}>7.1 <span className="text-[14px] font-500" style={{ color: c.textSub }}>km</span></p>
            <p className="font-dm font-500 text-[11px]" style={{ color: c.textMuted }}>Distance</p>
          </div>
          <div className="w-px" style={{ backgroundColor: c.border }} />
          <div className="text-center">
            <p className="font-dm font-700 text-[17px]" style={{ color: c.text }}>512 <span className="text-[14px] font-500" style={{ color: c.textSub }}>kcal</span></p>
            <p className="font-dm font-500 text-[11px]" style={{ color: c.textMuted }}>Active Burn</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Active Cal" value="785" sub="/ 1000" bar={78.5}
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1C5 4 2 7 5 10s5 1 5 5" stroke={c.cyan} strokeWidth="1.4" strokeLinecap="round" /></svg>} />
        <StatCard label="Workouts" value="4/5" sub="days" bar={80}
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8h2M12 8h2M4 8V5M12 8V5M4 5h8M6 11h4" stroke={c.cyan} strokeWidth="1.4" strokeLinecap="round" /></svg>} />
        <StatCard label="Sleep" value="7h 15m" sub="/ 8h" bar={90}
          icon={<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M9 2A6 6 0 1 1 2.5 9.5 5 5 0 0 0 9 2Z" stroke={c.cyan} strokeWidth="1.4" strokeLinecap="round" /></svg>} />
      </div>
      <div>
        <div className="flex items-center justify-between mb-3">
          <Lbl>Today's Workout</Lbl>
          <span className="font-dm text-[11px]" style={{ color: c.textMuted }}>Week 7 · Day 4</span>
        </div>
        {/* Selected instance — tappable to enter workout flow */}
        <WorkoutCard
          workout={workout}
          badge={workout.selectedTime ? `${workout.selectedTime === "short" ? "~5" : workout.selectedTime === "medium" ? "~15" : "~45"} min adjusted` : undefined}
          onClick={onStartWorkout}
        />
      </div>
      <div className="space-y-3 pb-2">
        <PrimaryCTA
          label={`Start ${workout.name}`}
          onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); onStartWorkout(); }, 600); }}
          loading={loading}
        />
        <SecondaryCTA label="I have less / more time" onClick={onTimeCheck} />
      </div>
    </div>
  );
}

function HomeGap({ onTimeCheck, onStartWorkout }: { onTimeCheck: () => void; onStartWorkout: () => void }) {
  const { tokens: c } = useTheme();
  const [loading, setLoading] = useState(false);
  return (
    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
      <div>
        <h1 className="font-dm font-800 text-[24px]" style={{ color: c.text }}>Good to have you back.</h1>
        <p className="font-dm text-[14px] mt-0.5" style={{ color: c.textSub }}>We put together something that should feel good today.</p>
      </div>
      <div className="rounded-2xl px-4 py-5 flex flex-col items-center" style={{ backgroundColor: c.neutral, border: `1px solid ${c.border}` }}>
        <div className="flex w-full items-center justify-between mb-4"><Lbl>Today's Progress</Lbl></div>
        <ProgressRing pct={0} label="Ready to Start" />
        <p className="font-dm text-[13px] text-center mt-4 px-4" style={{ color: c.textSub }}>{"Ease back in — no pressure. We've softened today's session."}</p>
      </div>
      <div>
        <div className="flex items-center justify-between mb-3"><Lbl>Today's Workout</Lbl><CyanBadge>Adapted</CyanBadge></div>
        <WorkoutCard workout={SOFTENED_WORKOUT} onClick={onStartWorkout} />
      </div>
      <div className="space-y-3 pb-2">
        <PrimaryCTA label="Start today's session" onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); onStartWorkout(); }, 600); }} loading={loading} />
        <SecondaryCTA label="I have less / more time" onClick={onTimeCheck} />
      </div>
    </div>
  );
}

function HomeRest({ onProgress }: { onProgress: () => void }) {
  const { tokens: c } = useTheme();
  return (
    <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
      <div>
        <h1 className="font-dm font-800 text-[24px]" style={{ color: c.text }}>Rest Day.</h1>
        <p className="font-dm text-[14px] mt-0.5" style={{ color: c.textSub }}>{"Recovery is part of training. You've earned this."}</p>
      </div>
      <div className="rounded-2xl px-4 py-5 flex flex-col items-center" style={{ backgroundColor: c.neutral, border: `1px solid ${c.border}` }}>
        <ProgressRing pct={100} label="Goal Complete" />
        <p className="font-dm text-[13px] text-center mt-4 px-4" style={{ color: c.textSub }}>Your body adapts during rest. Today counts.</p>
      </div>
      <div className="rounded-2xl p-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
        <Lbl>Tomorrow</Lbl>
        <p className="font-dm font-700 text-[18px] mt-2" style={{ color: c.text }}>Lower Body Power</p>
        <p className="font-dm text-[13px] mt-1 mb-4" style={{ color: c.textSub }}>50 min · Moderate–High</p>
        <IntensityBar level="High" />
        <div className="mt-4 pt-4 flex flex-wrap gap-x-4 gap-y-2" style={{ borderTop: `1px solid ${c.border}` }}>
          {["Squats", "Deadlifts", "Lunges", "Calf Raises"].map((f) => (
            <span key={f} className="flex items-center gap-1.5 font-dm text-[14px]" style={{ color: c.textSub }}>
              <span className="w-1 h-1 rounded-full" style={{ backgroundColor: c.cyan }} />{f}
            </span>
          ))}
        </div>
      </div>
      <p className="font-dm text-center text-[13px]" style={{ color: c.textMuted }}>
        Or log a metric in{" "}
        <button onClick={onProgress} className="underline min-h-[24px]" style={{ color: c.textSub }}>Progress</button>.
      </p>
    </div>
  );
}

// ─── Time Check ────────────────────────────────────────────────────────────────

function TimeCheck({ onConfirm, onCancel, hasPainFlag }: { onConfirm: (t: TimeOption) => void; onCancel: () => void; hasPainFlag: boolean }) {
  const { tokens: c } = useTheme();
  const [selected, setSelected] = useState<TimeOption | null>(null);
  const options: { key: TimeOption; label: string; duration: string; desc: string; recommended?: boolean }[] = [
    { key: "short",  label: "Short",        duration: "~5 min",  desc: "One key move — quick, focused, done.",          recommended: hasPainFlag },
    { key: "medium", label: "Medium",       duration: "~15 min", desc: "The essentials, trimmed to what matters most.", recommended: !hasPainFlag },
    { key: "long",   label: "Full Session", duration: "~45 min", desc: "The complete workout, as planned." },
  ];
  return (
    <div className="flex-1 flex flex-col px-5 py-5 overflow-y-auto">
      <div className="mb-6"><BackButton onPress={onCancel} /></div>
      <div className="mb-6">
        <h2 className="font-dm font-800 text-[24px]" style={{ color: c.text }}>How much time<br /><span style={{ color: c.cyan }}>do you have?</span></h2>
        <p className="font-dm text-[14px] mt-1" style={{ color: c.textSub }}>{"We'll shape today's session around your answer."}</p>
      </div>
      <div className="space-y-3 flex-1">
        {options.map(({ key, label, duration, desc, recommended }) => {
          const sel = selected === key;
          return (
            <button key={key} onClick={() => setSelected(key)} className="w-full text-left rounded-2xl p-5 transition-all duration-150"
              style={{ backgroundColor: sel ? c.cyanDim : c.surface, border: `1px solid ${sel ? c.cyan : c.border}`, boxShadow: sel ? `0 0 18px ${c.cyanDim}` : "none" }}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center" style={{ borderColor: sel ? c.cyan : c.textMuted }}>
                    {sel && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.cyan }} />}
                  </div>
                  <span className="font-dm font-700 text-[15px]" style={{ color: c.text }}>{label}</span>
                  {recommended && <CyanBadge>suggested</CyanBadge>}
                </div>
                <span className="font-raj font-600 text-[13px]" style={{ color: sel ? c.cyan : c.textMuted }}>{duration}</span>
              </div>
              <p className="font-dm text-[13px] leading-relaxed pl-7" style={{ color: c.textSub }}>{desc}</p>
              {key === "long" && hasPainFlag && <p className="font-dm text-[11px] italic pl-7 mt-1.5" style={{ color: c.textMuted }}>A shorter option may feel better given your recent flag.</p>}
            </button>
          );
        })}
      </div>
      <div className="mt-6 space-y-3">
        <PrimaryCTA label="Update today's workout" onClick={() => selected && onConfirm(selected)} />
        <SecondaryCTA label="Cancel" onClick={onCancel} />
      </div>
    </div>
  );
}

// ─── Progress ──────────────────────────────────────────────────────────────────

function Progress({ onBack }: { onBack: () => void }) {
  const { tokens: c } = useTheme();
  const [logTarget, setLogTarget] = useState<string | null>(null);
  const [logValue, setLogValue] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const handleSave = (id: string) => {
    if (!logValue.trim()) return;
    setSavedId(id); setLogTarget(null); setLogValue("");
    setTimeout(() => setSavedId(null), 2500);
  };
  return (
    <div className="flex-1 overflow-y-auto px-5 py-5">
      <div className="flex items-center justify-between mb-6">
        <BackButton onPress={onBack} />
        {savedId && <span className="font-raj font-600 text-[14px]" style={{ color: c.cyan }}>Saved ✓</span>}
      </div>
      <div className="mb-6">
        <h2 className="font-dm font-800 text-[24px]" style={{ color: c.text }}>Your <span style={{ color: c.cyan }}>Progress</span></h2>
        <p className="font-dm text-[13px] mt-1" style={{ color: c.textSub }}>Functional markers and health signals — not a number on a scale.</p>
      </div>
      <div className="rounded-2xl p-5 mb-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
        <div className="flex items-center justify-between mb-4"><Lbl>This Week's Stats</Lbl></div>
        <div className="grid grid-cols-2 gap-4">
          {[{ label: "Avg Heart Rate", value: "132 bpm", spark: [120,128,125,132,130,135,132] }, { label: "Active Mins", value: "420 min", spark: [55,60,58,62,65,58,62] }].map((s) => (
            <div key={s.label}><SparkPath values={s.spark} /><p className="font-dm font-700 text-[16px] mt-1.5" style={{ color: c.text }}>{s.value}</p><p className="font-dm text-[11px]" style={{ color: c.textMuted }}>{s.label}</p></div>
          ))}
        </div>
      </div>
      <div className="space-y-4 mb-4">
        {METRICS.map((m) => (
          <div key={m.id} className="rounded-2xl p-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <div className="flex items-start justify-between mb-2"><Lbl>{m.label}</Lbl>{m.hasData && <SparkPath values={m.spark} />}</div>
            {m.hasData ? (
              <>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <p className="font-dm font-800 text-[28px] leading-none" style={{ color: c.text }}>{m.value}</p>
                  <p className="font-dm text-[14px]" style={{ color: c.textSub }}>{m.unit}</p>
                </div>
                {logTarget === m.id ? (
                  <div className="mt-4 space-y-2">
                    <input autoFocus type="text" placeholder={`Enter value in ${m.unit}`} value={logValue} onChange={(e) => setLogValue(e.target.value)}
                      className="w-full rounded-xl px-4 py-3 font-dm text-[14px] outline-none" style={{ backgroundColor: c.bg, border: `1px solid ${c.border}`, color: c.text }}
                      onFocus={(e) => (e.target.style.borderColor = c.cyan)} onBlur={(e) => (e.target.style.borderColor = c.border)} />
                    <div className="flex gap-2">
                      <button onClick={() => handleSave(m.id)} className="flex-1 py-2.5 rounded-xl font-dm font-700 text-[13px]" style={{ background: `linear-gradient(90deg, ${c.cyanDeep}, ${c.cyan})`, color: c.text }}>Save</button>
                      <button onClick={() => { setLogTarget(null); setLogValue(""); }} className="px-4 py-2.5 rounded-xl font-dm text-[13px]" style={{ border: `1px solid ${c.border}`, color: c.textSub }}>Cancel</button>
                    </div>
                  </div>
                ) : <button onClick={() => setLogTarget(m.id)} className="mt-3 font-dm text-[14px] min-h-[24px] py-0.5" style={{ color: c.textMuted }} onMouseEnter={(e) => (e.currentTarget.style.color = c.cyan)} onMouseLeave={(e) => (e.currentTarget.style.color = c.textMuted)}>+ Log today's value</button>}
              </>
            ) : (
              <div className="mt-2">
                <p className="font-dm text-[13px] italic" style={{ color: c.textMuted }}>Log a few more days to see a trend.</p>
                {logTarget === m.id ? (
                  <div className="mt-3 space-y-2">
                    <input autoFocus type="text" placeholder={`Enter value in ${m.unit}`} value={logValue} onChange={(e) => setLogValue(e.target.value)} className="w-full rounded-xl px-4 py-3 font-dm text-[14px] outline-none" style={{ backgroundColor: c.bg, border: `1px solid ${c.border}`, color: c.text }} />
                    <div className="flex gap-2">
                      <button onClick={() => handleSave(m.id)} className="flex-1 py-2.5 rounded-xl font-dm font-700 text-[13px]" style={{ background: `linear-gradient(90deg, ${c.cyanDeep}, ${c.cyan})`, color: c.text }}>Save</button>
                      <button onClick={() => { setLogTarget(null); setLogValue(""); }} className="px-4 py-2.5 rounded-xl font-dm text-[13px]" style={{ border: `1px solid ${c.border}`, color: c.textSub }}>Cancel</button>
                    </div>
                  </div>
                ) : <button onClick={() => setLogTarget(m.id)} className="mt-2 font-dm text-[14px] min-h-[24px] py-0.5" style={{ color: c.textMuted }} onMouseEnter={(e) => (e.currentTarget.style.color = c.cyan)} onMouseLeave={(e) => (e.currentTarget.style.color = c.textMuted)}>+ Log first entry</button>}
              </div>
            )}
          </div>
        ))}
      </div>
      <SecondaryCTA label="Back to Today" onClick={onBack} />
    </div>
  );
}

// ─── Workout flow screens ──────────────────────────────────────────────────────

function WorkoutPreview({ workout, exercises, hasPainFlag, onBegin, onNotNow }: {
  workout: WorkoutState; exercises: Exercise[]; hasPainFlag: boolean;
  onBegin: () => void; onNotNow: () => void;
}) {
  const { tokens: c } = useTheme();
  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="px-5 pt-5 pb-3">
        <BackButton onPress={onNotNow} label="Not now" />
        <h2 className="font-dm font-800 text-[24px] mt-4" style={{ color: c.text }}>{workout.name}</h2>
        <div className="flex items-center gap-4 mt-2">
          <span className="font-dm text-[13px]" style={{ color: c.textSub }}>{workout.duration}</span>
          <span style={{ color: c.border }}>·</span>
          <IntensityBar level={workout.intensity} />
        </div>
      </div>

      {hasPainFlag && (
        <div className="mx-5 mb-3 rounded-xl px-4 py-3 flex items-start gap-3"
          style={{ backgroundColor: "rgba(20,200,255,0.07)", border: `1px solid ${c.cyanGlow}` }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 mt-0.5">
            <circle cx="8" cy="8" r="7" stroke={c.cyan} strokeWidth="1.4" />
            <path d="M8 5v4M8 11v.5" stroke={c.cyan} strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <p className="font-dm text-[14px] leading-relaxed" style={{ color: c.textSub }}>
            Movements flagged by your pain report have already been excluded from this session.
          </p>
        </div>
      )}

      <div className="px-5 mb-3">
        <div className="flex items-center justify-between mb-3">
          <Lbl>Exercise list</Lbl>
          <Lbl>{exercises.length} exercises</Lbl>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 space-y-3">
        {exercises.map((ex, i) => (
          <div key={ex.name} className="rounded-2xl p-4 flex items-center gap-4" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 font-raj font-700 text-[13px]"
              style={{ backgroundColor: c.cyanDim, color: c.cyan }}>
              {i + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-dm font-600 text-[15px]" style={{ color: c.text }}>{ex.name}</p>
              <p className="font-dm text-[14px]" style={{ color: c.textSub }}>{ex.sets} sets · {ex.reps} · {ex.muscleGroup}</p>
            </div>
            <p className="font-dm text-[11px] text-right flex-shrink-0" style={{ color: c.textMuted }}>{ex.equipment}</p>
          </div>
        ))}
        <div className="h-4" />
      </div>

      <div className="px-5 py-4 space-y-3" style={{ borderTop: `1px solid ${c.border}` }}>
        <PrimaryCTA label="Begin Workout" onClick={onBegin} />
        <SecondaryCTA label="Not now" onClick={onNotNow} />
      </div>
    </div>
  );
}

function ExercisePlayer({ exercises, onFinish, onSomethingWrong }: {
  exercises: Exercise[]; onFinish: (completed: number) => void; onSomethingWrong: () => void;
}) {
  const { tokens: c } = useTheme();
  const [current, setCurrent] = useState(0);
  const [skipped, setSkipped] = useState<Set<number>>(new Set());
  const [repsLog, setRepsLog] = useState<Record<number, string>>({});
  const [showLog, setShowLog] = useState(false);

  const ex = exercises[current];
  const isLast = current === exercises.length - 1;
  const progress = (current / exercises.length) * 100;

  const advance = () => {
    if (isLast) {
      const done = exercises.length - skipped.size;
      onFinish(done);
    } else {
      setCurrent((c) => c + 1);
      setShowLog(false);
    }
  };

  const skip = () => {
    setSkipped((s) => new Set(s).add(current));
    advance();
  };

  return (
    <div className="flex-1 flex flex-col px-5 py-5 overflow-hidden">
      {/* Progress bar */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <Lbl>Exercise {current + 1} of {exercises.length}</Lbl>
          <button onClick={onSomethingWrong} className="font-dm text-[14px] flex items-center gap-1.5 transition-colors min-h-[24px]"
            style={{ color: "#FF6B6B" }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = "0.75")}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = "1")}>
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <path d="M6.5 2v5M6.5 9.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="6.5" cy="6.5" r="5.5" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            {"Something's wrong"}
          </button>
        </div>
        <div className="h-1 w-full rounded-full" style={{ backgroundColor: c.border }}>
          <div className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${c.cyanDeep}, ${c.cyan})`, boxShadow: `0 0 6px ${c.cyanGlow}` }} />
        </div>
      </div>

      {/* Main exercise card */}
      <div className="rounded-2xl p-6 flex-1 flex flex-col justify-center mb-5"
        style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6 mx-auto"
          style={{ backgroundColor: c.cyanDim, border: `1px solid ${c.cyanGlow}`, boxShadow: `0 0 24px ${c.cyanDim}` }}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="M4 14h4M20 14h4M8 14V9M20 14V9M8 9h12M10 19h8" stroke={c.cyan} strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <p className="font-raj font-600 text-[11px] uppercase tracking-[0.07em] text-center mb-2" style={{ color: c.textMuted }}>{ex.muscleGroup}</p>
        <h2 className="font-dm font-800 text-[28px] text-center leading-tight mb-3" style={{ color: c.text }}>{ex.name}</h2>
        <div className="flex justify-center gap-6 mb-6">
          <div className="text-center">
            <p className="font-raj font-700 text-[22px]" style={{ color: c.text }}>{ex.sets}</p>
            <p className="font-dm text-[11px]" style={{ color: c.textMuted }}>Sets</p>
          </div>
          <div className="w-px" style={{ backgroundColor: c.border }} />
          <div className="text-center">
            <p className="font-raj font-700 text-[22px]" style={{ color: c.text }}>{ex.reps}</p>
            <p className="font-dm text-[11px]" style={{ color: c.textMuted }}>Target</p>
          </div>
        </div>
        <p className="font-dm text-[14px] text-center" style={{ color: c.textMuted }}>Equipment: {ex.equipment}</p>
      </div>

      {/* Optional rep log */}
      {showLog ? (
        <div className="rounded-xl px-4 py-3 mb-4 flex items-center gap-3" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          <span className="font-dm text-[13px]" style={{ color: c.textSub }}>Reps/weight:</span>
          <input
            autoFocus type="text" placeholder="e.g. 8 × 60 kg"
            value={repsLog[current] ?? ""}
            onChange={(e) => setRepsLog((r) => ({ ...r, [current]: e.target.value }))}
            className="flex-1 bg-transparent font-dm text-[14px] outline-none"
            style={{ color: c.text }}
          />
          <button onClick={() => setShowLog(false)} className="w-6 h-6 flex items-center justify-center" style={{ color: c.textMuted }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
        </div>
      ) : (
        <button onClick={() => setShowLog(true)} className="font-dm text-[14px] mb-4 text-center min-h-[24px]"
          style={{ color: c.textMuted }}
          onMouseEnter={(e) => (e.currentTarget.style.color = c.cyan)}
          onMouseLeave={(e) => (e.currentTarget.style.color = c.textMuted)}>
          + Log reps / weight (optional)
        </button>
      )}

      <div className="space-y-3">
        <PrimaryCTA label={isLast ? "Finish workout" : "Next exercise"} onClick={advance} />
        <button onClick={skip} className="w-full font-dm text-[13px] py-2" style={{ color: c.textMuted }}>
          Skip this exercise
        </button>
      </div>
    </div>
  );
}

function MidSessionCheckIn({ onContinueAdapted, onGetHelp, onEndHere }: {
  onContinueAdapted: () => void; onGetHelp: () => void; onEndHere: () => void;
}) {
  const { tokens: c } = useTheme();
  const [reason, setReason] = useState<CheckInReason>(null);
  const [bodyNote, setBodyNote] = useState("");

  const reasons: { key: CheckInReason; label: string; desc: string }[] = [
    { key: "pain",  label: "Pain or discomfort", desc: "Something doesn't feel right physically." },
    { key: "tired", label: "Too tired",           desc: "I'd like to lighten this up." },
    { key: "time",  label: "Out of time",         desc: "I have less time than expected." },
    { key: "stop",  label: "I just want to stop", desc: "No explanation needed — that's fine." },
  ];

  const handlePrimary = () => {
    if (reason === "pain") onGetHelp();
    else if (reason === "stop") onEndHere();
    else onContinueAdapted();
  };

  const primaryLabel =
    reason === "pain" ? "Get help" :
    reason === "stop" ? "End workout here" :
    "Continue with adjusted workout";

  return (
    <div className="flex-1 flex flex-col px-5 py-5 overflow-y-auto">
      <div className="mb-6">
        <h2 className="font-dm font-800 text-[24px]" style={{ color: c.text }}>{"What's going on?"}</h2>
        <p className="font-dm text-[14px] mt-1" style={{ color: c.textSub }}>{"Any reason is valid — we'll route accordingly."}</p>
      </div>
      <div className="space-y-3 flex-1">
        {reasons.map(({ key, label, desc }) => {
          const sel = reason === key;
          return (
            <button key={key!} onClick={() => setReason(key)} className="w-full text-left rounded-2xl p-5 transition-all duration-150"
              style={{ backgroundColor: sel ? c.cyanDim : c.surface, border: `1px solid ${sel ? c.cyan : c.border}` }}>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center" style={{ borderColor: sel ? c.cyan : c.textMuted }}>
                  {sel && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.cyan }} />}
                </div>
                <span className="font-dm font-700 text-[15px]" style={{ color: c.text }}>{label}</span>
              </div>
              <p className="font-dm text-[13px] pl-7" style={{ color: c.textSub }}>{desc}</p>
              {sel && key === "pain" && (
                <div className="mt-3 pl-7">
                  <input autoFocus type="text" placeholder="Body location (optional)"
                    value={bodyNote} onChange={(e) => setBodyNote(e.target.value)}
                    className="w-full rounded-xl px-3 py-2.5 font-dm text-[13px] outline-none"
                    style={{ backgroundColor: c.bg, border: `1px solid ${c.border}`, color: c.text }} />
                </div>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-6 space-y-3">
        <PrimaryCTA label={primaryLabel} onClick={handlePrimary} disabled={!reason} />
        <SecondaryCTA label="End workout here" onClick={onEndHere} danger />
      </div>
    </div>
  );
}

function WorkoutComplete({ completedCount, totalCount, wasGapSession, onDone }: {
  completedCount: number; totalCount: number; wasGapSession: boolean; onDone: () => void;
}) {
  const { tokens: c } = useTheme();
  const [mood, setMood] = useState<MoodOption>(null);
  const moods: { key: MoodOption; label: string; emoji: string }[] = [
    { key: "great", label: "Great",  emoji: "💪" },
    { key: "good",  label: "Good",   emoji: "👍" },
    { key: "okay",  label: "Okay",   emoji: "🤷" },
    { key: "rough", label: "Rough",  emoji: "😮‍💨" },
  ];
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="flex-1 flex flex-col px-5 py-5 overflow-y-auto">
      <div className="flex flex-col items-center py-6 mb-6">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-5"
          style={{ background: `linear-gradient(135deg, ${c.cyanDeep}, ${c.cyan})`, boxShadow: `0 0 32px ${c.cyanGlow}` }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M8 16l6 6 10-12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="font-dm font-800 text-[28px] text-center" style={{ color: c.text }}>Session done.</h2>
        <p className="font-dm text-[15px] text-center mt-1" style={{ color: c.textSub }}>
          {wasGapSession ? "A solid session." : "Well done."}
        </p>
      </div>

      {/* Stats — factual, no evaluative framing */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Exercises", value: `${completedCount}/${totalCount}` },
          { label: "Complete",  value: `${pct}%` },
          { label: "Duration",  value: "38 min" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl p-4 text-center" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <p className="font-raj font-700 text-[22px]" style={{ color: c.cyan }}>{s.value}</p>
            <p className="font-dm text-[11px] mt-0.5" style={{ color: c.textMuted }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Optional mood check-in */}
      <div className="rounded-2xl p-5 mb-6" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
        <p className="font-dm text-[14px] mb-4" style={{ color: c.textSub }}>How are you feeling? <span style={{ color: c.textMuted }}>(optional)</span></p>
        <div className="grid grid-cols-4 gap-2">
          {moods.map(({ key, label, emoji }) => {
            const sel = mood === key;
            return (
              <button key={key!} onClick={() => setMood(key)} className="rounded-xl py-3 flex flex-col items-center gap-1 transition-all"
                style={{ backgroundColor: sel ? c.cyanDim : c.bg, border: `1px solid ${sel ? c.cyan : c.border}` }}>
                <span className="text-[20px]">{emoji}</span>
                <span className="font-dm text-[11px]" style={{ color: sel ? c.cyan : c.textMuted }}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <PrimaryCTA label="Done" onClick={onDone} />
        <SecondaryCTA label="See why this workout" onClick={onDone} />
      </div>
    </div>
  );
}

function HumanEscalation({ hasCoach, onDone, onBack }: { hasCoach: boolean; onDone: () => void; onBack: () => void }) {
  const { tokens: c } = useTheme();
  const [note, setNote] = useState("");
  return (
    <div className="flex-1 flex flex-col px-5 py-5 overflow-y-auto">
      <div className="mb-6"><BackButton onPress={onBack} /></div>

      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-6"
        style={{ backgroundColor: "rgba(255,107,107,0.1)", border: "1px solid rgba(255,107,107,0.3)" }}>
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <path d="M14 6v9M14 18v1" stroke="#FF6B6B" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M14 2L26 24H2L14 2Z" stroke="#FF6B6B" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </div>

      <h2 className="font-dm font-800 text-[24px] mb-2" style={{ color: c.text }}>Outside what we can help with.</h2>
      <p className="font-dm text-[14px] leading-relaxed mb-6" style={{ color: c.textSub }}>
        {"Pain signals need a human assessment — not an AI substitute. We've flagged this movement in your profile so it won't appear in future sessions."}
      </p>

      {hasCoach ? (
        <div className="rounded-2xl p-5 mb-6" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          <p className="font-dm text-[14px] mb-3" style={{ color: c.textSub }}>Add a note for your coach <span style={{ color: c.textMuted }}>(optional)</span></p>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Describe where it hurts or what happened…"
            rows={3}
            className="w-full rounded-xl px-4 py-3 font-dm text-[14px] outline-none resize-none"
            style={{ backgroundColor: c.bg, border: `1px solid ${c.border}`, color: c.text }}
            onFocus={(e) => (e.target.style.borderColor = c.cyan)}
            onBlur={(e) => (e.target.style.borderColor = c.border)}
          />
        </div>
      ) : (
        <div className="rounded-2xl p-5 mb-6" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          <p className="font-dm text-[14px] leading-relaxed" style={{ color: c.textSub }}>
            Consider speaking with a healthcare provider before your next session. Rest is a valid option too.
          </p>
        </div>
      )}

      <div className="space-y-3 mt-auto">
        <PrimaryCTA label={hasCoach ? "Message my coach" : "Got it"} onClick={onDone} />
        <SecondaryCTA label="Back to Home" onClick={onBack} />
      </div>
    </div>
  );
}

// ─── Plan / Pricing screen ─────────────────────────────────────────────────────

type PlanTier = "free" | "monthly" | "yearly";

const PLAN_FEATURES: { label: string; free: boolean; paid: boolean }[] = [
  { label: "3 workouts per week",              free: true,  paid: true  },
  { label: "Basic exercise library",           free: true,  paid: true  },
  { label: "Progress tracking",                free: true,  paid: true  },
  { label: "Unlimited workouts",               free: false, paid: true  },
  { label: "AI-adaptive plan engine",          free: false, paid: true  },
  { label: "Time-flex & intensity adjustment", free: false, paid: true  },
  { label: "Pain / energy flag memory",        free: false, paid: true  },
  { label: "Full exercise library (500+)",     free: false, paid: true  },
  { label: "Coach messaging",                  free: false, paid: true  },
];

function CheckIcon({ filled }: { filled: boolean }) {
  const { tokens: c } = useTheme();
  if (!filled) {
    return (
      <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
        <div className="w-1 h-1 rounded-full" style={{ backgroundColor: c.textMuted }} />
      </div>
    );
  }
  return (
    <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
      style={{ backgroundColor: c.cyanDim, border: `1px solid ${c.cyanGlow}` }}>
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <path d="M2 5l2 2 4-4" stroke={c.cyan} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

function PlanScreen({ onBack }: { onBack: () => void }) {
  const { tokens: c } = useTheme();
  const [selected, setSelected] = useState<PlanTier>("yearly");
  const [purchasing, setPurchasing] = useState(false);
  const [purchased, setPurchased] = useState(false);

  const handlePurchase = () => {
    if (selected === "free") { onBack(); return; }
    setPurchasing(true);
    setTimeout(() => { setPurchasing(false); setPurchased(true); }, 1400);
  };

  if (purchased) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
          style={{ background: `linear-gradient(135deg, ${c.cyanDeep}, ${c.cyan})`, boxShadow: `0 0 40px ${c.cyanGlow}` }}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M8 16l6 6 10-12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="font-dm font-800 text-[26px] mb-2" style={{ color: c.text }}>{"You're all set."}</h2>
        <p className="font-dm text-[15px] leading-relaxed mb-8" style={{ color: c.textSub }}>
          Your {selected === "monthly" ? "monthly" : "yearly"} plan is active. Full access starts now.
        </p>
        <PrimaryCTA label="Back to Dashboard" onClick={onBack} />
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero */}
      <div className="relative px-5 pt-6 pb-8 overflow-hidden">
        {/* Glow blob */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-48 rounded-full pointer-events-none"
          style={{ background: `radial-gradient(ellipse, rgba(20,200,255,0.12) 0%, transparent 70%)`, filter: "blur(24px)" }} />
        <div className="relative">
          <div className="flex items-center gap-2 mb-5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${c.cyanDeep}, ${c.cyan})`, boxShadow: `0 0 14px ${c.cyanGlow}` }}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2l1.8 3.6L14 6.3l-3 2.9.7 4.1L8 11.3l-3.7 1.9.7-4.1-3-2.9 4.2-.7L8 2Z" fill="white" />
              </svg>
            </div>
            <span className="font-raj font-700 text-[14px] uppercase tracking-[0.1em]" style={{ color: c.cyan }}>PULSE PRO</span>
          </div>
          <h1 className="font-dm font-800 text-[30px] leading-tight mb-2" style={{ color: c.text }}>
            Train smarter.<br />
            <span style={{ color: c.cyan }}>Move better.</span>
          </h1>
          <p className="font-dm text-[14px] leading-relaxed" style={{ color: c.textSub }}>
            {"Adaptive plans that learn from your body — not a one-size app."}
          </p>
        </div>
      </div>

      {/* Billing toggle */}
      <div className="px-5 mb-5">
        <div className="rounded-2xl p-1.5 grid grid-cols-3 gap-1" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          {(["free", "monthly", "yearly"] as PlanTier[]).map((t) => (
            <button
              key={t}
              onClick={() => setSelected(t)}
              className="relative rounded-xl py-2.5 font-dm text-[13px] font-600 capitalize transition-all duration-200"
              style={{
                backgroundColor: selected === t ? (t === "free" ? c.surfaceHi : c.cyanDim) : "transparent",
                color: selected === t ? (t === "free" ? c.text : c.cyan) : c.textMuted,
                border: selected === t && t !== "free" ? `1px solid ${c.cyanGlow}` : "1px solid transparent",
                boxShadow: selected === t && t !== "free" ? `0 0 12px ${c.cyanDim}` : "none",
              }}
            >
              {t}
              {t === "yearly" && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 font-raj font-700 text-[11px] uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-full whitespace-nowrap"
                  style={{ backgroundColor: c.cyan, color: "#060A12" }}>
                  Save 40%
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Pricing card */}
      <div className="px-5 mb-5">
        {selected === "free" && (
          <div className="rounded-2xl p-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <div className="flex items-end justify-between mb-1">
              <div>
                <p className="font-raj font-700 text-[11px] uppercase tracking-[0.07em] mb-1" style={{ color: c.textMuted }}>Free Access</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-dm font-800 text-[40px] leading-none" style={{ color: c.text }}>$0</span>
                  <span className="font-dm text-[14px]" style={{ color: c.textSub }}>/mo</span>
                </div>
              </div>
              <div className="rounded-xl px-3 py-1.5" style={{ backgroundColor: c.surfaceHi }}>
                <span className="font-raj font-600 text-[11px] uppercase tracking-[0.06em]" style={{ color: c.textSub }}>Current plan</span>
              </div>
            </div>
            <p className="font-dm text-[13px] mt-3" style={{ color: c.textSub }}>
              {"Get started with three workouts a week and core tracking — no card required."}
            </p>
          </div>
        )}

        {selected === "monthly" && (
          <div className="rounded-2xl p-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <div className="flex items-end justify-between mb-1">
              <div>
                <p className="font-raj font-700 text-[11px] uppercase tracking-[0.07em] mb-1" style={{ color: c.cyan }}>Monthly</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-dm font-800 text-[40px] leading-none" style={{ color: c.text }}>$14</span>
                  <span className="font-dm text-[14px]" style={{ color: c.textSub }}>.99/mo</span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-dm text-[14px]" style={{ color: c.textMuted }}>Cancel anytime</p>
                <p className="font-dm text-[14px]" style={{ color: c.textMuted }}>No commitment</p>
              </div>
            </div>
            <p className="font-dm text-[13px] mt-3" style={{ color: c.textSub }}>
              Full access to every feature. Billed month to month.
            </p>
          </div>
        )}

        {selected === "yearly" && (
          <div className="rounded-2xl p-5 relative overflow-hidden"
            style={{ backgroundColor: c.surface, border: `1px solid ${c.cyan}`, boxShadow: `0 0 28px ${c.cyanDim}` }}>
            {/* Shimmer top edge */}
            <div className="absolute top-0 left-0 right-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${c.cyan}, transparent)` }} />
            <div className="flex items-end justify-between mb-1">
              <div>
                <p className="font-raj font-700 text-[11px] uppercase tracking-[0.07em] mb-1" style={{ color: c.cyan }}>Yearly</p>
                <div className="flex items-baseline gap-1">
                  <span className="font-dm font-800 text-[40px] leading-none" style={{ color: c.text }}>$8</span>
                  <span className="font-dm text-[14px]" style={{ color: c.textSub }}>.99/mo</span>
                </div>
              </div>
              <div>
                <div className="rounded-full px-3 py-1.5 mb-1" style={{ backgroundColor: c.cyanDim, border: `1px solid ${c.cyanGlow}` }}>
                  <span className="font-raj font-700 text-[11px] uppercase tracking-[0.06em]" style={{ color: c.cyan }}>Best Value</span>
                </div>
                <p className="font-dm text-[11px] text-right" style={{ color: c.textMuted }}>$107.88/yr</p>
              </div>
            </div>
            <p className="font-dm text-[13px] mt-3" style={{ color: c.textSub }}>
              Everything in monthly, billed once a year. Save $71.
            </p>
          </div>
        )}
      </div>

      {/* Feature comparison */}
      <div className="px-5 mb-5">
        <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${c.border}` }}>
          {/* Header row */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-0 px-4 py-3" style={{ backgroundColor: c.surfaceHi, borderBottom: `1px solid ${c.border}` }}>
            <span className="font-raj font-600 text-[11px] uppercase tracking-[0.06em]" style={{ color: c.textMuted }}>Feature</span>
            <span className="font-raj font-600 text-[11px] uppercase tracking-[0.13em] w-12 text-center" style={{ color: c.textMuted }}>Free</span>
            <span className="font-raj font-600 text-[11px] uppercase tracking-[0.13em] w-12 text-center" style={{ color: c.cyan }}>Pro</span>
          </div>
          {PLAN_FEATURES.map((f, i) => (
            <div key={f.label}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-0 px-4 py-3"
              style={{ backgroundColor: i % 2 === 0 ? c.surface : c.bg, borderBottom: i < PLAN_FEATURES.length - 1 ? `1px solid ${c.border}` : "none" }}>
              <span className="font-dm text-[13px] pr-2" style={{ color: c.textSub }}>{f.label}</span>
              <div className="w-12 flex justify-center"><CheckIcon filled={f.free} /></div>
              <div className="w-12 flex justify-center"><CheckIcon filled={f.paid} /></div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="px-5 pb-6 space-y-3">
        <PrimaryCTA
          label={selected === "free" ? "Continue with Free" : selected === "monthly" ? "Start Monthly — $14.99/mo" : "Start Yearly — $8.99/mo"}
          onClick={handlePurchase}
          loading={purchasing}
        />
        {selected !== "free" && (
          <p className="font-dm text-[11px] text-center" style={{ color: c.textMuted }}>
            {"7-day free trial · Cancel anytime · Billed via App Store"}
          </p>
        )}
        {selected !== "free" && (
          <button onClick={() => setSelected("free")} className="w-full font-dm text-[13px] py-2 transition-colors"
            style={{ color: c.textMuted }}
            onMouseEnter={(e) => (e.currentTarget.style.color = c.textSub)}
            onMouseLeave={(e) => (e.currentTarget.style.color = c.textMuted)}>
            Continue with Free instead
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Profile screen ────────────────────────────────────────────────────────────

const GOAL_OPTIONS = [
  { key: "lose",    label: "Lose weight",       icon: "↓", desc: "Burn fat, reduce body mass" },
  { key: "build",   label: "Build muscle",       icon: "↑", desc: "Gain strength and size" },
  { key: "endure",  label: "Improve endurance",  icon: "⟳", desc: "Cardio fitness and stamina" },
  { key: "move",    label: "Move without pain",  icon: "✦", desc: "Mobility and joint health" },
  { key: "habit",   label: "Build a habit",      icon: "◎", desc: "Consistency over intensity" },
] as const;
type GoalKey = typeof GOAL_OPTIONS[number]["key"];

function GoalRing({ pct, color, size = 56 }: { pct: number; color: string; size?: number }) {
  const { tokens: c } = useTheme();
  const r = (size - 8) / 2, cx = size / 2, cy = size / 2;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={c.border} strokeWidth="5" />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${(pct / 100) * circ} ${circ}`}
        strokeDashoffset={circ * 0.25}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      />
    </svg>
  );
}

function HorizBar({ pct, color, label, sublabel }: { pct: number; color?: string; label: string; sublabel: string }) {
  const { tokens: c } = useTheme();
  const effectiveColor = color ?? c.cyan;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="font-dm text-[13px]" style={{ color: c.textSub }}>{label}</span>
        <span className="font-raj font-600 text-[13px]" style={{ color: effectiveColor }}>{Math.round(pct)}%</span>
      </div>
      <div className="h-2 rounded-full w-full" style={{ backgroundColor: c.border }}>
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${c.cyanDeep}, ${effectiveColor})`, boxShadow: `0 0 8px ${effectiveColor}55` }} />
      </div>
      <p className="font-dm text-[11px] mt-1.5" style={{ color: c.textMuted }}>{sublabel}</p>
    </div>
  );
}

function ProfileScreen({ onBack }: { onBack: () => void }) {
  const { tokens: c } = useTheme();
  const [avatarInitial, setAvatarInitial] = useState("A");
  const [name, setName] = useState("Alex R.");
  const [editingName, setEditingName] = useState(false);
  const [currentWeight, setCurrentWeight] = useState("178");
  const [targetWeight, setTargetWeight] = useState("165");
  const [unit, setUnit] = useState<"lbs" | "kg">("lbs");
  const [goal, setGoal] = useState<GoalKey>("build");
  const [saved, setSaved] = useState(false);

  // Derived progress values
  const cw = parseFloat(currentWeight) || 0;
  const tw = parseFloat(targetWeight) || 0;
  const startWeight = 192; // simulated starting weight
  const weightPct = startWeight === tw
    ? 100
    : Math.min(100, Math.max(0, ((startWeight - cw) / (startWeight - tw)) * 100));
  const workoutsPct = (24 / 30) * 100; // 24 of 30 monthly goal

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const AVATAR_COLORS = ["#007EB8", "#7B2FFF", "#FF4F7B", "#FF8C00", "#00C896"];
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Hero section */}
      <div className="relative px-5 pt-6 pb-8">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-56 pointer-events-none"
          style={{ background: `radial-gradient(ellipse, rgba(20,200,255,0.09) 0%, transparent 70%)`, filter: "blur(20px)" }} />

        {/* Avatar */}
        <div className="flex flex-col items-center mb-6 relative">
          <div className="relative mb-4">
            <div className="w-24 h-24 rounded-full flex items-center justify-center font-dm font-800 text-[36px]"
              style={{ background: `linear-gradient(135deg, ${avatarColor}, ${c.cyan})`, color: "white", boxShadow: `0 0 32px ${c.cyanGlow}` }}>
              {avatarInitial.toUpperCase()}
            </div>
            {/* Color picker dots */}
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {AVATAR_COLORS.map((col) => (
                <button key={col} onClick={() => setAvatarColor(col)}
                  className="w-6 h-6 rounded-full transition-transform"
                  style={{ backgroundColor: col, transform: avatarColor === col ? "scale(1.3)" : "scale(1)", boxShadow: avatarColor === col ? `0 0 6px ${col}` : "none" }} />
              ))}
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            {editingName ? (
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)}
                onBlur={() => setEditingName(false)} onKeyDown={(e) => e.key === "Enter" && setEditingName(false)}
                className="font-dm font-700 text-[20px] bg-transparent text-center outline-none border-b"
                style={{ color: c.text, borderColor: c.cyan, width: "160px" }} />
            ) : (
              <button onClick={() => setEditingName(true)} className="flex items-center gap-2">
                <span className="font-dm font-700 text-[20px]" style={{ color: c.text }}>{name}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M9.5 2.5l2 2L4 12H2v-2L9.5 2.5Z" stroke={c.textMuted} strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
              </button>
            )}
          </div>
          <div className="flex items-center gap-2 mt-1">
            <CyanBadge>Pro Member</CyanBadge>
            <span className="font-dm text-[14px]" style={{ color: c.textMuted }}>Week 7</span>
          </div>
        </div>

        {/* Progress rings summary */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl p-4 flex items-center gap-4" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <GoalRing pct={workoutsPct} color={c.cyan} />
            <div>
              <p className="font-raj font-700 text-[20px] leading-none" style={{ color: c.text }}>24<span className="text-[13px] font-400" style={{ color: c.textSub }}>/30</span></p>
              <p className="font-dm text-[11px] mt-0.5" style={{ color: c.textMuted }}>Workouts this month</p>
            </div>
          </div>
          <div className="rounded-2xl p-4 flex items-center gap-4" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
            <GoalRing pct={Math.max(0, Math.min(100, weightPct))} color="#7B2FFF" />
            <div>
              <p className="font-raj font-700 text-[20px] leading-none" style={{ color: c.text }}>{cw}<span className="text-[13px] font-400" style={{ color: c.textSub }}> {unit}</span></p>
              <p className="font-dm text-[11px] mt-0.5" style={{ color: c.textMuted }}>Weight goal progress</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress bars */}
      <div className="px-5 mb-5">
        <div className="rounded-2xl p-5 space-y-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          <Lbl>Goal Progress</Lbl>
          <HorizBar
            pct={workoutsPct}
            color={c.cyan}
            label="Workouts this month"
            sublabel={`24 completed · 6 remaining · Goal: 30/mo`}
          />
          <div className="h-px" style={{ backgroundColor: c.border }} />
          <HorizBar
            pct={Math.max(0, Math.min(100, weightPct))}
            color="#7B2FFF"
            label="Weight goal"
            sublabel={`${startWeight} ${unit} → ${tw} ${unit} target · Currently ${cw} ${unit}`}
          />
        </div>
      </div>

      {/* Weight inputs */}
      <div className="px-5 mb-5">
        <div className="rounded-2xl p-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          <div className="flex items-center justify-between mb-4">
            <Lbl>Body metrics</Lbl>
            <div className="flex rounded-lg overflow-hidden" style={{ border: `1px solid ${c.border}` }}>
              {(["lbs", "kg"] as const).map((u) => (
                <button key={u} onClick={() => setUnit(u)}
                  className="px-3 py-1.5 font-raj font-600 text-[11px] uppercase tracking-[0.05em] transition-all"
                  style={{ backgroundColor: unit === u ? c.cyanDim : "transparent", color: unit === u ? c.cyan : c.textMuted }}>
                  {u}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Current weight", value: currentWeight, set: setCurrentWeight },
              { label: "Target weight",  value: targetWeight,  set: setTargetWeight  },
            ].map(({ label, value, set }) => (
              <div key={label}>
                <p className="font-dm text-[11px] mb-1.5" style={{ color: c.textMuted }}>{label}</p>
                <div className="flex items-center gap-2 rounded-xl px-3 py-2.5 transition-all"
                  style={{ backgroundColor: c.bg, border: `1px solid ${c.border}` }}
                  onFocus={() => {}} >
                  <input type="number" value={value} onChange={(e) => set(e.target.value)}
                    className="flex-1 bg-transparent font-dm font-700 text-[18px] outline-none w-full"
                    style={{ color: c.text }}
                    onFocus={(e) => (e.target.parentElement!.style.borderColor = c.cyan)}
                    onBlur={(e) => (e.target.parentElement!.style.borderColor = c.border)}
                  />
                  <span className="font-raj font-600 text-[11px]" style={{ color: c.textMuted }}>{unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Goal selector */}
      <div className="px-5 mb-5">
        <div className="rounded-2xl p-5" style={{ backgroundColor: c.surface, border: `1px solid ${c.border}` }}>
          <Lbl>Primary goal</Lbl>
          <div className="mt-4 space-y-2">
            {GOAL_OPTIONS.map(({ key, label, icon, desc }) => {
              const sel = goal === key;
              return (
                <button key={key} onClick={() => setGoal(key)} className="w-full text-left rounded-xl px-4 py-3 flex items-center gap-3 transition-all duration-150"
                  style={{ backgroundColor: sel ? c.cyanDim : c.bg, border: `1px solid ${sel ? c.cyan : c.border}`, boxShadow: sel ? `0 0 12px ${c.cyanDim}` : "none" }}>
                  <span className="w-7 h-7 rounded-lg flex items-center justify-center text-[14px] flex-shrink-0"
                    style={{ backgroundColor: sel ? c.cyanDim : c.surface, border: `1px solid ${sel ? c.cyanGlow : c.border}` }}>
                    {icon}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-dm font-600 text-[14px]" style={{ color: sel ? c.text : c.textSub }}>{label}</p>
                    <p className="font-dm text-[11px]" style={{ color: c.textMuted }}>{desc}</p>
                  </div>
                  <div className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                    style={{ borderColor: sel ? c.cyan : c.textMuted }}>
                    {sel && <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.cyan }} />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Save */}
      <div className="px-5 pb-8 space-y-3">
        <PrimaryCTA label={saved ? "Saved ✓" : "Save profile"} onClick={handleSave} />
        <SecondaryCTA label="Back to Dashboard" onClick={onBack} />
      </div>
    </div>
  );
}

// ─── Notifications screen ──────────────────────────────────────────────────────

type NotifCategory = "all" | "tasks" | "alerts" | "achievements";

interface Notif {
  id: number;
  category: "task" | "alert" | "achievement";
  title: string;
  body: string;
  time: string;
  read: boolean;
  icon: "dumbbell" | "flame" | "trophy" | "heart" | "clock" | "star";
}

const NOTIF_DATA: Notif[] = [
  { id: 1,  category: "task",        title: "Today's workout ready",      body: "Upper Body Strength — 45 min is scheduled for today. Tap to begin.",                   time: "Now",     read: false, icon: "dumbbell"  },
  { id: 2,  category: "alert",       title: "Rest day reminder",           body: "You've trained 4 days in a row. Consider a recovery session today.",                   time: "2h ago",  read: false, icon: "heart"     },
  { id: 3,  category: "task",        title: "Log yesterday's session",     body: "You haven't logged Tuesday's workout yet. Add notes before they fade.",                time: "5h ago",  read: false, icon: "clock"     },
  { id: 4,  category: "achievement", title: "7-day streak unlocked!",      body: "You've worked out 7 days straight. Keep the momentum going.",                         time: "Yesterday", read: true,  icon: "trophy"    },
  { id: 5,  category: "task",        title: "Update body metrics",         body: "It's been 2 weeks since your last check-in. Update your stats in Profile.",           time: "Yesterday", read: true,  icon: "flame"     },
  { id: 6,  category: "alert",       title: "Hydration check",             body: "Remember to drink water before and after your session — aim for 2–3 L today.",        time: "Mon",     read: true,  icon: "heart"     },
  { id: 7,  category: "achievement", title: "First month complete",        body: "You've been training with FitFuel for 30 days. Incredible commitment.",               time: "Sun",     read: true,  icon: "star"      },
  { id: 8,  category: "task",        title: "Set this week's goal",        body: "You haven't set a focus for this week yet. Head to your profile to choose one.",      time: "Sun",     read: true,  icon: "clock"     },
];

function NotifIcon({ type, color }: { type: Notif["icon"]; color: string }) {
  if (type === "dumbbell") return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="6.5" width="3" height="3" rx="1" stroke={color} strokeWidth="1.3" />
      <rect x="12" y="6.5" width="3" height="3" rx="1" stroke={color} strokeWidth="1.3" />
      <rect x="3.5" y="5" width="2" height="6" rx="1" stroke={color} strokeWidth="1.3" />
      <rect x="10.5" y="5" width="2" height="6" rx="1" stroke={color} strokeWidth="1.3" />
      <line x1="5.5" y1="8" x2="10.5" y2="8" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
  if (type === "flame") return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 14c-3 0-5-2-5-4.5 0-2 1.5-3.5 2-5 .5 1.5 1 2 2 2.5C7 5 7.5 3 6.5 1.5 9 2.5 11 5 11 7.5c0 .5-.1 1-.3 1.5.8-.5 1.3-1.5 1.3-2.5 1 1 2 2.5 2 4C14 13 11 14 8 14Z" stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
  if (type === "trophy") return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M5 2h6v5a3 3 0 0 1-6 0V2Z" stroke={color} strokeWidth="1.2" />
      <path d="M8 10v3M5.5 13h5" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
      <path d="M5 3.5H3a1 1 0 0 0-1 1v1a2 2 0 0 0 2 2h1M11 3.5h2a1 1 0 0 1 1 1v1a2 2 0 0 1-2 2h-1" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
  if (type === "heart") return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 13.5S2 9.5 2 5.5a3.5 3.5 0 0 1 6-2.4A3.5 3.5 0 0 1 14 5.5c0 4-6 8-6 8Z" stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
  if (type === "clock") return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="5.5" stroke={color} strokeWidth="1.3" />
      <path d="M8 5v3.5l2 2" stroke={color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M8 1.5l1.8 3.6 4 .6-2.9 2.8.7 4L8 10.4 4.4 12.5l.7-4L2.2 5.7l4-.6L8 1.5Z" stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

function NotificationsScreen({ onBack }: { onBack: () => void }) {
  const { tokens: c, isDark } = useTheme();
  const [filter, setFilter] = useState<NotifCategory>("all");
  const [notifs, setNotifs] = useState<Notif[]>(NOTIF_DATA);

  const filtered = notifs.filter((n) => {
    if (filter === "all") return true;
    if (filter === "tasks") return n.category === "task";
    if (filter === "alerts") return n.category === "alert";
    if (filter === "achievements") return n.category === "achievement";
    return true;
  });

  const unreadCount = notifs.filter((n) => !n.read).length;

  const markAllRead = () => setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
  const markRead = (id: number) => setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));

  const CATS: { key: NotifCategory; label: string }[] = [
    { key: "all", label: "All" },
    { key: "tasks", label: "Tasks" },
    { key: "alerts", label: "Alerts" },
    { key: "achievements", label: "Earned" },
  ];

  const iconBg = (cat: Notif["category"]) => {
    if (cat === "task") return isDark ? "rgba(20,200,255,0.12)" : "rgba(0,125,184,0.1)";
    if (cat === "alert") return isDark ? "rgba(255,160,50,0.12)" : "rgba(200,100,0,0.1)";
    return isDark ? "rgba(120,80,255,0.14)" : "rgba(90,50,200,0.1)";
  };
  const iconColor = (cat: Notif["category"]) => {
    if (cat === "task") return c.cyan;
    if (cat === "alert") return isDark ? "#FFA032" : "#C86400";
    return isDark ? "#A070FF" : "#6030C0";
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ backgroundColor: c.bg }}>
      {/* Header */}
      <div className="px-5 pt-4 pb-3 flex items-center justify-between">
        <div>
          <h1 className="font-raj font-700 text-[22px] tracking-[0.04em]" style={{ color: c.text }}>Notifications</h1>
          {unreadCount > 0 && (
            <p className="font-dm text-[13px] mt-0.5" style={{ color: c.textSub }}>
              {unreadCount} unread
            </p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            className="font-dm text-[14px] px-3 py-1.5 rounded-lg"
            style={{ backgroundColor: c.cyanDim, color: c.cyan }}
            onClick={markAllRead}
          >Mark all read</button>
        )}
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 px-5 pb-4">
        {CATS.map(({ key, label }) => {
          const active = filter === key;
          return (
            <button
              key={key}
              className="px-3 py-1.5 rounded-full font-dm text-[14px] font-600 transition-colors"
              style={{
                backgroundColor: active ? c.cyan : c.surface,
                color: active ? (isDark ? "#0B0F1A" : "#FFFFFF") : c.textSub,
                border: `1px solid ${active ? c.cyan : c.border}`,
              }}
              onClick={() => setFilter(key)}
            >{label}</button>
          );
        })}
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-5 space-y-3 pb-6">
        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-16 gap-3">
            <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: c.surface }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M12 3C8.69 3 6 5.69 6 9v5l-2 2v1h16v-1l-2-2V9c0-3.31-2.69-6-6-6Z" stroke={c.textMuted} strokeWidth="1.5" strokeLinecap="round" />
                <path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2Z" fill={c.textMuted} />
              </svg>
            </div>
            <p className="font-dm text-[14px]" style={{ color: c.textMuted }}>No notifications here</p>
          </div>
        )}
        {filtered.map((n) => (
          <button
            key={n.id}
            className="w-full text-left rounded-2xl p-4 flex items-start gap-3 transition-opacity"
            style={{
              backgroundColor: n.read ? c.surface : (isDark ? "rgba(20,200,255,0.06)" : "rgba(0,125,184,0.05)"),
              border: `1px solid ${n.read ? c.border : c.cyan}`,
              opacity: 1,
            }}
            onClick={() => markRead(n.id)}
          >
            {/* Icon */}
            <div
              className="flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center mt-0.5"
              style={{ backgroundColor: iconBg(n.category) }}
            >
              <NotifIcon type={n.icon} color={iconColor(n.category)} />
            </div>
            {/* Text */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p className="font-dm font-700 text-[14px] leading-snug" style={{ color: c.text }}>{n.title}</p>
                <span className="font-dm text-[11px] flex-shrink-0 mt-0.5" style={{ color: c.textMuted }}>{n.time}</span>
              </div>
              <p className="font-dm text-[14px] mt-1 leading-relaxed" style={{ color: c.textSub }}>{n.body}</p>
              {!n.read && (
                <div className="mt-2 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.cyan }} />
                  <span className="font-raj text-[11px] tracking-[0.08em] uppercase" style={{ color: c.cyan }}>New</span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Root ──────────────────────────────────────────────────────────────────────

const HOME_SCREENS: Screen[] = ["home-standard", "home-gap", "home-rest"];

export default function App() {
  const [screen, setScreen] = useState<Screen>("home-standard");
  const [homeOrigin, setHomeOrigin] = useState<Screen>("home-standard");
  const [workout, setWorkout] = useState<WorkoutState>(BASE_WORKOUT);
  const [activeTab, setActiveTab] = useState<TabKey>("dashboard");
  const [visible, setVisible] = useState(true);
  const [sessionExercises, setSessionExercises] = useState<Exercise[]>(EXERCISES);
  const [completedCount, setCompletedCount] = useState(0);
  const [wasGapSession, setWasGapSession] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const hasPainFlag = true;
  const hasCoach = false;
  const tokens = isDark ? DARK_TOKENS : LIGHT_TOKENS;
  const toggleTheme = () => setIsDark((v) => !v);

  const navigate = (next: Screen) => {
    setVisible(false);
    setTimeout(() => { setScreen(next); setVisible(true); }, 110);
  };

  const saveHome = (s: Screen) => { if (HOME_SCREENS.includes(s)) setHomeOrigin(s); };

  const openTimeCheck = () => { saveHome(screen); navigate("time-check"); };
  const openProgress  = () => { saveHome(screen); navigate("progress"); setActiveTab("activity"); };
  const goHome        = () => navigate(homeOrigin);

  const startWorkout = () => {
    setWasGapSession(screen === "home-gap");
    setSessionExercises(screen === "home-gap" ? ADAPTED_EXERCISES : EXERCISES);
    navigate("workout-preview");
  };

  const confirmTime = (t: TimeOption) => {
    const v = TIME_VARIANTS[t];
    setWorkout((w) => ({ ...w, duration: v.duration, focus: v.focus, intensity: v.intensity, selectedTime: t }));
    navigate(homeOrigin);
  };

  const handleTabChange = (t: TabKey) => {
    setActiveTab(t);
    if (t === "dashboard") navigate(homeOrigin);
    if (t === "activity")  navigate("progress");
    if (t === "plan")      navigate("plan");
    if (t === "profile")   navigate("profile");
  };

  const isWorkoutFlow = ["workout-preview","exercise-player","mid-session","workout-complete","human-escalation"].includes(screen);
  const activeTabKey: TabKey =
    screen === "progress" ? "activity"  :
    screen === "plan"     ? "plan"      :
    screen === "profile"  ? "profile"   : "dashboard";

  return (
    <ThemeCtx.Provider value={{ tokens, isDark, toggleTheme }}>
    <div className="size-full flex items-center justify-center" style={{ backgroundColor: isDark ? "#060A12" : "#D8E4F0" }}>
      <div className="flex flex-col" style={{
        width: "min(390px, 100vw)", height: "min(844px, 100vh)",
        backgroundColor: tokens.bg,
        borderRadius: "clamp(0px, 5vw, 44px)",
        overflow: "hidden",
        boxShadow: `0 48px 96px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), 0 0 40px rgba(20,200,255,0.06)`,
      }}>
        {/* Header — hidden during active exercise player for immersion */}
        {screen !== "exercise-player" && (
          <AppHeader onScreen={screen} onNavigate={(s) => { saveHome(s); navigate(s); }} />
        )}

        <div className="flex-1 flex flex-col overflow-hidden transition-opacity duration-[110ms]" style={{ opacity: visible ? 1 : 0 }}>
          {screen === "home-standard" && <HomeStandard workout={workout} onTimeCheck={openTimeCheck} onProgress={openProgress} onStartWorkout={startWorkout} />}
          {screen === "home-gap"      && <HomeGap onTimeCheck={openTimeCheck} onStartWorkout={startWorkout} />}
          {screen === "home-rest"     && <HomeRest onProgress={openProgress} />}
          {screen === "time-check"    && <TimeCheck onConfirm={confirmTime} onCancel={goHome} hasPainFlag={hasPainFlag} />}
          {screen === "progress"      && <Progress onBack={goHome} />}
          {screen === "plan"          && <PlanScreen onBack={goHome} />}
          {screen === "profile"       && <ProfileScreen onBack={goHome} />}
          {screen === "notifications" && <NotificationsScreen onBack={goHome} />}

          {screen === "workout-preview" && (
            <WorkoutPreview
              workout={wasGapSession ? SOFTENED_WORKOUT : workout}
              exercises={sessionExercises}
              hasPainFlag={hasPainFlag}
              onBegin={() => navigate("exercise-player")}
              onNotNow={goHome}
            />
          )}
          {screen === "exercise-player" && (
            <ExercisePlayer
              exercises={sessionExercises}
              onFinish={(n) => { setCompletedCount(n); navigate("workout-complete"); }}
              onSomethingWrong={() => navigate("mid-session")}
            />
          )}
          {screen === "mid-session" && (
            <MidSessionCheckIn
              onContinueAdapted={() => { setSessionExercises(ADAPTED_EXERCISES); navigate("exercise-player"); }}
              onGetHelp={() => navigate("human-escalation")}
              onEndHere={() => { setCompletedCount(1); navigate("workout-complete"); }}
            />
          )}
          {screen === "workout-complete" && (
            <WorkoutComplete
              completedCount={completedCount}
              totalCount={sessionExercises.length}
              wasGapSession={wasGapSession}
              onDone={goHome}
            />
          )}
          {screen === "human-escalation" && (
            <HumanEscalation hasCoach={hasCoach} onDone={goHome} onBack={() => navigate("mid-session")} />
          )}
        </div>

        {/* Tab bar — hidden during workout flow for focus */}
        {!isWorkoutFlow && screen !== "exercise-player" && screen !== "notifications" && (
          <TabBar active={activeTabKey} onChange={handleTabChange} />
        )}
      </div>
    </div>
    </ThemeCtx.Provider>
  );
}
