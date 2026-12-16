const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

module.exports = function (outputDirectory) {
  const bundle = fs.readFileSync(path.join(outputDirectory, "main.js"), "utf8");
  const calls = [];
  vm.runInNewContext(bundle, { console: { log: (...args) => calls.push(args) } });
  expect(calls).toEqual([["class-name-a", "class-name-b"]]);
};
