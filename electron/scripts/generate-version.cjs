const fs = require("fs");
const path = require("path");

const electronRoot = path.join(__dirname, "..");
const pkg = JSON.parse(
  fs.readFileSync(path.join(electronRoot, "package.json"), "utf8"),
);
let existing = {};
try {
  existing = JSON.parse(
    fs.readFileSync(path.join(electronRoot, "version.json"), "utf8"),
  );
} catch (_) {}

const version = pkg.version;

const update = {
  version,
  message:
    process.env.UPDATE_MESSAGE ||
    existing.message ||
    "Presenton Desktop（简体中文版）\n\n下载：https://github.com/mamamii/presenton/releases",
  downloads: {
    linux: "https://github.com/mamamii/presenton/releases/latest",
    mac: "https://github.com/mamamii/presenton/releases/latest",
    windows: "https://github.com/mamamii/presenton/releases/latest",
  },
};

fs.writeFileSync(
  path.join(electronRoot, "version.json"),
  JSON.stringify(update, null, 2),
);

console.log("version.json generated");
