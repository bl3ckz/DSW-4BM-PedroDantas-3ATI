import test from "node:test";
import assert from "node:assert/strict";
import { book, copy, id, loan, user } from "../src/validators/index.js";
import { HttpError } from "../src/utils/httpError.js";

function rejectsWithStatus(callback, status) {
  assert.throws(callback, (error) => error instanceof HttpError && error.status === status);
}

test("IDs must be positive integers and reject booleans or fractional values", () => {
  assert.equal(id("12"), 12);
  rejectsWithStatus(() => id(true), 400);
  rejectsWithStatus(() => id("1.5"), 400);
  rejectsWithStatus(() => id("0"), 400);
});

test("book creation requires the main fields and permits optional metadata", () => {
  assert.deepEqual(book({ title: " Duna ", author: " Frank Herbert ", category: " Ficção", publicationYear: "1965" }), {
    title: "Duna", author: "Frank Herbert", category: "Ficção", publicationYear: 1965,
  });
  rejectsWithStatus(() => book({ title: "Duna", author: "Frank Herbert", category: "Ficção", role: "ADMIN" }), 400);
  rejectsWithStatus(() => book({ title: "Duna", author: "Frank Herbert" }), 400);
});

test("book updates reject empty and forbidden changes", () => {
  rejectsWithStatus(() => book({}, true), 400);
  rejectsWithStatus(() => book({ role: "ADMIN" }, true), 400);
  assert.deepEqual(book({ description: "Atualizado" }, true), { description: "Atualizado" });
});

test("loan duration is constrained to 1 through 60 whole days", () => {
  assert.deepEqual(loan({ bookCopyId: "4", days: "14" }), { bookCopyId: 4, days: 14 });
  for (const days of [0, 61, 1.5, "", true]) rejectsWithStatus(() => loan({ bookCopyId: 4, days }), 400);
});

test("copy and user updates accept only supported fields", () => {
  assert.deepEqual(copy({ inventoryCode: " BIB-001 " }), { inventoryCode: "BIB-001" });
  rejectsWithStatus(() => copy({ inventoryCode: "BIB-001", status: "LOANED" }), 400);
  assert.deepEqual(user({ name: " Ana ", role: "USER" }), { name: "Ana", role: "USER" });
  rejectsWithStatus(() => user({ password: "alterar" }), 400);
});
