export type IconName =
  | "home"
  | "activity"
  | "shop"
  | "passport"
  | "parents"
  | "heart"
  | "cart"
  | "sound"
  | "arrow"
  | "clock"
  | "calendar"
  | "user"
  | "shield"
  | "map"
  | "phone"
  | "check"
  | "minus"
  | "plus"
  | "print"
  | "back"
  | "flask"
  | "brush"
  | "balloon"
  | "jump"
  | "mic"
  | "star";

export function Icon({
  name,
  size = 22,
  filled = false,
}: {
  name: IconName;
  size?: number;
  filled?: boolean;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: filled ? "currentColor" : "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const p: Record<IconName, React.ReactNode> = {
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v11h14V10M9 21v-6h6v6" />
      </>
    ),
    activity: (
      <>
        <path d="M4 20 9 4l3 8 3-5 5 13" />
        <path d="M7 15h10" />
      </>
    ),
    shop: (
      <>
        <path d="M4 9h16l-1 12H5L4 9Z" />
        <path d="M8 9a4 4 0 0 1 8 0" />
      </>
    ),
    passport: (
      <>
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 3v18M12 8h5M12 12h5" />
      </>
    ),
    parents: (
      <>
        <circle cx="9" cy="8" r="3" />
        <circle cx="17" cy="10" r="2" />
        <path d="M3 20c0-4 2-7 6-7s6 3 6 7M15 15c3 0 5 2 5 5" />
      </>
    ),
    heart: (
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
    ),
    cart: (
      <>
        <circle cx="9" cy="20" r="1" />
        <circle cx="18" cy="20" r="1" />
        <path d="M2 3h3l2.5 12h11l2-8H6" />
      </>
    ),
    sound: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4V5ZM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v6l4 2" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M8 3v4M16 3v4M3 10h18" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c1-5 4-7 8-7s7 2 8 7" />
      </>
    ),
    shield: <path d="M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6l-8-3Z" />,
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),
    phone: (
      <path d="M6 3h4l2 5-3 2c1 3 3 5 6 6l2-3 5 2v4c0 2-2 3-4 2C10 20 4 14 3 6c0-2 1-3 3-3Z" />
    ),
    check: <path d="m5 12 4 4L19 6" />,
    minus: <path d="M5 12h14" />,
    plus: (
      <>
        <path d="M5 12h14M12 5v14" />
      </>
    ),
    print: (
      <>
        <path d="M7 9V3h10v6M7 17h10v4H7z" />
        <rect x="3" y="9" width="18" height="9" rx="2" />
      </>
    ),
    back: (
      <>
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </>
    ),
    flask: (
      <>
        <path d="M9 3h6M10 3v6l-6 10c-.5 1 0 2 1.5 2h13c1.5 0 2-1 1.5-2L14 9V3" />
        <path d="M7 16h10" />
      </>
    ),
    brush: (
      <>
        <path d="m14 4 6 6-8 8-6-6 8-8Z" />
        <path d="M8 14c-5 0-5 5-5 7 2 0 7 0 7-5" />
      </>
    ),
    balloon: (
      <>
        <circle cx="12" cy="9" r="6" />
        <path d="m10 15 2 3 2-3M12 18c3 1 3 3 0 4" />
      </>
    ),
    jump: (
      <>
        <path d="M4 18c4-7 12-7 16 0M6 18h12" />
        <path d="M9 8c1-4 5-4 6 0M12 8v5" />
      </>
    ),
    mic: (
      <>
        <rect x="9" y="3" width="6" height="12" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
      </>
    ),
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  };
  return <svg {...common}>{p[name]}</svg>;
}

export function Zebra({ small = false }: { small?: boolean }) {
  return (
    <div className={small ? "zebra small" : "zebra"} aria-label="Zuri the Zebra mascot">
      <svg viewBox="0 0 260 300" role="img">
        <path className="mane" d="M99 50c-25 17-38 45-34 78l19-6-15 21 21-1-10 24 24-8Z" />
        <path className="ear" d="M83 70C45 43 40 79 76 94M176 70c38-27 43 9 7 24" />
        <path
          className="face"
          d="M130 42c48 0 67 50 58 103-6 42-27 78-58 78s-52-36-58-78C63 92 82 42 130 42Z"
        />
        <path className="muzzle" d="M95 154c8-20 62-20 70 0 9 24-7 53-35 53s-44-29-35-53Z" />
        <circle cx="103" cy="123" r="7" />
        <circle cx="157" cy="123" r="7" />
        <path
          d="M118 175c8 5 16 5 24 0M130 180v10"
          fill="none"
          stroke="#292D2B"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          className="stripe"
          d="m109 49 15 38M148 48l-13 40M78 99l31 15M183 98l-31 16M75 134l35 3M185 134l-35 4"
        />
        {!small && (
          <>
            <path className="body" d="M84 216c18-12 74-12 92 0l24 70H60l24-70Z" />
            <path className="scarf" d="M82 218c30 18 65 18 96 0l-5 30c-29 12-58 12-86 0Z" />
          </>
        )}
      </svg>
    </div>
  );
}
