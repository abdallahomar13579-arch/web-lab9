export const VALID_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

export const VALID_SORT_FIELDS = ["id", "title", "author", "year", "rating"];
export const VALID_ORDERS = ["asc", "desc"];

export function parsePositiveIntId(rawId) {
  if (typeof rawId !== "string" || !/^[1-9]\d*$/.test(rawId)) {
    return null;
  }
  const num = Number(rawId);
  return Number.isSafeInteger(num) && num > 0 ? num : null;
}

export function isPlainObject(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateYear(year) {
  const currentYear = new Date().getFullYear();
  if (!Number.isInteger(year) || year < 1000 || year > currentYear) {
    return `year must be an integer between 1000 and ${currentYear}`;
  }
  return null;
}

function validateTitle(title) {
  if (typeof title !== "string") {
    return "title must be a string";
  }
  const trimmed = title.trim();
  if (trimmed.length < 1 || trimmed.length > 100) {
    return "title must be between 1 and 100 characters after trimming";
  }
  return null;
}

function validateAuthor(author) {
  if (typeof author !== "string") {
    return "author must be a string";
  }
  const trimmed = author.trim();
  if (trimmed.length < 1 || trimmed.length > 100) {
    return "author must be between 1 and 100 characters after trimming";
  }
  return null;
}

function validateGenre(genre) {
  if (typeof genre !== "string" || !VALID_GENRES.includes(genre)) {
    return `genre must be one of: ${VALID_GENRES.join(", ")}`;
  }
  return null;
}

function validateRead(read) {
  if (typeof read !== "boolean") {
    return "read must be a boolean";
  }
  return null;
}

function validateRating(rating, read) {
  if (rating === null) {
    return null;
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return "rating must be an integer from 1 to 5, or null";
  }
  if (!read) {
    return "rating is allowed only when read is true";
  }
  return null;
}

/**
 * Normalizes and validates a complete book payload (for POST and PUT).
 * Ignores `id` and unknown fields.
 */
export function validateCompleteBookInput(body, books, excludeId = null) {
  if (!isPlainObject(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const titleErr = validateTitle(body.title);
  if (titleErr) return { error: titleErr };

  const authorErr = validateAuthor(body.author);
  if (authorErr) return { error: authorErr };

  const yearErr = validateYear(body.year);
  if (yearErr) return { error: yearErr };

  const genreErr = validateGenre(body.genre);
  if (genreErr) return { error: genreErr };

  const read = body.read === undefined ? false : body.read;
  const readErr = validateRead(read);
  if (readErr) return { error: readErr };

  const rating = body.rating === undefined ? null : body.rating;
  const ratingErr = validateRating(rating, read);
  if (ratingErr) return { error: ratingErr };

  const normalizedTitle = body.title.trim();
  const normalizedAuthor = body.author.trim();

  const duplicate = books.some(
    (b) =>
      b.id !== excludeId &&
      b.title.toLowerCase() === normalizedTitle.toLowerCase() &&
      b.author.toLowerCase() === normalizedAuthor.toLowerCase()
  );

  if (duplicate) {
    return {
      conflict: "A book with the same title and author already exists",
    };
  }

  return {
    value: {
      title: normalizedTitle,
      author: normalizedAuthor,
      year: body.year,
      genre: body.genre,
      read,
      rating,
    },
  };
}

/**
 * Validates a partial PATCH payload merged onto an existing book.
 * Ignores `id` and unknown fields.
 */
export function validatePatchBookInput(existingBook, body, books) {
  if (!isPlainObject(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const candidate = {
    title: body.title !== undefined ? body.title : existingBook.title,
    author: body.author !== undefined ? body.author : existingBook.author,
    year: body.year !== undefined ? body.year : existingBook.year,
    genre: body.genre !== undefined ? body.genre : existingBook.genre,
    read: body.read !== undefined ? body.read : existingBook.read,
    rating: body.rating !== undefined ? body.rating : existingBook.rating,
  };

  return validateCompleteBookInput(candidate, books, existingBook.id);
}

function getSingleQueryParam(query, key) {
  if (!(key in query)) {
    return { present: false, value: undefined };
  }
  const raw = query[key];
  if (Array.isArray(raw)) {
    return { error: `Query parameter '${key}' cannot be repeated` };
  }
  if (typeof raw !== "string") {
    return { error: `Query parameter '${key}' must be a string` };
  }
  return { present: true, value: raw };
}

/**
 * Validates query options for GET /api/books.
 */
export function validateListQuery(query) {
  if (!isPlainObject(query)) {
    return { error: "Invalid query parameters" };
  }

  const genreParam = getSingleQueryParam(query, "genre");
  if (genreParam.error) return { error: genreParam.error };
  let genre = null;
  if (genreParam.present) {
    if (!VALID_GENRES.includes(genreParam.value)) {
      return {
        error: `Invalid genre '${genreParam.value}'. Must be one of: ${VALID_GENRES.join(", ")}`,
      };
    }
    genre = genreParam.value;
  }

  const readParam = getSingleQueryParam(query, "read");
  if (readParam.error) return { error: readParam.error };
  let read = null;
  if (readParam.present) {
    if (readParam.value === "true") {
      read = true;
    } else if (readParam.value === "false") {
      read = false;
    } else {
      return { error: "Invalid read parameter; expected 'true' or 'false'" };
    }
  }

  const qParam = getSingleQueryParam(query, "q");
  if (qParam.error) return { error: qParam.error };
  const q = qParam.present ? qParam.value.trim().toLowerCase() : "";

  const sortParam = getSingleQueryParam(query, "sort");
  if (sortParam.error) return { error: sortParam.error };
  const sort = sortParam.present ? sortParam.value : "id";
  if (!VALID_SORT_FIELDS.includes(sort)) {
    return {
      error: `Invalid sort field '${sort}'. Must be one of: ${VALID_SORT_FIELDS.join(", ")}`,
    };
  }

  const orderParam = getSingleQueryParam(query, "order");
  if (orderParam.error) return { error: orderParam.error };
  const order = orderParam.present ? orderParam.value : "asc";
  if (!VALID_ORDERS.includes(order)) {
    return { error: "Invalid order; expected 'asc' or 'desc'" };
  }

  const limitParam = getSingleQueryParam(query, "limit");
  if (limitParam.error) return { error: limitParam.error };
  let limit = 50;
  if (limitParam.present) {
    if (!/^\d+$/.test(limitParam.value)) {
      return { error: "limit must be an integer between 1 and 50" };
    }
    limit = Number(limitParam.value);
    if (limit < 1 || limit > 50) {
      return { error: "limit must be between 1 and 50" };
    }
  }

  const pageParam = getSingleQueryParam(query, "page");
  if (pageParam.error) return { error: pageParam.error };
  let page = 1;
  if (pageParam.present) {
    if (!/^\d+$/.test(pageParam.value)) {
      return { error: "page must be a positive integer" };
    }
    page = Number(pageParam.value);
    if (page < 1) {
      return { error: "page must be at least 1" };
    }
  }

  return {
    value: { genre, read, q, sort, order, limit, page },
  };
}