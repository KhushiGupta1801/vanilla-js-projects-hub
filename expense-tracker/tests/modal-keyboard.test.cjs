const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const jsDir = path.join(__dirname, "../JS");
const storage = fs.readFileSync(
  path.join(jsDir, "storage.js"), "utf8"
);
const ui = fs.readFileSync(
  path.join(jsDir, "App-UI.js"), "utf8"
);

test("Enter does not submit from the modal container", () => {
  assert.doesNotMatch(
    storage,
    /getElementById\(["'](?:incomeModal|expenseModal)["']\)\.addEventListener\(["']keydown["']/
  );
});

test("normal Add buttons still submit transactions", () => {
  assert.match(storage, /getElementById\("JSaddIncome"\)/);
  assert.match(storage, /getElementById\("JSaddExpense"\)/);
  assert.match(storage, /\.addEventListener\("click", addTransaction\)/);
});

test("Escape closes an open modal", () => {
  assert.match(ui, /event\.key === "Escape"/);
  assert.match(ui, /!overlay\.classList\.contains\("hidden"\)/);
  assert.match(ui, /closeModal\(\)/);
});

test("closing the modal restores focus to its trigger", () => {
  assert.match(ui, /lastModalTrigger = document\.activeElement/);
  assert.match(ui, /lastModalTrigger\.focus\(\)/);
  assert.match(ui, /lastModalTrigger = null/);
});
