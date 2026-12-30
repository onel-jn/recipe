export const Arrow = () => (
  <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 16L16 4M6 4H16V14" />
  </svg>
);

const paths = {
  search: "M15.500 15.500L21 21M17 10.500A6.500 6.500 0 1 1 4 10.500A6.500 6.500 0 0 1 17 10.500Z",
  prev: "M15 4L7 12L15 20",
  next: "M9 4L17 12L9 20",
  close: "M5 5L19 19M19 5L5 19",
};

export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);
