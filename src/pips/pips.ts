import { assertNonNull } from "~/maybe";

export interface Domino {
  x: number;
  y: number;
}

export interface GameConfiguration {
  dominos: Domino[];
}

export function getGameConfiguration(): GameConfiguration {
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
