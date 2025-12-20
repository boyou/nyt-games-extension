import { GameConfiguration, solve, validateSolution } from "~/pips/pips";

// example from Dec 01, 2025, easy version
const game: GameConfiguration = {
  board: {
    numRows: 4,
    numColumns: 4,
    unusableCells: [
      { x: 1, y: 3 },
      { x: 2, y: 1 },
      { x: 2, y: 3 },
      { x: 3, y: 1 },
      { x: 3, y: 2 },
      { x: 3, y: 3 },
    ],
    regions: [
      {
        cells: [
          { x: 0, y: 0 },
          { x: 0, y: 1 },
          { x: 0, y: 2 },
        ],
        restraint: { tag: "SUM_EQ", n: 15 },
      },
      { cells: [{ x: 0, y: 3 }], restraint: { tag: "SUM_EQ", n: 3 } },
      {
        cells: [
          { x: 1, y: 0 },
          { x: 2, y: 0 },
        ],
        restraint: { tag: "EQ" },
      },
      {
        cells: [
          { x: 1, y: 2 },
          { x: 2, y: 2 },
        ],
        restraint: { tag: "SUM_LT", n: 3 },
      },
      { cells: [{ x: 3, y: 0 }], restraint: { tag: "SUM_EQ", n: 3 } },
      { cells: [{ x: 1, y: 1 }] },
    ],
  },
  dominos: [
    { x: 5, y: 3 },
    { x: 3, y: 2 },
    { x: 5, y: 5 },
    { x: 1, y: 1 },
    { x: 2, y: 0 },
  ],
};

console.log(
  validateSolution(game, [
    [
      { x: 0, y: 0, value: 5 },
      { x: 0, y: 1, value: 5 },
      { x: 0, y: 2, value: 5 },
      { x: 0, y: 3, value: 3 },
    ],
    [
      { x: 1, y: 0, value: 2 },
      { x: 1, y: 1, value: 0 },
      { x: 1, y: 2, value: 1 },
      { x: 1, y: 3, value: "unset" },
    ],
    [
      { x: 2, y: 0, value: 2 },
      { x: 2, y: 1, value: "unset" },
      { x: 2, y: 2, value: 1 },
      { x: 2, y: 3, value: "unset" },
    ],
    [
      { x: 3, y: 0, value: 3 },
      { x: 3, y: 1, value: "unset" },
      { x: 3, y: 2, value: "unset" },
      { x: 3, y: 3, value: "unset" },
    ],
  ])
);

const { resultingBoard, dominoPlacements } = solve(game);
console.log(resultingBoard);
console.log(dominoPlacements);
