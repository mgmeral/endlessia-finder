import type { ReactNode } from 'react';

/** The pictures on glass and on stones, in a box of 24 round 0, 0. */
const PICTURE: Readonly<Record<string, ReactNode>> = {
  sun: <path d="M0 -5a5 5 0 1 0 0 10a5 5 0 1 0 0 -10M0 -11v3M0 8v3M-11 0h3M8 0h3M-7.8 -7.8l2.1 2.1M5.7 5.7l2.1 2.1M-7.8 7.8l2.1 -2.1M5.7 -5.7l2.1 -2.1" />,
  moon: <path d="M4 -10a10.5 10.5 0 1 0 4 15.5a8.6 8.6 0 0 1 -4 -15.5z" />,
  star: <path d="M0 -11l3.2 7.2l7.8 0.8l-5.9 5.2l1.7 7.7l-6.8 -4l-6.8 4l1.7 -7.7l-5.9 -5.2l7.8 -0.8z" />,
  ship: <path d="M-10 4h20l-4 6h-12zM-1 2v-13l-7 11zM2 1v-9l6 9z" />,
  tree: <path d="M-1.5 11v-6h3v6M0 -11l5 6h-2.5l4.5 5h-3l4 5h-16l4 -5h-3l4.5 -5h-2.5z" />,
  tower: <path d="M-5 11v-15h10v15zM-6.5 -4l6.5 -7l6.5 7zM-1.5 11v-5h3v5M-1.5 1v-2.5h3v2.5z" />,
  mountain: <path d="M-11 9l8 -17l4.5 9l2.5 -4l7 12zM-5.6 -2.5l2.2 2l1.8 -1.5l1.2 1.5" />,
  bird: <path d="M-10 2c4 0.5 5 -2 7 -4.5c2 -2.5 6 -3 7.5 -0.5l4 1l-3.5 1.5c0 5 -4 7.5 -8 7.5zM-4 -1.5c-1 -3 -3 -5 -5.5 -6c0 4 1.5 7 4 8.5" />,
  fish: <path d="M-10 -5l5 4c3 -5 10 -5.5 14 1c-4 6.5 -11 6 -14 1l-5 4c1.5 -3.5 1.5 -6.5 0 -10zM5 -1.5v0.1" />,
  leaf: <path d="M-7 8c-3 -9 3 -16 14 -17c1 11 -5 17 -14 17zM-9.5 11c3 -6 7 -10 11.5 -14" />,
  key: <path d="M0 -11a4.5 4.5 0 1 0 0 9a4.5 4.5 0 1 0 0 -9M0 -2v13M0 10h5M0 6h4" />,
  flower: <path d="M0 -3.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0 -5M-2 -3.5c-3 -6 7 -6 4 0M2 -2.5c6 -3 6 6 0 3M-2 -2.5c-6 -3 -6 6 0 3M-1.5 1.5c-3 5 6 5 3 0M0 5v6" />,
  bell: <path d="M-7 5c3 -2.5 2 -6 3 -9c1.3 -4 6.7 -4 8 0c1 3 0 6.5 3 9zM0 -7v-3M-1.5 6.5c0 3 3 3 3 0" />,
  shell: <path d="M0 9c-6 0 -10 -5 -10 -9c0 -5 5 -9 10 -9s10 4 10 9c0 4 -4 9 -10 9zM0 9v-18M0 9l-6 -15.5M0 9l6 -15.5M-3 9v2h6v-2" />,
};
export const Picture = ({ id, at }: { id: string; at: string }) => (
  <g transform={at} className="m-glass-picture">
    {PICTURE[id]}
  </g>
);
