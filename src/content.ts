import { getGameConfiguration } from "~/pips/pips";

chrome.runtime.onMessage.addListener((message) => {
  if (message.command === "analyze") {
    const gameConfiguration = getGameConfiguration();
    chrome.runtime.sendMessage({
      gameConfiguration: JSON.stringify(gameConfiguration),
    });
  }
});
