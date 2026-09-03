export type NetworkNode = {
  id: string;
  cx: number;
  cy: number;
};

export type NetworkRoute = {
  id: string;
  path: string;
  from: string;
  to: string;
  strokeOpacity: number;
  duration: number;
  delay: number;
  animate?: boolean;
};

export const desktopNodes: NetworkNode[] = [
  { id: "a", cx: 70, cy: 70 },
  { id: "b", cx: 930, cy: 55 },
  { id: "c", cx: 35, cy: 290 },
  { id: "d", cx: 965, cy: 310 },
  { id: "e", cx: 110, cy: 530 },
  { id: "f", cx: 890, cy: 545 },
  { id: "g", cx: 180, cy: 35 },
  { id: "h", cx: 820, cy: 40 },
  { id: "i", cx: 55, cy: 470 },
  { id: "j", cx: 945, cy: 460 },
  { id: "k", cx: 280, cy: 565 },
  { id: "l", cx: 720, cy: 570 },
  { id: "m", cx: 140, cy: 170 },
  { id: "n", cx: 860, cy: 185 },
];

export const desktopRoutes: NetworkRoute[] = [
  {
    id: "route-1",
    path: "M 70 70 C 180 120, 620 480, 890 545",
    from: "a",
    to: "f",
    strokeOpacity: 0.08,
    duration: 11,
    delay: 0,
    animate: true,
  },
  {
    id: "route-2",
    path: "M 930 55 C 700 80, 280 200, 35 290",
    from: "b",
    to: "c",
    strokeOpacity: 0.06,
    duration: 13.5,
    delay: 2.8,
    animate: true,
  },
  {
    id: "route-3",
    path: "M 965 310 C 780 380, 320 460, 110 530",
    from: "d",
    to: "e",
    strokeOpacity: 0.1,
    duration: 14,
    delay: 5.3,
    animate: true,
  },
  {
    id: "route-4",
    path: "M 180 35 C 120 140, 90 320, 55 470",
    from: "g",
    to: "i",
    strokeOpacity: 0.07,
    duration: 9.5,
    delay: 7.1,
    animate: true,
  },
  {
    id: "route-5",
    path: "M 820 40 C 760 180, 520 420, 280 565",
    from: "h",
    to: "k",
    strokeOpacity: 0.05,
    duration: 12,
    delay: 10.4,
    animate: true,
  },
  {
    id: "route-6",
    path: "M 945 460 C 820 380, 400 240, 140 170",
    from: "j",
    to: "m",
    strokeOpacity: 0.09,
    duration: 6.5,
    delay: 3.5,
    animate: true,
  },
  {
    id: "route-7",
    path: "M 860 185 C 780 300, 750 450, 720 570",
    from: "n",
    to: "l",
    strokeOpacity: 0.07,
    duration: 10.7,
    delay: 8.2,
    animate: false,
  },
  {
    id: "route-8",
    path: "M 35 290 C 200 220, 640 100, 820 40",
    from: "c",
    to: "h",
    strokeOpacity: 0.06,
    duration: 15,
    delay: 1.2,
    animate: false,
  },
  {
    id: "route-9",
    path: "M -20 180 C 80 200, 200 520, 110 530",
    from: "a",
    to: "e",
    strokeOpacity: 0.05,
    duration: 12.5,
    delay: 6,
    animate: false,
  },
  {
    id: "route-10",
    path: "M 1020 200 C 900 280, 950 420, 945 460",
    from: "b",
    to: "j",
    strokeOpacity: 0.08,
    duration: 11.8,
    delay: 4,
    animate: false,
  },
];

export const mobileNodes: NetworkNode[] = [
  { id: "ma", cx: 60, cy: 80 },
  { id: "mb", cx: 940, cy: 70 },
  { id: "mc", cx: 40, cy: 300 },
  { id: "md", cx: 960, cy: 320 },
  { id: "me", cx: 90, cy: 520 },
  { id: "mf", cx: 910, cy: 530 },
  { id: "mg", cx: 160, cy: 40 },
  { id: "mh", cx: 840, cy: 45 },
];

export const mobileRoutes: NetworkRoute[] = [
  {
    id: "m-route-1",
    path: "M 60 80 C 120 200, 700 480, 910 530",
    from: "ma",
    to: "mf",
    strokeOpacity: 0.08,
    duration: 12,
    delay: 0,
    animate: true,
  },
  {
    id: "m-route-2",
    path: "M 940 70 C 700 100, 200 220, 40 300",
    from: "mb",
    to: "mc",
    strokeOpacity: 0.06,
    duration: 10,
    delay: 3.2,
    animate: true,
  },
  {
    id: "m-route-3",
    path: "M 960 320 C 700 400, 250 480, 90 520",
    from: "md",
    to: "me",
    strokeOpacity: 0.09,
    duration: 6.5,
    delay: 5.8,
    animate: true,
  },
  {
    id: "m-route-4",
    path: "M 160 40 C 100 180, 70 380, 90 520",
    from: "mg",
    to: "me",
    strokeOpacity: 0.07,
    duration: 13,
    delay: 1.5,
    animate: false,
  },
  {
    id: "m-route-5",
    path: "M 840 45 C 780 200, 820 400, 910 530",
    from: "mh",
    to: "mf",
    strokeOpacity: 0.05,
    duration: 11,
    delay: 7,
    animate: false,
  },
  {
    id: "m-route-6",
    path: "M -30 300 C 80 280, 900 120, 940 70",
    from: "mc",
    to: "mb",
    strokeOpacity: 0.06,
    duration: 14,
    delay: 2,
    animate: false,
  },
];
