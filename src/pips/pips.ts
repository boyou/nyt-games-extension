import { assertNonNull } from "~/maybe";

export interface Domino {
  x: number;
  y: number;
}

export interface Cell {
  x: number;
  y: number;
}

export type Restraint =
  | { tag: "EQ" }
  | { tag: "NE" }
  | { tag: "SUM_EQ"; n: number }
  | { tag: "SUM_LT"; n: number }
  | { tag: "SUM_GT"; n: number };

export interface Region {
  cells: Cell[];
  restraint?: Restraint;
}

export interface Board {
  numRows: number;
  numColumns: number;
  regions: Region[];
  unusableCells: Cell[];
}

export interface GameConfiguration {
  board: Board;
  dominos: Domino[];
}

export interface FilledCell extends Cell {
  value: number | "unset";
}

export function solve(game: GameConfiguration): FilledCell[][] {
  const result: FilledCell[][] = [];
  for (let i = 0; i < game.board.numRows; i++) {
    const currentRow: FilledCell[] = [];
    for (let j = 0; j < game.board.numColumns; j++) {
      currentRow.push({ x: i, y: j, value: "unset" });
    }
    result.push(currentRow);
  }

  const cellUsable: boolean[][] = [];
  for (let i = 0; i < game.board.numRows; i++) {
    cellUsable.push(new Array(game.board.numColumns).fill(true));
  }
  for (const cell of game.board.unusableCells) {
    cellUsable[cell.x][cell.y] = false;
  }
  const usedDominos: number[] = [];

  function getNeighbors(cell: Cell): Cell[] {
    const ds = [
      [-1, 0],
      [1, 0],
      [0, -1],
      [0, 1],
    ];
    const neighbors: Cell[] = [];
    for (const d of ds) {
      const x = cell.x + d[0],
        y = cell.y + d[1];
      if (
        x >= 0 &&
        x < game.board.numRows &&
        y >= 0 &&
        y < game.board.numColumns &&
        result[x][y].value === "unset" &&
        cellUsable[x][y]
      ) {
        neighbors.push({ x, y });
      }
    }
    return neighbors;
  }

  function dfs() {
    const numFilledCells = result.reduce(
      (accumulator, currentValue) =>
        accumulator +
        currentValue
          .map((cell): number => (cell.value != "unset" ? 1 : 0))
          .reduce((a, b) => a + b, 0),
      0
    );
    if (numFilledCells / 2 === game.dominos.length) {
      return validateSolution(game, result);
    }
    for (let i = 0; i < game.board.numRows; i++) {
      for (let j = 0; j < game.board.numColumns; j++) {
        if (!cellUsable[i][j] || result[i][j].value !== "unset") {
          continue;
        }
        const neighbors = getNeighbors({ x: i, y: j });
        for (const neighbor of neighbors) {
          for (let di = 0; di < game.dominos.length; di++) {
            if (usedDominos.includes(di)) {
              continue;
            }
            usedDominos.push(di);

            result[i][j].value = game.dominos[di].x;
            result[neighbor.x][neighbor.y].value = game.dominos[di].y;
            if (dfs()) {
              return true;
            }

            result[i][j].value = game.dominos[di].y;
            result[neighbor.x][neighbor.y].value = game.dominos[di].x;
            if (dfs()) {
              return true;
            }

            result[i][j].value = "unset";
            result[neighbor.x][neighbor.y].value = "unset";
            usedDominos.pop();
          }
        }
        return false;
      }
    }
    // unreachable
    return false;
  }

  dfs();
  return result;
}

export function validateSolution(
  game: GameConfiguration,
  solution: FilledCell[][]
): boolean {
  for (const cell of game.board.unusableCells) {
    if (solution[cell.x][cell.y].value !== "unset") {
      console.error("Filled unusable cell");
      return false;
    }
  }
  for (const region of game.board.regions) {
    const values: Set<number> = new Set();
    let sum = 0;
    for (const cell of region.cells) {
      const value = solution[cell.x][cell.y].value;
      if (value === "unset") {
        console.error("Cell unfilled");
        return false;
      }
      values.add(value);
      sum += value;
    }
    const restraint = region.restraint;
    if (restraint == null) {
      continue;
    }
    switch (restraint.tag) {
      case "EQ":
        if (values.size != 1) {
          return false;
        }
        break;
      case "NE":
        if (values.size != region.cells.length) {
          return false;
        }
        break;
      case "SUM_EQ":
        if (sum != restraint.n) {
          return false;
        }
        break;
      case "SUM_GT":
        if (sum <= restraint.n) {
          return false;
        }
        break;
      case "SUM_LT":
        if (sum >= restraint.n) {
          return false;
        }
        break;
      default:
        console.error("unreachable");
        break;
    }
  }
  return true;
}

export function getGameConfiguration(): Pick<GameConfiguration, "dominos"> {
  return { dominos: getDominos() };
}

function getDominos(): Domino[] {
  const firstDomino = document.getElementById("domino-1-first");
  assertNonNull(firstDomino);
  const dominoesContainer =
    firstDomino.parentElement?.parentElement?.parentElement;
  assertNonNull(dominoesContainer);
  const ret: Domino[] = [];
  for (let i = 0; i < dominoesContainer.childElementCount; i += 1) {
    const firstButton = document.getElementById(`domino-${i + 1}-first`);
    const secondButton = document.getElementById(`domino-${i + 1}-second`);
    assertNonNull(firstButton);
    assertNonNull(secondButton);
    ret.push({
      x: firstButton.children[0].childElementCount,
      y: secondButton.children[0].childElementCount,
    });
  }
  return ret;
}
