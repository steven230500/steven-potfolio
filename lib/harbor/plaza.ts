export type District = "pegasos" | "getsemani" | "sanfelipe" | "vault"
export const exits: Record<District, District> = {
  pegasos: "getsemani", getsemani: "sanfelipe", sanfelipe: "pegasos", vault: "sanfelipe",
}
export type Stop = "talk" | "agency" | "gate" | "neighbor" | "residence" | "projection"
  | "cartography" | "archive" | "calendar" | "clinic" | "privacy"

const boundary = [
  [327, 757], [352, 608], [521, 582], [541, 515], [838, 471],
  [1064, 511], [1260, 608], [1390, 574], [1624, 696], [1592, 784],
  [935, 789], [860, 842], [875, 1100], [720, 1100], [755, 838], [612, 789], [384, 781],
].map(([x, y]) => ({ x, y }))

export const captain = { x: 665, y: 612 }
export const neighbors = {
  pegasos: { x: 482, y: 668 },
  getsemani: { x: 1050, y: 830 },
}

export const promenades = {
  pegasos: { left: 515, right: 1290, y: 754 },
  getsemani: { left: 438, right: 1260, y: 887 },
}

export const districts = {
  sanfelipe: {
    boundary: [
      [370, 632], [558, 611], [720, 611], [862, 678], [939, 678], [1080, 611],
      [1324, 611], [1450, 637], [1492, 690], [1570, 852], [1420, 893],
      [1400, 987], [302, 987], [351, 783], [48, 881], [48, 842], [314, 705],
    ].map(([x, y]) => ({ x, y })),
    start: { x: 900, y: 785 },
    stops: {
      cartography: { x: 619, y: 619 },
      archive: { x: 1179, y: 619 },
      gate: { x: 319, y: 745 },
    },
  },
  vault: {
    boundary: [[360, 635], [1440, 635], [1440, 945], [360, 945]].map(([x, y]) => ({ x, y })),
    start: { x: 900, y: 814 },
    stops: {
      calendar: { x: 580, y: 645 },
      clinic: { x: 900, y: 645 },
      privacy: { x: 1220, y: 645 },
      gate: { x: 900, y: 940 },
    },
  },
  pegasos: {
    boundary,
    start: { x: 804, y: 712 },
    stops: {
      neighbor: { x: 546, y: 685 },
      talk: { x: 731, y: 635 },
      agency: { x: 1060, y: 525 },
      gate: { x: 698, y: 505 },
    },
  },
  getsemani: {
    boundary: [
      [226, 578], [314, 630], [430, 704], [642, 656], [932, 526],
      [1064, 522], [1264, 620], [1380, 659], [1370, 720], [1540, 830],
      [1330, 917], [1030, 1008], [746, 1032], [398, 925], [218, 800], [245, 735],
    ].map(([x, y]) => ({ x, y })),
    start: { x: 838, y: 726 },
    stops: {
      gate: { x: 306, y: 655 },
      neighbor: { x: 984, y: 830 },
      projection: { x: 704, y: 644 },
      residence: { x: 1060, y: 536 },
    },
  },
}
