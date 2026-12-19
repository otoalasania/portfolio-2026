function Icon({ children, size = 16 }: { children: React.ReactNode; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" width={size} height={size} style={{ flexShrink: 0 }}>
      {children}
    </svg>
  );
}

export const CloudIcon = () => (
  <Icon>
    <path
      d="M7.5 17.5h9a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 7.6 9.55 4 4 0 0 0 7.5 17.5Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
  </Icon>
);

const raisedCloud = "M7.5 14.5h9a3.5 3.5 0 0 0 .5-6.96A5 5 0 0 0 7.6 6.55 4 4 0 0 0 7.5 14.5Z";

export const SunIcon = () => (
  <Icon>
    <circle cx="12" cy="12" r="3.75" stroke="currentColor" strokeWidth="1.75" />
    <path
      d="M12 3.5v1.75M12 18.75v1.75M3.5 12h1.75M18.75 12h1.75M6 6l1.24 1.24M16.76 16.76 18 18M6 18l1.24-1.24M16.76 7.24 18 6"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
  </Icon>
);

export const PartlyCloudyIcon = () => (
  <Icon>
    <path
      d="M12.6 8.1A3.25 3.25 0 1 0 6.9 11.5M9 3.25v1.25M3.25 9H4.5M4.9 4.9l.9.9M13.1 4.9l-.9.9"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M9.5 19.5h7.25a3 3 0 0 0 .45-5.97 4.25 4.25 0 0 0-8.06-1.23A3.6 3.6 0 0 0 9.5 19.5Z"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinejoin="round"
    />
  </Icon>
);

export const FogIcon = () => (
  <Icon>
    <path d="M4 8h16M6 12h14M4 16h12" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </Icon>
);

export const RainIcon = () => (
  <Icon>
    <path d={raisedCloud} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M9 17.5 8 20M12.5 17.5l-1 2.5M16 17.5l-1 2.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
  </Icon>
);

export const StormIcon = () => (
  <Icon>
    <path d={raisedCloud} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path
      d="M12.5 15.5 10.75 18.5h2.75L11.75 21.5"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Icon>
);

export const SnowIcon = () => (
  <Icon>
    <path d={raisedCloud} stroke="currentColor" strokeWidth="1.75" strokeLinejoin="round" />
    <path d="M8.5 18h.01M12 19.5h.01M15.5 18h.01M10.25 21.5h.01M13.75 21.5h.01" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" />
  </Icon>
);

export const ArrowDownIcon = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" width={size} height={size} style={{ flexShrink: 0 }}>
    <path d="M12 5v14M6 13l6 6 6-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const DocumentDownIcon = () => (
  <Icon size={20}>
    <path d="M7.5 3.5h6L18 8v11a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19V5a1.5 1.5 0 0 1 1.5-1.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path d="M13 3.5V8h5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    <path data-arrow d="M12 10.5v6M9.5 14l2.5 2.5 2.5-2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Icon>
);
