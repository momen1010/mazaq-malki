/**
 * نظام تصميم لوحة التحكم — المصدر الوحيد للألوان والقياسات.
 * كل القيم مأخوذة من هوية الموقع نفسه (نفس البالِت والخطوط)، ومفيش أي لون
 * أو مقاس مكتوب مباشرة في الشاشات.
 */
export const tokens = {
  color: {
    bg: "#FBF3DE",
    surface: "#FFF9EA",
    surfaceAlt: "#F6EBD1",
    ink: "#3E241B",
    muted: "#7A5747",
    line: "#E4CFA3",
    deep: "#894E40",
    terra: "#C37960",
    sand: "#EFD7A7",
    cream: "#EEE0B9",
    brown: "#9C634F",
    onDeep: "#FFF3D6",
    focus: "#C37960",
    newBg: "#F6D9CE",
    newInk: "#8A3A22",
    preparingBg: "#EEE0B9",
    preparingInk: "#6B3A2A",
    outBg: "#D6E4F5",
    outInk: "#1F4E79",
    doneBg: "#DCE8D2",
    doneInk: "#3C5A2A",
    whatsapp: "#4C6B2F",
    onWhatsapp: "#FFFFFF",
    danger: "#A83226",
  },
  font: {
    display: 'var(--font-ruqaa), "Aref Ruqaa", serif',
    sans: 'var(--font-plex), "IBM Plex Sans Arabic", system-ui, sans-serif',
  },
  type: {
    h1: { size: "clamp(1.6rem, 6vw, 2.1rem)", line: "1.25", weight: "700" },
    h2: { size: "1.15rem", line: "1.4", weight: "700" },
    body: { size: "0.95rem", line: "1.7", weight: "400" },
    small: { size: "0.82rem", line: "1.6", weight: "500" },
    meta: { size: "0.75rem", line: "1.5", weight: "600" },
    num: { size: "1.05rem", line: "1.3", weight: "700" },
  },
  space: { xxs: "2px", xs: "4px", sm: "8px", md: "12px", lg: "16px", xl: "24px", xxl: "32px" },
  radius: { sm: "8px", md: "12px", lg: "18px", xl: "22px", pill: "999px" },
  border: { width: "1px", widthStrong: "2px" },
  shadow: {
    card: "0 1px 2px rgba(62,36,27,.06)",
    raised: "0 10px 30px rgba(62,36,27,.12)",
    focus: "0 0 0 3px rgba(195,121,96,.45)",
  },
  motion: { fast: "120ms", base: "180ms", ease: "cubic-bezier(.2,.7,.3,1)" },
  layout: { pageMax: "1080px", gutter: "12px", tap: "44px" },
} as const;

const d = (name: string) => `--ad-${name}`;
const v = (name: string) => `var(--ad-${name})`;

/** نفس التوكنز كـ CSS variables + كلاسات المكوّنات المبنية عليها. */
export const tokensCss = `
[data-admin]{
  ${d("bg")}:${tokens.color.bg}; ${d("surface")}:${tokens.color.surface}; ${d("surface-alt")}:${tokens.color.surfaceAlt};
  ${d("ink")}:${tokens.color.ink}; ${d("muted")}:${tokens.color.muted}; ${d("line")}:${tokens.color.line};
  ${d("deep")}:${tokens.color.deep}; ${d("terra")}:${tokens.color.terra}; ${d("sand")}:${tokens.color.sand};
  ${d("cream")}:${tokens.color.cream}; ${d("brown")}:${tokens.color.brown}; ${d("on-deep")}:${tokens.color.onDeep};
  ${d("focus")}:${tokens.color.focus}; ${d("danger")}:${tokens.color.danger};
  ${d("font-display")}:${tokens.font.display}; ${d("font-sans")}:${tokens.font.sans};
  ${d("radius-sm")}:${tokens.radius.sm}; ${d("radius-md")}:${tokens.radius.md}; ${d("radius-lg")}:${tokens.radius.lg};
  ${d("radius-xl")}:${tokens.radius.xl}; ${d("radius-pill")}:${tokens.radius.pill};
  ${d("shadow-card")}:${tokens.shadow.card}; ${d("shadow-raised")}:${tokens.shadow.raised};
  ${d("motion-fast")}:${tokens.motion.fast}; ${d("motion-base")}:${tokens.motion.base}; ${d("ease")}:${tokens.motion.ease};
  ${d("tap")}:${tokens.layout.tap};

  background:${v("bg")}; color:${v("ink")}; font-family:${v("font-sans")};
  font-size:${tokens.type.body.size}; line-height:${tokens.type.body.line};
  min-height:100vh;
}
[data-admin] *{box-sizing:border-box}
[data-admin]{overflow-x:hidden}
[data-admin] :focus-visible{outline:none;box-shadow:${v("shadow-card")}, ${tokens.shadow.focus}}

/* ===== type ===== */
[data-admin] .ad-h1{font-family:${v("font-display")};font-size:${tokens.type.h1.size};line-height:${tokens.type.h1.line};font-weight:${tokens.type.h1.weight};color:${v("deep")};margin:0}
[data-admin] .ad-h2{font-size:${tokens.type.h2.size};line-height:${tokens.type.h2.line};font-weight:${tokens.type.h2.weight};margin:0}
[data-admin] .ad-body{margin:0}
[data-admin] .ad-small{font-size:${tokens.type.small.size};line-height:${tokens.type.small.line};font-weight:${tokens.type.small.weight};color:${v("muted")}}
[data-admin] .ad-meta{font-size:${tokens.type.meta.size};line-height:${tokens.type.meta.line};font-weight:${tokens.type.meta.weight};color:${v("muted")}}
[data-admin] .ad-num{font-size:${tokens.type.num.size};line-height:${tokens.type.num.line};font-weight:${tokens.type.num.weight};font-variant-numeric:tabular-nums}

/* ===== layout ===== */
[data-admin].ad-shell{max-width:${tokens.layout.pageMax};margin:0 auto;padding:${tokens.space.lg} ${tokens.layout.gutter} calc(${tokens.layout.tap} + ${tokens.space.xxl});}
[data-admin] .ad-head{display:flex;align-items:center;justify-content:space-between;gap:${tokens.space.md}}
[data-admin] .ad-stack{display:flex;flex-direction:column;gap:${tokens.space.md}}
[data-admin] .ad-row-inline{display:flex;align-items:center;gap:${tokens.space.sm}}
[data-admin] .ad-grid-2{display:grid;gap:${tokens.space.md};grid-template-columns:1fr}
@media(min-width:640px){[data-admin] .ad-grid-2{grid-template-columns:1fr 1fr}}

/* ===== button ===== */
[data-admin] .ad-btn{display:inline-flex;align-items:center;justify-content:center;gap:${tokens.space.sm};
  min-height:${tokens.layout.tap};padding:0 ${tokens.space.lg};border-radius:${v("radius-pill")};
  border:${tokens.border.width} solid transparent;font-family:inherit;font-size:${tokens.type.small.size};
  font-weight:700;cursor:pointer;transition:transform ${v("motion-fast")} ${v("ease")},opacity ${v("motion-fast")} ${v("ease")};
  text-decoration:none}
[data-admin] .ad-btn:active{transform:scale(.98)}
[data-admin] .ad-btn[disabled]{opacity:.55;cursor:default}
[data-admin] .ad-btn--primary{background:${v("deep")};color:${v("on-deep")}}
[data-admin] .ad-btn--secondary{background:${v("surface")};color:${v("deep")};border-color:${v("brown")}}
[data-admin] .ad-btn--ghost{background:transparent;color:${v("deep")};border-color:${v("line")}}
[data-admin] .ad-btn--danger{background:${v("danger")};color:#fff}
[data-admin] .ad-btn--whatsapp{background:${tokens.color.whatsapp};color:${tokens.color.onWhatsapp}}
[data-admin] .ad-btn--sm{min-height:36px;padding:0 ${tokens.space.md};font-size:${tokens.type.meta.size}}
[data-admin] .ad-btn--block{width:100%}

/* ===== inputs ===== */
[data-admin] .ad-field{display:flex;flex-direction:column;gap:${tokens.space.xs}}
[data-admin] .ad-label{font-size:${tokens.type.meta.size};font-weight:600;color:${v("muted")}}
[data-admin] .ad-input,[data-admin] .ad-select{min-height:${tokens.layout.tap};width:100%;padding:0 ${tokens.space.md};
  border-radius:${v("radius-md")};border:${tokens.border.width} solid ${v("line")};background:${v("surface")};
  color:${v("ink")};font-family:inherit;font-size:${tokens.type.small.size}}
[data-admin] .ad-input::placeholder{color:${v("muted")}}
[data-admin] .ad-input--num{text-align:center;font-variant-numeric:tabular-nums;direction:ltr}

/* ===== card ===== */
[data-admin] .ad-card{background:${v("surface")};border:${tokens.border.width} solid ${v("line")};
  border-radius:${v("radius-lg")};padding:${tokens.space.lg};box-shadow:${v("shadow-card")}}
[data-admin] .ad-card--flush{padding:0;overflow:hidden}

/* ===== status chip ===== */
[data-admin] .ad-chip{display:inline-flex;align-items:center;gap:${tokens.space.xs};border-radius:${v("radius-pill")};
  padding:${tokens.space.xs} ${tokens.space.md};font-size:${tokens.type.meta.size};font-weight:700}
[data-admin] .ad-chip--new{background:${tokens.color.newBg};color:${tokens.color.newInk}}
[data-admin] .ad-chip--preparing{background:${tokens.color.preparingBg};color:${tokens.color.preparingInk}}
[data-admin] .ad-chip--out{background:${tokens.color.outBg};color:${tokens.color.outInk}}
[data-admin] .ad-chip--done{background:${tokens.color.doneBg};color:${tokens.color.doneInk}}

/* ===== tabs ===== */
[data-admin] .ad-tabs{display:flex;max-width:100%;min-width:0;gap:${tokens.space.sm};overflow-x:auto;padding:${tokens.space.xs} ${tokens.space.xxs}}
[data-admin] .ad-tab{flex:0 0 auto;border-radius:${v("radius-pill")};border:${tokens.border.width} solid ${v("line")};
  background:${v("surface")};color:${v("ink")};padding:${tokens.space.sm} ${tokens.space.lg};
  font-size:${tokens.type.small.size};font-weight:700;cursor:pointer;white-space:nowrap}
[data-admin] .ad-tab--on{background:${v("deep")};color:${v("on-deep")};border-color:${v("deep")}}
[data-admin] .ad-tab__count{opacity:.7;margin-inline-start:${tokens.space.xs}}

/* ===== order row ===== */
[data-admin] .ad-order{display:flex;flex-direction:column;gap:${tokens.space.sm}}
[data-admin] .ad-order__top{display:flex;align-items:center;justify-content:space-between;gap:${tokens.space.sm}}
[data-admin] .ad-order__items{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
[data-admin] .ad-order__foot{display:flex;align-items:flex-end;justify-content:space-between;gap:${tokens.space.md}}

/* ===== sheet / modal ===== */
[data-admin] .ad-scrim{position:fixed;inset:0;z-index:50;background:rgba(62,36,27,.42);display:flex;align-items:flex-end;justify-content:center}
@media(min-width:640px){[data-admin] .ad-scrim{align-items:center}}
[data-admin] .ad-sheet{width:100%;max-height:88vh;overflow-y:auto;background:${v("bg")};
  border-radius:${v("radius-xl")} ${v("radius-xl")} 0 0;padding:${tokens.space.xl} ${tokens.space.lg};
  box-shadow:${v("shadow-raised")}}
@media(min-width:640px){[data-admin] .ad-sheet{max-width:520px;border-radius:${v("radius-xl")}}}

/* ===== empty ===== */
[data-admin] .ad-empty{text-align:center;color:${v("muted")};padding:${tokens.space.xxl} ${tokens.space.lg};
  border:${tokens.border.width} dashed ${v("line")};border-radius:${v("radius-lg")}}

/* ===== stat tile ===== */
[data-admin] .ad-stat{display:flex;flex-direction:column;gap:${tokens.space.xs}}
[data-admin] .ad-stat__value{font-family:${v("font-display")};font-size:1.5rem;color:${v("deep")}}

/* ===== bottom nav ===== */
[data-admin] .ad-nav{position:fixed;inset-inline:0;bottom:0;z-index:40;background:${v("surface")};
  border-top:${tokens.border.width} solid ${v("line")};padding-bottom:env(safe-area-inset-bottom)}
[data-admin] .ad-nav__inner{max-width:${tokens.layout.pageMax};margin:0 auto;display:flex}
[data-admin] .ad-nav__btn{flex:1;min-height:${tokens.layout.tap};padding:${tokens.space.sm} 0;background:none;border:0;
  font-family:inherit;font-size:${tokens.type.meta.size};font-weight:700;color:${v("muted")};cursor:pointer}
[data-admin] .ad-nav__btn--on{color:${v("deep")}}
[data-admin] .ad-nav__dot{display:block;width:6px;height:6px;border-radius:50%;margin:0 auto ${tokens.space.xs};background:transparent}
[data-admin] .ad-nav__btn--on .ad-nav__dot{background:${v("deep")}}

/* ===== misc ===== */
[data-admin] .ad-note{background:${v("cream")};color:${tokens.color.preparingInk};border-radius:${v("radius-md")};
  padding:${tokens.space.sm} ${tokens.space.md};font-size:${tokens.type.meta.size};font-weight:600}
[data-admin] .ad-error{background:${tokens.color.newBg};color:${tokens.color.newInk};border-radius:${v("radius-md")};
  padding:${tokens.space.sm} ${tokens.space.md};font-size:${tokens.type.small.size};font-weight:600}
[data-admin] .ad-ltr{direction:ltr;unicode-bidi:embed}
[data-admin] .ad-dl{display:flex;flex-direction:column;gap:${tokens.space.xs};border-top:${tokens.border.width} solid ${v("line")};padding-top:${tokens.space.md}}
[data-admin] .ad-dl > div{display:flex;justify-content:space-between;gap:${tokens.space.sm}}
`;
