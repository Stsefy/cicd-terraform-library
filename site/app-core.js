/* Логика каталога без привязки к DOM — её удобно проверять автотестами. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.LibraryCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const SEED_BOOKS = [
    { id: "seed-1", title: "Мастер и Маргарита", author: "Михаил Булгаков", year: 1967, genre: "Роман", addedByUser: false },
    { id: "seed-2", title: "Преступление и наказание", author: "Фёдор Достоевский", year: 1866, genre: "Классика", addedByUser: false },
    { id: "seed-3", title: "451 градус по Фаренгейту", author: "Рэй Брэдбери", year: 1953, genre: "Фантастика", addedByUser: false },
    { id: "seed-4", title: "Пикник на обочине", author: "Аркадий и Борис Стругацкие", year: 1972, genre: "Фантастика", addedByUser: false },
    { id: "seed-5", title: "Маленький принц", author: "Антуан де Сент-Экзюпери", year: 1943, genre: "Сказка", addedByUser: false },
    { id: "seed-6", title: "Гордость и предубеждение", author: "Джейн Остин", year: 1813, genre: "Роман", addedByUser: false }
  ];

  function validateBook(input) {
    const title = String(input.title || "").trim();
    const author = String(input.author || "").trim();
    const genre = String(input.genre || "Без жанра").trim() || "Без жанра";
    const rawYear = input.year === undefined || input.year === null ? "" : String(input.year).trim();
    if (!title || !author) return { ok: false, error: "Укажи название книги и автора." };
    if (title.length > 120 || author.length > 100 || genre.length > 60) {
      return { ok: false, error: "Проверь длину введённых данных." };
    }
    let year = null;
    if (rawYear !== "") {
      year = Number(rawYear);
      if (!Number.isInteger(year) || year < 1 || year > 2100) {
        return { ok: false, error: "Год должен быть целым числом от 1 до 2100." };
      }
    }
    return { ok: true, book: { title, author, year, genre } };
  }

  function addBook(books, input, id) {
    const result = validateBook(input);
    if (!result.ok) return result;
    return {
      ok: true,
      books: [{ id: id || `user-${Date.now()}`, ...result.book, addedByUser: true }, ...books]
    };
  }

  function filterBooks(books, query, genre) {
    const normalized = String(query || "").trim().toLocaleLowerCase("ru");
    return books.filter((book) => {
      const matchesQuery = !normalized || [book.title, book.author, book.genre]
        .some((value) => String(value || "").toLocaleLowerCase("ru").includes(normalized));
      const matchesGenre = !genre || genre === "all" || book.genre === genre;
      return matchesQuery && matchesGenre;
    });
  }

  function getStats(books) {
    return {
      total: books.length,
      genres: new Set(books.map((book) => book.genre).filter(Boolean)).size,
      added: books.filter((book) => book.addedByUser).length
    };
  }

  return { SEED_BOOKS, validateBook, addBook, filterBooks, getStats };
});
