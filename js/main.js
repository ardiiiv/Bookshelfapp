const books = [];
const RENDER_EVENT = "render-book";
const storageKey = "STORAGE_KEY_BOOK";
const SAVED_EVENT = "saved-book";
let editingBook = null;
let filteredBooks = null;

document.addEventListener("DOMContentLoaded", function () {
  const submitAddBook = document.getElementById("formBook");
  submitAddBook.addEventListener("submit", function (e) {
    e.preventDefault();
    addBook();
  });

  if (isStorageExist()) {
    loadDataFromStorage();
  }

  const submitSearchBook = document.getElementById("searchBook");
  submitSearchBook.addEventListener("submit", function (e) {
    e.preventDefault();
    searchBook();
  });
});

function addBook() {
  const title = document.getElementById("inputTitle").value;
  const author = document.getElementById("inputAuthor").value;
  const year = document.getElementById("inputYear").value;
  const isCompleted = document.getElementById("inputCompleted").checked;

  if (editingBook !== null) {
    const bookTarget = findBook(editingBook);

    if (bookTarget) {
      bookTarget.title = title;
      bookTarget.author = author;
      bookTarget.year = year;
      bookTarget.isCompleted = isCompleted;

      editingBook = null;

      document.getElementById("buttonAddBook").textContent =
        "Masukan ke dalam rak";
    }
  } else {
    const generatedID = generateId();
    const bookObject = generateBookObject(
      generatedID,
      title,
      author,
      year,
      isCompleted
    );

    books.push(bookObject);
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
  savedData();
  document.getElementById("formBook").reset();
}

function generateId() {
  return +new Date();
}

function generateBookObject(id, title, author, year, isCompleted) {
  return {
    id,
    title,
    author,
    year,
    isCompleted,
  };
}

document.addEventListener(RENDER_EVENT, function () {
  const uncompletedBookList = document.getElementById("uncompletedBookList");
  uncompletedBookList.innerHTML = "";

  const completedBookList = document.getElementById("completedBookList");
  completedBookList.innerHTML = "";

  const displayBooks = filteredBooks || books;

  for (const bookItem of displayBooks) {
    const bookElement = makeBook(bookItem);
    if (!bookItem.isCompleted) {
      uncompletedBookList.append(bookElement);
    } else {
      completedBookList.append(bookElement);
    }
  }
});

document.addEventListener(SAVED_EVENT, function () {
  console.log(books);
});

function makeBook(bookObject) {
  const textTitle = document.createElement("h3");
  textTitle.innerText = `Judul : ${bookObject.title}`;

  const textAuthor = document.createElement("p");
  textAuthor.innerText = `Penulis : ${bookObject.author}`;

  const textYear = document.createElement("p");
  textYear.innerText = `Tahun : ${bookObject.year}`;

  const containerText = document.createElement("div");
  containerText.classList.add("container-text");
  containerText.append(textTitle, textAuthor, textYear);

  const conatiner = document.createElement("div");
  conatiner.classList.add("container");
  conatiner.append(containerText);

  if (bookObject.isCompleted) {
    const buttonUncompleted = document.createElement("button");
    buttonUncompleted.classList.add("blue");
    buttonUncompleted.innerText = "Belum selesai dibaca";

    buttonUncompleted.addEventListener("click", function () {
      readingBookIsUncompleted(bookObject.id);
    });

    const buttonDelete = document.createElement("button");
    buttonDelete.classList.add("red");
    buttonDelete.innerText = "Hapus buku";

    buttonDelete.addEventListener("click", function () {
      deleteBook(bookObject.id);
    });

    const buttonEditBook = document.createElement("button");
    buttonEditBook.innerText = "Edit buku";
    buttonEditBook.addEventListener("click", function () {
      editBook(bookObject.id);
    });

    const buttonGroup = document.createElement("div");
    buttonGroup.classList.add("button-group");
    buttonGroup.append(buttonUncompleted, buttonDelete, buttonEditBook);

    conatiner.append(buttonGroup);
  } else {
    const buttonCompleted = document.createElement("button");
    buttonCompleted.classList.add("blue");
    buttonCompleted.innerText = "Selesai dibaca";

    buttonCompleted.addEventListener("click", function () {
      readingBookIsCompleted(bookObject.id);
    });

    const buttonDelete = document.createElement("button");
    buttonDelete.classList.add("red");
    buttonDelete.innerText = "Hapus buku";

    buttonDelete.addEventListener("click", function () {
      deleteBook(bookObject.id);
    });

    const buttonEditBook = document.createElement("button");
    buttonEditBook.innerText = "Edit buku";

    buttonEditBook.addEventListener("click", function () {
      editBook(bookObject.id);
    });

    const buttonGroup = document.createElement("div");
    buttonGroup.classList.add("button-group");
    buttonGroup.append(buttonCompleted, buttonDelete, buttonEditBook);

    conatiner.append(buttonGroup);
  }
  return conatiner;
}

function readingBookIsCompleted(bookId) {
  const bookTarget = findBook(bookId);

  if (bookTarget == null) return;

  bookTarget.isCompleted = true;
  document.dispatchEvent(new Event(RENDER_EVENT));
  savedData();
}

function findBook(bookId) {
  for (const bookItem of books) {
    if (bookItem.id === bookId) {
      return bookItem;
    }
  }
  return null;
}

function readingBookIsUncompleted(bookId) {
  const bookTarget = findBook(bookId);

  if (bookTarget == null) return;

  bookTarget.isCompleted = false;
  document.dispatchEvent(new Event(RENDER_EVENT));
  savedData();
}

function deleteBook(bookId) {
  const bookTarget = findBookIndex(bookId);

  if (bookTarget == -1) return;

  books.splice(bookTarget, 1);
  document.dispatchEvent(new Event(RENDER_EVENT));
  savedData();
}

function findBookIndex(bookId) {
  for (const index in books) {
    if (books[index].id === bookId) {
      return index;
    }
  }
  return -1;
}

function savedData() {
  if (isStorageExist()) {
    const dataBook = JSON.stringify(books);
    localStorage.setItem(storageKey, dataBook);
    document.dispatchEvent(new Event(SAVED_EVENT));
  }
}

function isStorageExist() {
  if (typeof Storage !== "undefined") {
    return true;
  } else {
    alert("Browser anda tidak mendukung local");
    return false;
  }
}

function loadDataFromStorage() {
  const serializedData = localStorage.getItem(storageKey);
  const data = JSON.parse(serializedData);

  if (data !== null) {
    for (const book of data) {
      books.push(book);
    }
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}

function editBook(bookId) {
  const bookTarget = findBook(bookId);
  if (!bookTarget) return;

  document.getElementById("inputTitle").value = bookTarget.title;
  document.getElementById("inputAuthor").value = bookTarget.author;
  document.getElementById("inputYear").value = bookTarget.year;
  document.getElementById("inputCompleted").checked = bookTarget.isCompleted;

  editingBook = bookId;

  document.getElementById("buttonAddBook").textContent = "Simpan perubahan";
}

function searchBook() {
  const searchTitle = document
    .getElementById("inputTitleSearchBook")
    .value.toLowerCase();

  if (searchTitle.trim() === "") {
    filteredBooks = null;
  } else {
    filteredBooks = books.filter((book) =>
      book.title.toLowerCase().includes(searchTitle)
    );
  }

  document.dispatchEvent(new Event(RENDER_EVENT));
}
