import { copyFile } from "node:fs/promises";

const shell = new URL("../dist/client/_shell.html", import.meta.url);
const outputDirectory = new URL("../dist/client/", import.meta.url);

await Promise.all([
  copyFile(shell, new URL("index.html", outputDirectory)),
  copyFile(shell, new URL("404.html", outputDirectory)),
]);
