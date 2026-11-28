const { spawn } = require("node:child_process");
const path = require("node:path");

const expoCli = path.resolve(__dirname, "../node_modules/expo/bin/cli");
const expoProcess = spawn(
  process.execPath,
  [expoCli, "start", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    cwd: path.resolve(__dirname, ".."),
    env: { ...process.env, EXPO_NO_DEV_MENU: "1" },
  },
);

expoProcess.on("error", (error) => {
  console.error("Failed to start Expo:", error);
  process.exitCode = 1;
});

expoProcess.on("exit", (code) => {
  process.exitCode = code ?? 1;
});
