(() => {
  "use strict";
  const { SEED_BOOKS, addBook, filterBooks, getStats } = window.LibraryCore;
  const STORAGE_KEY = "book-shelf-catalog-v1";
  const grid = document.getElementById("book-grid");
  const search = document.getElementById("search-input");
  const genreFilter = document.getElementById("genre-filter");
  const form = document.getElementById("book-form");
  const message = document.getElementById("form-message");
  const emptyState = document.getElementById("empty-state");

  function loadBooks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (error) {
      console.warn("Не удалось прочитать сохранённый каталог:", error);
    }
    return SEED_BOOKS.map((book) => ({ ...book }));
  }

  let books = loadBooks();

  function saveBooks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      message.textContent = "Не удалось сохранить данные в браузере.";
      console.error(error);
    }
  }

  function createBookCard(book, index) {
    const article = document.createElement("article");
    article.className = "book-card";
    article.style.setProperty("--card-index", String(index % 8));

    const cover = document.createElement("div");
    cover.className = "book-cover";
    cover.dataset.tone = String(index % 5);
    const spine = document.createElement("span");
    spine.className = "cover-spine";
    const title = document.createElement("span");
    title.className = "cover-title";
    title.textContent = book.title;
    const authorOnCover = document.createElement("span");
    authorOnCover.className = "cover-author";
    authorOnCover.textContent = book.author;
    cover.append(spine, title, authorOnCover);

    const details = document.createElement("div");
    details.className = "book-details";
    const genre = document.createElement("span");
    genre.className = "genre-tag";
    genre.textContent = book.genre || "Без жанра";
    const bookTitle = document.createElement("h3");
    bookTitle.textContent = book.title;
    const author = document.createElement("p");
    author.className = "book-author";
    author.textContent = book.author;
    const year = document.createElement("span");
    year.className = "book-year";
    year.textContent = book.year ? String(book.year) : "Год не указан";
    details.append(genre, bookTitle, author, year);
    article.append(cover, details);
    return article;
  }

  function renderGenres() {
    const selected = genreFilter.value;
    const genres = [...new Set(books.map((book) => book.genre).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, "ru"));
    genreFilter.replaceChildren(new Option("Все жанры", "all"));
    genres.forEach((genre) => genreFilter.add(new Option(genre, genre)));
    genreFilter.value = genres.includes(selected) ? selected : "all";
  }

  function render() {
    const visibleBooks = filterBooks(books, search.value, genreFilter.value);
    grid.replaceChildren(...visibleBooks.map(createBookCard));
    emptyState.hidden = visibleBooks.length !== 0;
    document.getElementById("result-count").textContent = `${visibleBooks.length} ${wordForBooks(visibleBooks.length)}`;
    const stats = getStats(books);
    document.getElementById("stat-total").textContent = stats.total;
    document.getElementById("stat-genres").textContent = stats.genres;
    document.getElementById("stat-added").textContent = stats.added;
  }

  function wordForBooks(number) {
    const mod10 = number % 10;
    const mod100 = number % 100;
    if (mod10 === 1 && mod100 !== 11) return "книга";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "книги";
    return "книг";
  }

  search.addEventListener("input", render);
  genreFilter.addEventListener("change", render);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    const result = addBook(books, data);
    if (!result.ok) {
      message.textContent = result.error;
      message.className = "form-message error";
      return;
    }
    books = result.books;
    saveBooks();
    renderGenres();
    genreFilter.value = "all";
    search.value = "";
    render();
    form.reset();
    message.textContent = "Книга добавлена в твою коллекцию!";
    message.className = "form-message success";
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  renderGenres();
  render();
})();
