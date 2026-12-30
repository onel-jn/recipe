export const Dice = ({ rolling }: { rolling?: boolean }) => (
  <svg className={rolling ? "dice rolling" : "dice"} viewBox="0 0 24 24" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="3.500" />
    <circle cx="8.500" cy="8.500" r="1.350" />
    <circle cx="15.500" cy="8.500" r="1.350" />
    <circle cx="12" cy="12" r="1.350" />
    <circle cx="8.500" cy="15.500" r="1.350" />
    <circle cx="15.500" cy="15.500" r="1.350" />
  </svg>
);
