/*
  Hand-drawn line art shared by every illustration on the site. Each shape is a
  list of SVG path strings; `fill` paths get a paper fill and an ink outline,
  `ink` paths are solid, `stroke` paths are outline only. The drawings are
  original and deliberately rough, so they can wobble with the `.boil` filter.
*/

export type Shape = { fill?: string[]; ink?: string[]; stroke?: string[] }

/** Person in a 40 × 60 box; feet at y = 56, centre x = 20. */
export const PERSON = {
  head: 'M30.2 16a10.2 10.2 0 1 1-20.4 0a10.2 10.2 0 1 1 20.4 0Z',
  body: 'M12.6 32c0-5.5 3.2-7.8 7.4-7.8s7.4 2.3 7.4 7.8v10.5c0 3-3.2 5-7.4 5s-7.4-2-7.4-5Z',
  legs: 'M17 46.5v8.5M23 46.5v8.5',
  arms: 'M13.2 32l-4.6 8M26.8 32l4.6 8',
  eyes: 'M17.6 12.6a1.4 1.4 0 1 1-2.8 0a1.4 1.4 0 1 1 2.8 0ZM25.2 12.6a1.4 1.4 0 1 1-2.8 0a1.4 1.4 0 1 1 2.8 0Z',
}

export type Hat = 'none' | 'beanie' | 'top' | 'cap' | 'bucket' | 'bow'
export type Accessory = 'none' | 'scarf' | 'umbrella' | 'bag' | 'glasses' | 'ladder' | 'crate'
export type Tint = 'paper' | 'ink' | 'smudge' | 'accent'

export const HATS: Record<Hat, Shape> = {
  none: {},
  beanie: { ink: ['M10.4 11c0-6.5 4.4-9.4 9.6-9.4s9.6 2.9 9.6 9.4Z', 'M22.4 1.2a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 1 1 4.8 0Z'] },
  top: { ink: ['M14.2 1.5h11.6v10.5h-11.6Z', 'M9.5 11.5h21v3h-21Z'] },
  cap: { ink: ['M10.6 10.6c0-5.5 4.2-8.4 9.4-8.4s9.4 2.9 9.4 8.4Z', 'M26.5 8.4h8.5v2.8h-8.5Z'] },
  bucket: { fill: ['M13.2 11.5l2.2-6.6h9.2l2.2 6.6Z', 'M9 11.2h22v3h-22Z'] },
  bow: { ink: ['M20 7.5l-6.5-4.5v9Z', 'M20 7.5l6.5-4.5v9Z', 'M21.6 7.5a1.6 1.6 0 1 1-3.2 0a1.6 1.6 0 1 1 3.2 0Z'] },
}

export const ACCESSORIES: Record<Accessory, Shape> = {
  none: {},
  scarf: { ink: ['M12.6 23.2h14.8v4.2h-14.8Z', 'M21.6 27h4.2v8h-4.2Z'] },
  umbrella: { fill: ['M23 13.5a11.5 8.5 0 0 1 23 0Z'], stroke: ['M34.5 13.5v26c0 2-2.5 2-2.5 0', 'M26.5 39.5h5'] },
  bag: { fill: ['M27.5 32.5h8v8.5h-8Z'], stroke: ['M14.5 24.5l16.5 8'] },
  glasses: { stroke: ['M18.8 12.8a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0Z', 'M26.4 12.8a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0Z', 'M18.8 12.6h2.4'] },
  ladder: { stroke: ['M2 52L32 0', 'M9 56L39 4', 'M7 43.5l7 4', 'M12 35l7 4', 'M17 26.3l7 4', 'M22 17.6l7 4', 'M27 9l7 4'] },
  crate: { fill: ['M24 30h17v15h-17Z'], stroke: ['M24 30l4-4h17l-4 4', 'M41 30l4-4v15l-4 4', 'M32.5 26v19'] },
}

/** Small objects in a 100 × 100 box centred on 0,0. */
export type DoodleKind = 'doc' | 'terminal' | 'box' | 'disk' | 'arrow' | 'check' | 'folder'

export const OBJECTS: Record<DoodleKind, Shape> = {
  doc: {
    fill: ['M-30 -40h44l16 16v64h-60Z'],
    ink: ['M14 -40l16 16h-16Z'],
    stroke: ['M-20 -8h32', 'M-20 4h32', 'M-20 16h20', 'M-20 -22h18'],
  },
  terminal: {
    fill: ['M-40 -36h80v64h-80Z'],
    ink: ['M-40 -36h80v12h-80Z'],
    stroke: ['M-34 -16l8 8-8 8', 'M-18 0h14', 'M-12 -28h4', 'M-2 -28h4'],
  },
  box: {
    fill: ['M-34 -8h68v48h-68Z'],
    ink: ['M-6 -8h12v48h-12Z'],
    stroke: ['M-34 -8l14-12h68l-14 12', 'M34 -8l14-12v48l-14 12'],
  },
  disk: {
    fill: ['M-34 -36h58l12 12v60h-70Z'],
    ink: ['M-20 -36h34v22h-34Z', 'M-22 8h44v28h-44Z'],
    stroke: ['M-14 -30h20', 'M-14 -23h10'],
  },
  arrow: {
    stroke: ['M-34 22c0-32 20-50 58-50', 'M16 -36l16 8-18 10'],
  },
  check: {
    stroke: ['M-30 0l18 18 42-42'],
  },
  folder: {
    fill: ['M-38 -28h30l8 8h38v48h-76Z'],
    stroke: ['M-38 -20h76'],
  },
}

export type Pose = 'idle' | 'lean' | 'reach' | 'cheer' | 'wave' | 'lift'

/** Arm paths per pose. The body, legs and head are shared, so the crew stays consistent. */
export const POSES: Record<Pose, { arms: string }> = {
  idle: { arms: PERSON.arms },
  lean: { arms: 'M13.2 32l-4.8 10M26.8 32l4 9' },
  reach: { arms: 'M13.2 32l-6.4 7M26.8 32l6.4 7' },
  cheer: { arms: 'M13.2 32l-4.6-10M26.8 32l4.6-10' },
  wave: { arms: 'M13.2 32l-4.2 8.6M26.8 32l3.4-11' },
  lift: { arms: 'M13.2 32l-1.8 8M26.8 32l1.8 8' },
}

export const TINTS: Record<Tint, { body: string; head: string }> = {
  paper: { body: '#ffffff', head: '#ffffff' },
  ink: { body: '#1b1b1b', head: '#ffffff' },
  smudge: { body: '#bdbab3', head: '#ffffff' },
  accent: { body: '#c8eef4', head: '#ffffff' },
}
