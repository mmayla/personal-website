// Everything the page says, in one place. The field notes are placeholders:
// replace them with your own short, concrete one-liners.

export const tagline =
  "Senior software engineer. I build systems that move money and products that feel light.";

export const principles = [
  {
    title: "Boring infrastructure, exciting products",
    body: "The best systems are the ones nobody has to think about at 3 a.m. That quiet is what lets the product be bold.",
  },
  {
    title: "Make the right thing the easy thing",
    body: "Good tooling, clear interfaces and sharp defaults do more for a team than any amount of process.",
  },
  {
    title: "Ship small, learn fast, measure honestly",
    body: "Small changes reach people sooner and fail smaller. Numbers decide what worked, not opinions.",
  },
];

export interface Star {
  /** 0–100, left to right. */
  x: number;
  /** 0–75, top to bottom. */
  y: number;
  note: string;
}

export interface Constellation {
  name: string;
  designation: string;
  stars: Star[];
  /** Pairs of indexes into `stars`. */
  lines: [number, number][];
}

export const constellations: Constellation[] = [
  {
    name: "Distributed Systems",
    designation: "SYS-01",
    stars: [
      { x: 14, y: 52, note: "Idempotency keys everywhere. Retries should be boring." },
      { x: 32, y: 24, note: "Queues, outboxes and sagas: making many services agree." },
      { x: 55, y: 36, note: "Designing for the failure first, then the happy path." },
      { x: 76, y: 16, note: "Observability you can actually ask questions of." },
      { x: 84, y: 58, note: "Capacity planning before the traffic arrives, not after." },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
  {
    name: "Money Movement",
    designation: "PAY-02",
    stars: [
      { x: 18, y: 20, note: "Ledgers that always balance, down to the last cent." },
      { x: 40, y: 46, note: "Payment flows that are correct first and fast second." },
      { x: 62, y: 22, note: "Reconciliation as a feature, not an afterthought." },
      { x: 80, y: 50, note: "Currencies, rounding and time zones: the fun parts." },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [1, 3],
    ],
  },
  {
    name: "Frontend Craft",
    designation: "UI-03",
    stars: [
      { x: 12, y: 36, note: "Interfaces that feel instant, even when the network isn't." },
      { x: 34, y: 14, note: "Accessibility built in from the first component." },
      { x: 52, y: 44, note: "Design systems that designers and engineers both enjoy." },
      { x: 72, y: 26, note: "Animation with a purpose: guiding, never decorating." },
      { x: 88, y: 56, note: "This page: raw WebGL, one draw call, no framework." },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    name: "Developer Experience",
    designation: "DX-04",
    stars: [
      { x: 20, y: 56, note: "Fast CI is a feature. Every minute saved compounds." },
      { x: 28, y: 22, note: "Tooling that catches mistakes before review does." },
      { x: 56, y: 32, note: "Docs that answer the question you actually have." },
      { x: 78, y: 18, note: "Mentoring: leaving every team a bit stronger." },
      { x: 70, y: 60, note: "Paved roads: the right way is the easy way." },
    ],
    lines: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
];
