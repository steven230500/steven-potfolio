type Actor = "steven" | "tomas"
export type Rows = readonly string[]
type Layer = { rows: Rows; y: number }
export type Triple = readonly [Rows, Rows, Rows]

type View = {
  body: Rows
  bodyY: number
  legs: Triple
  legsY: number
  back?: Triple
  backY?: number
  front?: Triple
  frontY?: number
}

export type Sprite = { palette: Record<string, string>; down: View; side: View; up: View }

const FRAME_W = 40
const FRAME_H = 48
const ORIGIN_X = 8
const BOB = [0, 1, 1]
export const OUTLINE = "#140d0b"

export const STEVEN_FRONT_LEGS: Triple = [
  [
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........GGGOGGG.........",
    ".........BbBOBbB.........",
    ".........BbBOBbB.........",
    "........BBBBOBBBB........",
    "........BBBBOBBBB........",
    "........LLLLOLLLL........",
  ],
  [
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........PPPOPPp.........",
    ".........pPPOGGG.........",
    ".........GGGOBbB.........",
    ".........BbBOBbB.........",
    ".........BbBOBBBB........",
    "........BBBBOLLLL........",
    "........BBBB.............",
    "........LLLL.............",
  ],
  [
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........pPPOPPP.........",
    ".........GGGOPPp.........",
    ".........BbBOGGG.........",
    ".........BbBOBbB.........",
    "........BBBBOBbB.........",
    "........LLLLOBBBB........",
    ".............BBBB........",
    ".............LLLL........",
  ],
]

export const STEVEN_SIDE_LEGS: Triple = [
  [
    "..........pPPPP..........",
    "..........pPPPP..........",
    "..........pPPPP..........",
    "..........pPPPP..........",
    "..........gGGGG..........",
    "..........LBBbB..........",
    "..........LBBbB..........",
    "..........LBBbBBB........",
    "..........LBBBBBB........",
    "..........LLLLLLL........",
  ],
  [
    "..........PPPPP..........",
    ".........pPPPPPP.........",
    "........pppOPPPPP........",
    "........ppp..OPPPP.......",
    ".......ggg....OGGGG......",
    ".......LLL.....BBbB......",
    "......LLLL.....BBbBB.....",
    ".....LLLLL.....BBbBBBB...",
    ".....LLLL......BBBBBBB...",
    ".....LLL.......LLLLLLL...",
  ],
  [
    "..........PPPPP..........",
    ".........PPPPppp.........",
    "........PPPPPOppp........",
    ".......PPPPO..ppp........",
    "......GGGGO....ggg.......",
    "......BbBB.....LLLL......",
    ".....BbBB......LLLLL.....",
    "....BBbBB......LLLLLLL...",
    "....BBBBB......LLLLLLL...",
    "....LLLL.......LLLLLLL...",
  ],
]

const STEVEN: Sprite = {
  palette: {
    O: OUTLINE,
    E: "#1a100d",
    W: "#fff4dc",
    H: "#2b1b15",
    h: "#4d3124",
    k: "#74503a",
    S: "#e9b48c",
    s: "#c48a66",
    u: "#e7927c",
    m: "#8a3f35",
    T: "#47523f",
    t: "#323b2e",
    G: "#e9b94a",
    g: "#a8792a",
    C: "#b8222e",
    c: "#7c1520",
    r: "#e2473f",
    P: "#54423a",
    p: "#3d302a",
    B: "#3d271b",
    b: "#6a4430",
    L: "#24160f",
  },
  down: {
    bodyY: 11,
    body: [
      "..........H.H.H..........",
      "......HHHHhHhHHHHH.......",
      ".....HHHhhkhhHHHHHH......",
      "....HHHhkkhhHHHHhhHH.....",
      "....HHhhhHHHHHHHHhhHH....",
      "....HHHHHHHHHHHHHHHHH....",
      "....HHHHHSHHHHHSHHHHH....",
      "....HHHSSSSHHHSSSSHHH....",
      "...sHHSSSSSSSSSSSSSHHs...",
      "...sHSSSHHSSSSSHHSSSHs...",
      "...sHSSSWESSSSSEWSSSHs...",
      "...SHSSSSESSSSSESSSSHS...",
      "....HSSuSSSSSSSSSuSSH....",
      "....HsSSSSSmmmSSSSSsH....",
      "......sSSSSSSSSSSSs......",
      "........sssssssss........",
      "......crrrrSsSrrrrc......",
      ".....cCrrrrGgGrrrrCc.....",
      "....cCCCCCTTGTTCCCCCc....",
      "....cCCCCCtTTTtCCCCCc....",
      "...cCCCCCcTTGTTcCCCCCc...",
      "...cCCCCcCtTTTtCcCCCCc...",
      "...cCCCCcCLLGLLCcCCCCc...",
      "...cCCCCcCTtTtTCcCCCCc...",
      "...ccCCCcSTTtTTScCCCcc...",
      "....cccc.TTtTtTT.cccc....",
    ],
    legsY: 37,
    legs: STEVEN_FRONT_LEGS,
    frontY: 35,
    front: [
      [],
      [
        "...______________________",
        "...cCCC..................",
        "....cc...................",
      ],
      [
        "...______________________",
        ".................CCCc....",
        "...................cc....",
      ],
    ],
  },
  side: {
    bodyY: 11,
    body: [
      "..........HHH.H..........",
      ".......HHHhhHHHH.........",
      "......HHhhkhhHHHHH.......",
      ".....HHhkkhhHHHHHHH......",
      ".....HHhhhHHHHHHHHHH.....",
      ".....HHHHHHHHHHHHHHHH....",
      ".....HHHHHHHHHHHHSHHHH...",
      ".....HHHHHHHHHSSSSHSHH...",
      ".....HHHHHHSSSSSSSSSS....",
      ".....HHHHHsSsSSSSHHSS....",
      ".....HHHHHsSsSSSSSWES....",
      ".....HHHHHssSSSSSSSESS...",
      "......HHHHHsSSSSSuSSS....",
      "......HHHHSSSSSSSSSmS....",
      ".......HHHsSSSSSSSS......",
      "........HHHsssssss.......",
      "........crrrsssrr........",
      ".......cCrrrrrrGr........",
      "......cCCCCCCTTTTT.......",
      "......cCCCCCCtTTTT.......",
      ".....cCCCCCcCtTTTTT......",
      ".....cCCCCcCCtTTTTT......",
      ".....cCCCCcCCLLLGLL......",
      "....cCCCCcCCCtTtTTT......",
      "....cCCCccCCcTTtTTT......",
      "....ccccccccOTtTTtT......",
    ],
    legsY: 37,
    legs: STEVEN_SIDE_LEGS,
    backY: 33,
    back: [
      [
        "....cCc..................",
        "....cCCc.................",
        "....ccCc.................",
        ".....ccc.................",
      ],
      [
        "...cCCc..................",
        "..cCCCc..................",
        ".cCCcc...................",
        "ccc.c....................",
      ],
      [
        "...cCCc..................",
        "...cCCCc.................",
        "..cCcCc..................",
        "..cc.cc..................",
      ],
    ],
    frontY: 29,
    front: [
      [
        "............OTTO.........",
        "............tTTO.........",
        "............tTTO.........",
        "............tTTO.........",
        "............OGGO.........",
        "............OSSO.........",
      ],
      [
        "............OTTO.........",
        "...........OtTTO.........",
        "..........OtTTO..........",
        "..........OtTO...........",
        ".........OGGO............",
        ".........OSSO............",
      ],
      [
        "............OTTO.........",
        "............tTTTO........",
        ".............tTTTO.......",
        "..............tTTO.......",
        "..............OGGGO......",
        "...............OSSO......",
      ],
    ],
  },
  up: {
    bodyY: 11,
    body: [
      "..........H.H.H..........",
      "......HHHHhHhHHHHH.......",
      ".....HHHhhkhhHHHHHH......",
      "....HHHhkkhhHHHHhhHH.....",
      "....HHhhhHHHHHHHHhhHH....",
      "....HHHHhhHHHHHHHHHHH....",
      "....HHHHHHHHHhhHHHHHH....",
      "....HHhHHHHHHHHHHHhHH....",
      "...sHHHHHHHkhHHHHHHHHs...",
      "...sHHHHhHHHhhHHhHHHHs...",
      "...sHHHHHHHHHHHHHHHHHs...",
      "...SHHHHHHHHHHHHHHHHHS...",
      "....HHHHHhHHHHHhHHHHH....",
      "....HHHHHHHHHHHHHHHHH....",
      "......HHhHHHHHHHhHH......",
      "........sssssssss........",
      "......crrrrrrrrrrrc......",
      ".....cCrrrrrrrrrrrCc.....",
      "....cCCCCCCCCCCCCCCCc....",
      "....cCCCCCCCCCCCCCCCc....",
      "...cCCCCCcCCCCCcCCCCCc...",
      "...cCCCCCcCCCCCcCCCCCc...",
      "...cCCCCcCCCCCCCcCCCCc...",
      "...cCCCCcCCCCCCCcCCCCc...",
      "...cCCCcCCCCCCCCCcCCCc...",
      "...ccCcCCCCCCCCCCCcCcc...",
      "....ccccccccccccccccc....",
    ],
    legsY: 37,
    legs: STEVEN_FRONT_LEGS,
    frontY: 36,
    front: [
      [],
      [
        "...__________________....",
        "...cCcCCCCCCCCCCCCccc....",
        "....cccccccccccccc.......",
      ],
      [
        "....__________________...",
        "....cccCCCCCCCCCCCCCcCc..",
        ".......cccccccccccccc....",
      ],
    ],
  },
}

const TOMAS_FRONT_LEGS: Triple = [
  [
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........pPPOPPp.........",
    ".........BbBOBbB.........",
    ".........BbBOBbB.........",
    ".........BbBOBbB.........",
    "........BBBBOBBBB........",
    "........BBBBOBBBB........",
    "........LLLLOLLLL........",
  ],
  [
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........pPPOBbB.........",
    ".........BbBOBbB.........",
    ".........BbBOBbB.........",
    ".........BbBOBBBB........",
    "........BBBBOLLLL........",
    "........BBBB.............",
    "........LLLL.............",
  ],
  [
    ".........PPPOPPP.........",
    ".........pPPOPPp.........",
    ".........BbBOPPp.........",
    ".........BbBOBbB.........",
    ".........BbBOBbB.........",
    "........BBBBOBbB.........",
    "........LLLLOBBBB........",
    ".............BBBB........",
    ".............LLLL........",
  ],
]

const TOMAS: Sprite = {
  palette: {
    O: OUTLINE,
    E: "#1a100d",
    W: "#f3ead8",
    H: "#3a3634",
    h: "#5e5853",
    k: "#938b84",
    S: "#c98a62",
    s: "#9c6446",
    u: "#c47660",
    m: "#5a2e26",
    D: "#2b2320",
    d: "#4e4440",
    N: "#23262e",
    n: "#3a404d",
    A: "#c9962e",
    a: "#946a1d",
    y: "#e6b94f",
    G: "#f0d27a",
    g: "#a8792a",
    L: "#3a2418",
    P: "#3b3631",
    p: "#2a2622",
    B: "#2f1f16",
    b: "#563a28",
  },
  down: {
    bodyY: 10,
    body: [
      "........hhkhhHHH.........",
      "......HhhkkhhhHHHH.......",
      ".....HHhhhhhHHHhHHH......",
      "....HHHhhHHHHHHHhhHH.....",
      "....HHHHHHHHHHHHHHHHH....",
      "....HHkHHHHHHHHHHhHHH....",
      "....HkSSSSSSSSSSSSSkH....",
      "...sHkSSSSSSSSSSSSSkHs...",
      "...skSSDDDSSSSSDDDSSks...",
      "...sHSSSWESSSSSEWSSSHs...",
      "...SHSSSSESSSSSESSSSHS...",
      "....HdSSSSSSsSSSSSSdH....",
      "....HDdSSDDDDDDDSSdDH....",
      "....HDDDDDdmmmdDDDDDH....",
      "....HDDDDDDDdDDDDDDDH....",
      "......DDDdDDDDDdDDD......",
      "........DDDDDDDDD........",
      "......yAAAaNNNaAAAy......",
      "....aAAAAAaNnNaAAAAAa....",
      "...aAAOAAAyNNNyAAAOAAa...",
      "...aAAOAAGyNnNyGAAOAAa...",
      "...aAAOAAAyNNNyAAAOAAa...",
      "...aAAOAAGyNnNyGAAOAAa...",
      "...aAAOAAAyNNNyAAAOAAa...",
      "...aAAOLLLLLGLLLLLOAAa...",
      "...yyyOAAAyPPPyAAAOyyy...",
      "...SSsOAAAyPPPyAAAOsSS...",
      "....ss.aAAyPPPyAAa.ss....",
      ".......aaaa...aaaa.......",
    ],
    legsY: 38,
    legs: TOMAS_FRONT_LEGS,
    frontY: 35,
    front: [
      [],
      [
        "...___...........___.....",
        "...yyy...................",
        "...SSs...................",
        "....ss...................",
      ],
      [
        "...___...........___.....",
        "...................yyy...",
        "...................sSS...",
        "...................ss....",
      ],
    ],
  },
  side: {
    bodyY: 10,
    body: [
      "........hhkhhH...........",
      "......HhhkkhhhHHH........",
      ".....HHhhhhkhhHHHH.......",
      ".....HHhhHHHHHHHHHH......",
      ".....HHHHHHHHHHHHHHH.....",
      ".....HHkHHHHHHSSSSSS.....",
      ".....HHHHHHHhSSSSSSSS....",
      ".....HHHHHHkSSSSSSSSS....",
      ".....HHHHHHsSsSSSDDDS....",
      ".....HHHHHksssSSSSWES....",
      ".....HHHHHksSsSSSSSESS...",
      ".....HHHHHdDsSSSSSSsSSS..",
      "......HHHHDDDSSSSDDDDD...",
      "......HHHsDDDdDDDDDmDD...",
      "........sDDDDDDdDDDD.....",
      ".........sDDDdDDDDD......",
      "...........DDDDDD........",
      ".........aAAyNNy.........",
      "........aAAAAANNy........",
      ".......aAAAAAAANy........",
      ".......aAAAAAAAAy........",
      ".......aAAAAAAAAG........",
      ".......aAAAAAAAAy........",
      ".......aLLLLLLLLL........",
      ".......aAAAAAAAAy........",
      "......aAAAAAAAAAy........",
      "......aAAAAAAAAAAy.......",
      "......aaaaaaaaaaaa.......",
    ],
    legsY: 38,
    legs: [
      [
        "..........pPPPP..........",
        "..........pPPPP..........",
        "..........pPPPP..........",
        "..........LBBbB..........",
        "..........LBBbB..........",
        "..........LBBbB..........",
        "..........LBBbBBB........",
        "..........LBBBBBB........",
        "..........LLLLLLL........",
      ],
      [
        ".........pPPPPPP.........",
        "........pppOPPPPP........",
        "........ppp..OPPPP.......",
        ".......LLL....OBBbB......",
        ".......LLL.....BBbB......",
        "......LLLL.....BBbBB.....",
        ".....LLLLL.....BBbBBBB...",
        ".....LLLL......BBBBBBB...",
        ".....LLL.......LLLLLLL...",
      ],
      [
        ".........PPPPppp.........",
        "........PPPPPOppp........",
        ".......PPPPO..ppp........",
        "......BbBBO....LLL.......",
        "......BbBB.....LLLL......",
        ".....BbBB......LLLLL.....",
        "....BBbBB......LLLLLLL...",
        "....BBBBB......LLLLLLL...",
        "....LLLL.......LLLLLLL...",
      ],
    ],
    backY: 35,
    back: [
      [
        "......aAA................",
        "......aaa................",
      ],
      [
        ".....aAAA................",
        "....aaaa.................",
      ],
      [
        ".....aAAA................",
        "....aaaa.................",
      ],
    ],
    frontY: 28,
    front: [
      [
        "...........OAAO..........",
        "...........aAAO..........",
        "...........aAAO..........",
        "...........aAAO..........",
        "...........aAAO..........",
        "...........OyyO..........",
        "...........OSSO..........",
        "............OO...........",
      ],
      [
        "...........OAAO..........",
        "..........OaAAO..........",
        ".........OaAAO...........",
        "........OaAAO............",
        "........OaAO.............",
        ".......OyyO..............",
        ".......OSSO..............",
        "........OO...............",
      ],
      [
        "...........OAAO..........",
        "...........aAAAO.........",
        "............aAAAO........",
        ".............aAAAO.......",
        "..............aAAO.......",
        "..............OyyyO......",
        "...............OSSO......",
        "................OO.......",
      ],
    ],
  },
  up: {
    bodyY: 10,
    body: [
      "........hhkhhHHH.........",
      "......HhhkkhhhHHHH.......",
      ".....HHhhhhhHHHhHHH......",
      "....HHHhhHHHHHHHhhHH.....",
      "....HHHHHHHHhHHHHHHHH....",
      "....HHhHHHHHHHHHHhHHH....",
      "....HHHHHHhHHHHHHHHHH....",
      "...sHHHHHHHHHHHHHHHHHs...",
      "...sHHHHhHHHHHHhHHHHHs...",
      "...sHHHHHHHHkHHHHHHHHs...",
      "...SHHHHHHHHHHHHHHHHHS...",
      "....DHHHHHHHHHHHHHHHD....",
      "....DDHHHHHHHHHHHHHDD....",
      "....DHHHHHHHhHHHHHHHD....",
      ".....DHHHHHHHHHHHHHD.....",
      "......DHHHhHHHHhHHD......",
      "........sssssssss........",
      "......ayyyyyyyyyyya......",
      "....aAAAAAAAAAAAAAAAa....",
      "...aAAOAAAAAAAAAAAOAAa...",
      "...aAAOAAAAAaAAAAAOAAa...",
      "...aAAOAAAAAaAAAAAOAAa...",
      "...aAAOAAAAAaAAAAAOAAa...",
      "...aAAOAAAAAaAAAAAOAAa...",
      "...aAAOLLLLLGLLLLLOAAa...",
      "...yyyOAAAAAaAAAAAOyyy...",
      "...SSsOAAAAAaAAAAAOsSS...",
      "....ss.aAAAAaAAAAa.ss....",
      ".......aaaaaaaaaaa.......",
    ],
    legsY: 38,
    legs: TOMAS_FRONT_LEGS,
    frontY: 35,
    front: [
      [],
      [
        "...___...........___.....",
        "...yyy...................",
        "...SSs...................",
        "....ss...................",
      ],
      [
        "...___...........___.....",
        "...................yyy...",
        "...................sSS...",
        "...................ss....",
      ],
    ],
  },
}

const SPRITES: Record<Actor, Sprite> = { steven: STEVEN, tomas: TOMAS }

function layers(view: View, frame: number): Layer[] {
  const bob = BOB[frame]
  const list: Layer[] = []
  if (view.back) list.push({ rows: view.back[frame], y: (view.backY ?? 0) + bob })
  list.push({ rows: view.legs[frame], y: view.legsY })
  list.push({ rows: view.body, y: view.bodyY + bob })
  if (view.front) list.push({ rows: view.front[frame], y: (view.frontY ?? 0) + bob })
  return list
}

function paint(list: Layer[]): string[][] {
  const grid = Array.from({ length: FRAME_H }, () => Array<string>(FRAME_W).fill(""))
  for (const { rows, y } of list) {
    rows.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        const ch = row[c]
        const gx = ORIGIN_X + c
        const gy = y + r
        if (ch === "." || ch === " " || gx < 0 || gy < 0 || gx >= FRAME_W || gy >= FRAME_H) continue
        grid[gy][gx] = ch === "_" ? "" : ch
      }
    })
  }
  const outlined = grid.map(row => row.slice())
  for (let y = 0; y < FRAME_H; y++) {
    for (let x = 0; x < FRAME_W; x++) {
      if (grid[y][x]) continue
      const near = [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => {
        const v = grid[y + dy]?.[x + dx]
        return v !== undefined && v !== "" && v !== "O"
      })
      if (near) outlined[y][x] = "O"
    }
  }
  return outlined
}

function mirror(grid: string[][]): string[][] {
  return grid.map(row => row.map((_, x) => (FRAME_W - x < FRAME_W ? row[FRAME_W - x] : "")))
}

export function spriteSheet(actor: Actor): HTMLCanvasElement {
  return renderSheet(SPRITES[actor])
}

export function renderSheet(sprite: Sprite): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = FRAME_W * 12
  canvas.height = FRAME_H
  const context = canvas.getContext("2d")
  if (!context) return canvas
  context.imageSmoothingEnabled = false
  const frames: string[][][] = []
  for (let frame = 0; frame < 3; frame++) frames.push(paint(layers(sprite.down, frame)))
  for (let frame = 0; frame < 3; frame++) frames.push(mirror(paint(layers(sprite.side, frame))))
  for (let frame = 0; frame < 3; frame++) frames.push(paint(layers(sprite.side, frame)))
  for (let frame = 0; frame < 3; frame++) frames.push(paint(layers(sprite.up, frame)))
  frames.forEach((grid, index) => {
    grid.forEach((row, y) => {
      let x = 0
      while (x < FRAME_W) {
        const key = row[x]
        if (!key) {
          x++
          continue
        }
        let w = 1
        while (row[x + w] === key) w++
        context.fillStyle = sprite.palette[key] ?? OUTLINE
        context.fillRect(index * FRAME_W + x, y, w, 1)
        x += w
      }
    })
  })
  return canvas
}
