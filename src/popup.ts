import { assertNonNull } from "~/maybe";
import { GameConfiguration } from "./pips/pips";

const solveButton = document.getElementById("solve");

assertNonNull(solveButton);

solveButton.addEventListener("click", () => {
  void chrome.tabs.query({ active: true, currentWindow: true }).then((tabs) => {
    if (tabs[0]?.id == null) {
      return;
    }
    chrome.tabs.sendMessage(tabs[0].id, {
      command: "solve",
    });
  });
});

chrome.runtime.onMessage.addListener((message) => {
  // TODO: add validation
  const gameConfiguration: GameConfiguration = JSON.parse(
    message.gameConfiguration
  );
  // TODO: actually solve the puzzle
  const gameDiv = document.createElement("div");
  for (const domino of gameConfiguration.dominos) {
    const dominoDiv = document.createElement("div");
    const text = document.createTextNode(`Domino: ${domino.x} ${domino.y}`);
    dominoDiv.appendChild(text);
    gameDiv.appendChild(dominoDiv);
  }
  const container = document.getElementById("solution-container");
  assertNonNull(container);
  container.appendChild(gameDiv);
});
