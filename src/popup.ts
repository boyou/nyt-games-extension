import { assertNonNull } from "~/maybe";
import {
  Board,
  GameConfiguration,
  Region,
  Restraint,
  solve,
} from "~/pips/pips";
import { analyzeBoard } from "~/ai/pipBoardAnalyze";

const analyzeButton = document.getElementById("analyze");

assertNonNull(analyzeButton);

analyzeButton.addEventListener("click", async () => {
  void chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
    if (tabs[0]?.id == null) {
      return;
    }
    chrome.tabs.sendMessage(tabs[0].id, {
      command: "analyze",
    });
  });
});

// TODO: remove previous elements instead of keeping appending
// TODO: button enabled/disabled states
// TODO: instruction for edit text area
// TODO: persist state when closing popup
chrome.runtime.onMessage.addListener(async (message) => {
  const container = document.getElementById("solution-container");
  assertNonNull(container);

  // TODO: add validation
  const dominos: Pick<GameConfiguration, "dominos">["dominos"] = JSON.parse(
    message.gameConfiguration
  ).dominos;
  const dominosDiv = document.createElement("div");
  for (const domino of dominos) {
    const dominoDiv = document.createElement("div");
    const text = document.createTextNode(`Domino: ${domino.x} ${domino.y}`);
    dominoDiv.appendChild(text);
    dominosDiv.appendChild(dominoDiv);
  }
  container.appendChild(dominosDiv);

  const screenCaptureUrl = await chrome.tabs.captureVisibleTab();
  const img = document.createElement("img");
  img.src = screenCaptureUrl;
  img.style.cssText = "width:500px";
  container.append(img);

  const textArea = document.createElement("textarea");
  textArea.rows = 35;
  textArea.cols = 80;
  container.append(textArea);

  const aiParsingResult = await analyzeBoard(
    screenCaptureUrl.substring("data:image/png;base64,".length)
  );
  textArea.value = aiParsingResult.substring(7).slice(0, -3).trim();

  const solveButton = document.getElementById("solve");
  assertNonNull(solveButton);
  solveButton.onclick = () => {
    // TODO: proper annotation
    const s = JSON.parse(textArea.value);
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
    const solution = solve({ dominos, board });
    console.log(JSON.stringify(solution));
  };
});
