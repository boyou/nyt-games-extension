import * as fs from "node:fs";
import { analyzeBoard } from "~/ai/pipBoardAnalyze";

async function main() {
  const base64ImageFile = fs.readFileSync("tmp/20251201-pips-easy.png", {
    encoding: "base64",
  });
  console.log(base64ImageFile);
  const text = await analyzeBoard(base64ImageFile);
  console.log(text);
}

main();
