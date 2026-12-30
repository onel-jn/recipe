export const Arrow = () => (
  <svg className="arrow" viewBox="0 0 20 20" aria-hidden="true">
    <path d="M4 16L16 4M6 4H16V14" />
  </svg>
);

const paths = {
  search: "M15.500 15.500L21 21M17 10.500A6.500 6.500 0 1 1 4 10.500A6.500 6.500 0 0 1 17 10.500Z",
  prev: "M15 4L7 12L15 20",
  next: "M9 4L17 12L9 20",
  share: "M12 15V3.500M7.500 8L12 3.500L16.500 8M6 11.500H4.500V20.500H19.500V11.500H18",
  copy: "M8.500 8.500H20V20H8.500ZM15.500 8.500V4H4V15.500H8.500",
  check: "M4.500 12.500L10 18L19.500 7",
  sun: "M16 12A4 4 0 1 1 8 12A4 4 0 0 1 16 12ZM12 2.500V5M12 19V21.500M2.500 12H5M19 12H21.500M5.300 5.300L7 7M17 17L18.700 18.700M18.700 5.300L17 7M7 17L5.300 18.700",
  minus: "M5 12H19",
  plus: "M5 12H19M12 5V19",
  close: "M5 5L19 19M19 5L5 19",
};

export const Icon = ({ name }: { name: keyof typeof paths }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
);
