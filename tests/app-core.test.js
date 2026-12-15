const test = require("node:test");
const assert = require("node:assert/strict");
const { SEED_BOOKS, validateBook, addBook, filterBooks, getStats } = require("../site/app-core.js");

test("каталог содержит стартовые демонстрационные книги", () => {
  assert.ok(SEED_BOOKS.length >= 5);
  assert.ok(SEED_BOOKS.every((book) => book.title && book.author));
});

test("валидная книга проходит проверку и нормализуется", () => {
  const result = validateBook({ title: "  Дюна ", author: " Фрэнк Герберт ", year: "1965", genre: "Фантастика" });
  assert.equal(result.ok, true);
  assert.equal(result.book.title, "Дюна");
  assert.equal(result.book.year, 1965);
});

test("нельзя добавить книгу без названия или автора", () => {
  assert.equal(validateBook({ title: "", author: "Автор" }).ok, false);
  assert.equal(validateBook({ title: "Книга", author: " " }).ok, false);
});

test("год издания должен быть целым числом в заданном диапазоне", () => {
  assert.equal(validateBook({ title: "Книга", author: "Автор", year: "12.5" }).ok, false);
  assert.equal(validateBook({ title: "Книга", author: "Автор", year: "2200" }).ok, false);
  assert.equal(validateBook({ title: "Книга", author: "Автор", year: "2000" }).ok, true);
});

test("новая книга добавляется в начало списка", () => {
  const result = addBook(SEED_BOOKS, { title: "Дюна", author: "Фрэнк Герберт" }, "test-id");
  assert.equal(result.ok, true);
  assert.equal(result.books[0].id, "test-id");
  assert.equal(result.books[0].addedByUser, true);
  assert.equal(result.books.length, SEED_BOOKS.length + 1);
});

test("поиск работает по названию, автору и жанру", () => {
  assert.equal(filterBooks(SEED_BOOKS, "Брэдбери").length, 1);
  assert.equal(filterBooks(SEED_BOOKS, "фантастика").length, 2);
  assert.equal(filterBooks(SEED_BOOKS, "Маленький принц").length, 1);
});

test("фильтр жанра применяется вместе с поиском", () => {
  const result = filterBooks(SEED_BOOKS, "", "Роман");
  assert.equal(result.length, 2);
  assert.ok(result.every((book) => book.genre === "Роман"));
});

test("статистика считает книги, жанры и пользовательские добавления", () => {
  const result = getStats([
    ...SEED_BOOKS,
    { id: "user-1", title: "Тест", author: "Автор", genre: "Роман", addedByUser: true }
  ]);
  assert.equal(result.total, SEED_BOOKS.length + 1);
  assert.equal(result.genres, 4);
  assert.equal(result.added, 1);
});
