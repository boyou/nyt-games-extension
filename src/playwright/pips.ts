import { chromium, Locator, Page } from "@playwright/test";
import { readFile, writeFile } from "fs/promises";
import { execSync } from "node:child_process";
import { analyzeBoard } from "~/ai/pipBoardAnalyze";
import { Board, Domino, Region, Restraint, solve } from "~/pips/pips";
import { assertNonNull } from "~/maybe";

async function getDominos(page: Page): Promise<Domino[]> {
  const firstDomino = page.locator("#domino-1-first");
  // TODO: don't hard code CSS class
  const dominoesContainer = firstDomino
    .locator("xpath=..")
    .locator("xpath=..")
    .locator("xpath=..")
    .locator("div.Tray-module_trayDominoWrapper__HxjLu");
  const dominoCount = await dominoesContainer.count();
  const ret: Domino[] = [];
  for (let i = 0; i < dominoCount; i += 1) {
    const firstButton = page
      .locator(`#domino-${i + 1}-first`)
      .locator("div")
      .locator("span");
    const secondButton = page
      .locator(`#domino-${i + 1}-second`)
      .locator("div")
      .locator("span");
    const x = await firstButton.count();
    const y = await secondButton.count();
    ret.push({
      x,
      y,
    });
  }
  return ret;
}

async function getCenter(locator: Locator): Promise<{ x: number; y: number }> {
  const boundingBox = await locator.boundingBox();
  assertNonNull(boundingBox);
  return {
    x: boundingBox.x + boundingBox.width / 2,
    y: boundingBox.y + boundingBox.height / 2,
  };
}

async function main() {
  const screenshotPath = "tmp/pips-screenshot.png";
  const parsedBoardPath = "tmp/pips-results.json";

  const browser = await chromium.connectOverCDP(process.argv[2]);
  const context = browser.contexts()[0];
  const page = context.pages()[0];
  await page.screenshot({ path: screenshotPath });

  const boardImage = await readFile(screenshotPath, "base64");
  const aiParsingResult = await analyzeBoard(boardImage);
  await writeFile(parsedBoardPath, aiParsingResult);

  console.log("Make changes to the parse results as needed. Quit editor to continue.");
  execSync(`${process.argv[3]} ${parsedBoardPath}`);

  const content = await readFile(parsedBoardPath, "utf-8");
  const s = JSON.parse(content);
  const board: Board = {
    numRows: s.numRows,
    numColumns: s.numColumns,
    regions: s.regions
      .map((region: any): Region | null => {
        let restraint: Restraint;
        const r: string | null = region.restraint;
        if (r == null) {
          return null;
        }
        if (r.startsWith("=")) {
          restraint = { tag: "EQ" };
        } else if (r.startsWith("/")) {
          restraint = { tag: "NE" };
        } else if (r.startsWith("<")) {
          restraint = { tag: "SUM_LT", n: parseInt(r.substring(1)) };
        } else if (r.startsWith(">")) {
          restraint = { tag: "SUM_GT", n: parseInt(r.substring(1)) };
        } else {
          restraint = { tag: "SUM_EQ", n: parseInt(r) };
        }
        return {
          cells: region.cells,
          restraint,
        };
      })
      .filter((r: Region | null) => r != null),
    unusableCells: s.emptyWhiteCells,
  };
  const dominos = await getDominos(page);

  const { dominoPlacements } = solve({ board, dominos });
  for (let i = 0; i < dominoPlacements.length - 1; i++) {
    const domino = page.locator(`#domino-${i + 1}-first`);
    const clickTimes =
      dominoPlacements[i].rotation === "0"
        ? 0
        : dominoPlacements[i].rotation === "pi / 2"
        ? 1
        : dominoPlacements[i].rotation === "pi"
        ? 2
        : 3;
    for (let j = 0; j < clickTimes; j++) {
      await domino.click();
    }
    const { x: sourceX, y: sourceY } = await getCenter(
      page.locator(`#domino-${i + 1}-first`)
    );
    // TODO: don't hard code CSS class
    const droppableCells = await page
      .locator(".Board-module_droppableCell__ndah2")
      .all();
    const droppableCell =
      droppableCells[
        dominoPlacements[i].row * board.numColumns + dominoPlacements[i].column
      ];
    const { x: targetX, y: targetY } = await getCenter(droppableCell);
    await page.mouse.move(sourceX, sourceY, { steps: 5 });
    await page.mouse.down();
    await page.mouse.move(targetX, targetY, { steps: 5 });
    await page.mouse.up();
  }
}

main();
