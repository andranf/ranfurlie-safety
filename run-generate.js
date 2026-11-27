const { generateSWP } = require("./generate-mch.js");
const path = require("path");

const outputDir = path.join(__dirname, "library");

async function main() {
  console.log("Loading SWP data...");

  const data01 = require("./mch-data-01-mowers.js");
  const data02 = require("./mch-data-02-vehicles.js");
  const data03 = require("./mch-data-03-sprayers-cultivation.js");
  const data04 = require("./mch-data-04-hand-tools-workshop.js");

  const allData = [...data01, ...data02, ...data03, ...data04];

  console.log(`Generating ${allData.length} machinery SWP .docx files...`);
  console.log(`Output directory: ${outputDir}`);
  console.log("");

  let count = 0;
  for (const swp of allData) {
    await generateSWP(swp, outputDir);
    count++;
  }

  console.log("");
  console.log(`Done. Generated ${count} files.`);
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});
