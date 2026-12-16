const fs = require("node:fs");
const path = require("node:path");
const { setImmediate } = require("node:timers/promises");
const { JSDOM } = require("jsdom");

module.exports = async function (outputDirectory) {
  const dom = new JSDOM('<script src="https://example.test/assets/main.js"></script>', {
    runScripts: "outside-only",
  });
  const { window } = dom;

  function loadChunk(filename) {
    window.eval(fs.readFileSync(path.join(outputDirectory, filename), "utf8"));
  }

  function hints(rel) {
    const links = window.document.querySelectorAll(`link[rel="${rel}"]`);
    return Array.from(links, link => `${link.as} ${new URL(link.href).pathname}`).sort();
  }

  try {
    loadChunk("main.js");
    await setImmediate();
    expect(hints("preload")).toEqual([
      "script /assets/b2.js",
      "script /assets/c1.js",
      "script /assets/c2.js",
      "style /assets/b2.css",
      "style /assets/c1.css",
      "style /assets/c2.css",
    ]);
    expect(hints("prefetch")).toEqual([]);

    loadChunk("b.js");
    await setImmediate();
    expect(hints("prefetch")).toEqual([
      "script /assets/b1.js",
      "script /assets/b3.js",
      "style /assets/b1.css",
    ]);
  } finally {
    window.close();
  }
};
