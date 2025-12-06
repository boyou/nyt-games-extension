import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import * as fs from "node:fs";

const prompt = `
Uploaded is the screenshot of a game. You just need me to analyze the board of colored cells in the middle.

The board is divided into equal sized square cells, including empty white cells.

The cells of the same color and adjacent to one another (sharing an edge) belong to a region.

A region can have a restraint, which is indicated by a rhombus at the bottom right corner of a cell in this region. There can be these types of restraints:

- Equal sign
- Not equal sign
- A number
- Smaller sign and a number
- Greater sign and a number

There are also some regions, consisting of beige cells, that are free of restraints.

Can you tell me:
- How many regions are here
- For each region, what are the cells
- And what is the restraint if there's one

Also, tell me for each row, how many empty white cells are there relative to the left-most cell of all rows.

Format the results in JSON (and omit other responses). The fields in the JSON:
- The number of row and number of columns (numRows and numColumns)
- A list of regions. For each region:
  - the cells as row/column pairs (x for row and y for column)
  - the restraints (in concise string: "=", "/=" for not equal, "<number>", "< <number>", "> <number>")
  - the color of the region
- A list of empty white cells as row/column pairs (again x for row and y for column)

`.trim();

async function main(): Promise<void> {
  const ai = new GoogleGenAI({
    apiKey: process.env.GOOGLE_AI_API_KEY,
  });
  const base64ImageFile = fs.readFileSync("tmp/20251201-pips-easy.png", {
    encoding: "base64",
  });

  const contents = [
    {
      inlineData: {
        mimeType: "image/png",
        data: base64ImageFile,
      },
    },
    { text: prompt },
  ];

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-image-preview",
    contents: contents,
  });
  console.log(response.text);
}

main();
