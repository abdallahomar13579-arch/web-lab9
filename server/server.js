import express from "express";
import cors from "cors";
import {
  listBooks,
  getBookById,
  createBook,
  replaceBook,
  patchBook,
  deleteBook,
  getStats,
} from "./booksStore.js";
import {
  parsePositiveIntId,
  validateCompleteBookInput,
  validatePatchBookInput,
  validateListQuery,
} from "./validate.js";

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);

app.use(express.json());

// Catch malformed JSON payloads and respond with JSON 400
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }
  return next(err);
});

app.get("/api/books", async (req, res, next) => {
  try {
    const parsedQuery = validateListQuery(req.query);
    if (parsedQuery.error) {
      return res.status(400).json({ error: parsedQuery.error });
    }
    const books = await listBooks(parsedQuery.value);
    return res.status(200).json(books);
  } catch (err) {
    return next(err);
  }
});

app.get("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }
    const book = await getBookById(id);
    if (!book) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }
    return res.status(200).json(book);
  } catch (err) {
    return next(err);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const validation = validateCompleteBookInput(req.body, await listBooks({
      genre: null,
      read: null,
      q: "",
      sort: "id",
      order: "asc",
      limit: 50,
      page: 1,
    }));

    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    if (validation.conflict) {
      return res.status(409).json({ error: validation.conflict });
    }

    const created = await createBook(validation.value);
    return res
      .status(201)
      .location(`/api/books/${created.id}`)
      .json(created);
  } catch (err) {
    return next(err);
  }
});

app.put("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }

    const existing = await getBookById(id);
    if (!existing) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }

    const allBooks = await listBooks({
      genre: null,
      read: null,
      q: "",
      sort: "id",
      order: "asc",
      limit: 50,
      page: 1,
    });

    const validation = validateCompleteBookInput(req.body, allBooks, id);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    if (validation.conflict) {
      return res.status(409).json({ error: validation.conflict });
    }

    const updated = await replaceBook(id, validation.value);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

app.patch("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }

    const existing = await getBookById(id);
    if (!existing) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }

    const allBooks = await listBooks({
      genre: null,
      read: null,
      q: "",
      sort: "id",
      order: "asc",
      limit: 50,
      page: 1,
    });

    const validation = validatePatchBookInput(existing, req.body, allBooks);
    if (validation.error) {
      return res.status(400).json({ error: validation.error });
    }
    if (validation.conflict) {
      return res.status(409).json({ error: validation.conflict });
    }

    const updated = await patchBook(id, validation.value);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveIntId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "id must be a positive integer" });
    }

    const deleted = await deleteBook(id);
    if (!deleted) {
      return res.status(404).json({ error: `Book with id ${id} not found` });
    }

    return res.status(204).end();
  } catch (err) {
    return next(err);
  }
});

app.get("/api/stats", async (req, res, next) => {
  try {
    const stats = await getStats();
    return res.status(200).json(stats);
  } catch (err) {
    return next(err);
  }
});

// Deliberate async failure route to verify error middleware (remove before final commit or document in README)
app.get("/api/crash", async () => {
  await Promise.resolve();
  throw new Error("Simulated async failure");
});

// 404 fallback for unmatched /api routes (Express 5 compatible)
app.use("/api", (req, res) => {
  return res.status(404).json({ error: "Not found" });
});

// Central 4-argument error handler
app.use((err, req, res, next) => {
  console.error("Unhandled server error:", err.message);
  if (res.headersSent) {
    return next(err);
  }
  return res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(
    `Reading List API listening on http://localhost:${PORT} (CLIENT_ORIGIN=${CLIENT_ORIGIN})`
  );
});