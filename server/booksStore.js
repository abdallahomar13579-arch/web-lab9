const INITIAL_BOOKS = [
  {
    id: 1,
    title: "Dune",
    author: "Frank Herbert",
    year: 1965,
    genre: "science",
    read: true,
    rating: 5,
  },
  {
    id: 2,
    title: "The Left Hand of Darkness",
    author: "Ursula K. Le Guin",
    year: 1969,
    genre: "fantasy",
    read: true,
    rating: 4,
  },
  {
    id: 3,
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    year: 2011,
    genre: "non-fiction",
    read: false,
    rating: null,
  },
  {
    id: 4,
    title: "Sapiens",
    author: "Yuval Noah Harari",
    year: 2011,
    genre: "history",
    read: true,
    rating: 4,
  },
  {
    id: 5,
    title: "Piranesi",
    author: "Susanna Clarke",
    year: 2020,
    genre: "fantasy",
    read: false,
    rating: null,
  },
  {
    id: 6,
    title: "The Dispossessed",
    author: "Ursula K. Le Guin",
    year: 1974,
    genre: "fiction",
    read: true,
    rating: 5,
  },
];

function cloneBook(book) {
  return { ...book };
}

function cloneBooks(list) {
  return list.map(cloneBook);
}

async function simulateLatency(ms = 25) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

let booksState = cloneBooks(INITIAL_BOOKS);
let nextId = Math.max(...INITIAL_BOOKS.map((b) => b.id), 0) + 1;

export async function listBooks(options) {
  await simulateLatency();
  const { genre, read, q, sort, order, limit, page } = options;

  let filtered = cloneBooks(booksState);

  if (genre) {
    filtered = filtered.filter((b) => b.genre === genre);
  }

  if (read !== null) {
    filtered = filtered.filter((b) => b.read === read);
  }

  if (q) {
    filtered = filtered.filter(
      (b) =>
        b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );
  }

  const direction = order === "desc" ? -1 : 1;

  filtered.sort((a, b) => {
    if (sort === "rating") {
      // Unrated books always sort last regardless of ascending/descending order
      const aUnrated = a.rating === null || a.rating === undefined;
      const bUnrated = b.rating === null || b.rating === undefined;
      if (aUnrated && bUnrated) return (a.id - b.id) * direction;
      if (aUnrated) return 1;
      if (bUnrated) return -1;
      const diff = (a.rating - b.rating) * direction;
      return diff !== 0 ? diff : a.id - b.id;
    }

    if (sort === "title" || sort === "author") {
      const cmp = a[sort].localeCompare(b[sort], undefined, {
        sensitivity: "base",
      }) * direction;
      return cmp !== 0 ? cmp : a.id - b.id;
    }

    // id or year
    const diff = (a[sort] - b[sort]) * direction;
    return diff !== 0 ? diff : a.id - b.id;
  });

  const startIndex = (page - 1) * limit;
  return filtered.slice(startIndex, startIndex + limit);
}

export async function getBookById(id) {
  await simulateLatency();
  const found = booksState.find((b) => b.id === id);
  return found ? cloneBook(found) : null;
}

export async function createBook(bookData) {
  await simulateLatency();
  const assignedId = nextId;
  nextId += 1;

  const created = {
    id: assignedId,
    ...bookData,
  };

  booksState = [...booksState, created];
  return cloneBook(created);
}

export async function replaceBook(id, bookData) {
  await simulateLatency();
  const index = booksState.findIndex((b) => b.id === id);
  if (index === -1) {
    return null;
  }

  const updated = {
    id,
    ...bookData,
  };

  booksState = booksState.map((b, idx) => (idx === index ? updated : b));
  return cloneBook(updated);
}

export async function patchBook(id, bookData) {
  await simulateLatency();
  const index = booksState.findIndex((b) => b.id === id);
  if (index === -1) {
    return null;
  }

  const updated = {
    ...booksState[index],
    ...bookData,
    id,
  };

  booksState = booksState.map((b, idx) => (idx === index ? updated : b));
  return cloneBook(updated);
}

export async function deleteBook(id) {
  await simulateLatency();
  const exists = booksState.some((b) => b.id === id);
  if (!exists) {
    return false;
  }

  booksState = booksState.filter((b) => b.id !== id);
  return true;
}

export async function getStats() {
  await simulateLatency();
  const snapshot = cloneBooks(booksState);
  const total = snapshot.length;
  const readCount = snapshot.filter((b) => b.read).length;
  const unreadCount = total - readCount;

  const ratedBooks = snapshot.filter(
    (b) => typeof b.rating === "number" && b.rating !== null
  );
  const averageRating =
    ratedBooks.length > 0
      ? Number(
          (
            ratedBooks.reduce((sum, b) => sum + b.rating, 0) / ratedBooks.length
          ).toFixed(1)
        )
      : null;

  const byGenre = {};
  for (const book of snapshot) {
    byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
  }

  return {
    total,
    read: readCount,
    unread: unreadCount,
    averageRating,
    byGenre,
  };
}