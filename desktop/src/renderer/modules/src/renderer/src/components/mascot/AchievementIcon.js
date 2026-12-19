// src/renderer/src/components/mascot/AchievementIcon.tsx
var ICONS = {
  rocket: Rocket,
  shield: ShieldCheck,
  gauge: Gauge,
  wifi: Wifi,
  heart: HeartPulse,
  palette: Palette,
  trophy: Trophy,
  star: Star,
  gamepad: Gamepad2,
  backup: Archive,
  sparkles: Sparkles,
  clock: Clock3,
};
function AchievementIcon({ icon, className }) {
  const Icon = ICONS[icon];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
    className,
    "aria-hidden": "true",
  });
}
