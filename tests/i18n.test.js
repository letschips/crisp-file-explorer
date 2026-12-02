"use strict";

// 界面语言跟随 Obsidian：中文显示中文，其他语言显示英文。
const assert = require("node:assert/strict");
const test = require("node:test");
const path = require("node:path");
const vm = require("node:vm");
const esbuild = require("esbuild");

const bundled = esbuild.buildSync({
  entryPoints: [path.join(__dirname, "..", "src", "license.js")],
  bundle: true, write: false, format: "cjs", platform: "neutral", external: ["obsidian"],
}).outputFiles[0].text;

function load(language) {
  const obsidian = { requestUrl: async () => { throw new Error("offline"); } };
  if (language) obsidian.getLanguage = () => language;
  const context = {
    module: { exports: {} }, atob, btoa, TextEncoder, TextDecoder, console, setTimeout, clearTimeout,
    require: (id) => (id === "obsidian" ? obsidian : require(id)),
  };
  context.exports = context.module.exports;
  context.window = context;
  vm.runInNewContext(bundled, context);
  return context.module.exports;
}

test("Obsidian 为英文时，授权状态与原因显示英文", async () => {
  const lib = load("en");
  assert.equal((await lib.verifyLicenseCode("")).reason, "License key is empty");
  assert.equal(lib.describeLicenseStatus({ valid: false, reason: "x" }), "❌ Not activated (x)");
  assert.equal(
    lib.describeLicenseStatus({ valid: true, payload: { userName: "A", expiresAt: "2027-01-02T00:00:00Z" } }),
    "✅ Activated (Licensed to: A, Expires: 2027-01-02)",
  );
  assert.match(lib.UNLICENSED_STATUS, /Not activated/);
});

test("Obsidian 为简体或繁体中文时，保持中文", async () => {
  for (const language of ["zh", "zh-TW"]) {
    const lib = load(language);
    assert.equal((await lib.verifyLicenseCode("")).reason, "授权码为空");
    assert.equal(lib.describeLicenseStatus({ valid: false, reason: "x" }), "❌ 未激活（x）");
  }
});

test("其他语言（如日语）回落到英文，读不到语言时用中文", async () => {
  assert.equal((await load("ja").verifyLicenseCode("")).reason, "License key is empty");
  assert.equal((await load().verifyLicenseCode("")).reason, "授权码为空");
});
