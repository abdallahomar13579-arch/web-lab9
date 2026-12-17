import { useCallback, useEffect, useState } from "react";
import {
  fetchBooks,
  fetchStats,
  createBook,
  replaceBook,
  patchBook,
  deleteBook,
} from "./api/books.js";
import StatsPanel from "./components/StatsPanel.jsx";
import ControlsBar from "./components/ControlsBar.jsx";
import BookForm from "./components/BookForm.jsx";
import BookList from "./components/BookList.jsx";

export default function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    q: "",
    genre: "",
    read: "",
    sort: "id",
    order: "asc",
  });

  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [editingBook, setEditingBook] = useState(null);

  const loadStats = useCallback(async (signal) => {
    try {
      const nextStats = await fetchStats(signal);
      setStats(nextStats);
    } catch (err) {
      if (err.name === "AbortError") return;
      console.error("Failed to load stats:", err.message);
    }
  }, []);

  const loadBooks = useCallback(async (currentFilters, signal) => {
    setLoading(true);
    setListError("");
    try {
      const data = await fetchBooks(currentFilters, signal);
      setBooks(data);
    } catch (err) {
      if (err.name === "AbortError") return;
      setListError(err.message);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadBooks(filters, controller.signal);
    return () => controller.abort();
  }, [filters, loadBooks]);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats]);

  async function refreshAfterMutation() {
    const controller = new AbortController();
    await Promise.all([
      loadBooks(filters, controller.signal),
      loadStats(controller.signal),
    ]);
  }

  async function handleFormSubmit(bookPayload, editingId) {
    setActionError("");
    setIsSubmitting(true);
    try {
      if (editingId !== null) {
        await replaceBook(editingId, bookPayload);
        setEditingBook(null);
      } else {
        await createBook(bookPayload);
      }
      await refreshAfterMutation();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleRead(book) {
    setActionError("");
    setBusyId(book.id);
    const nextRead = !book.read;
    const patchPayload = nextRead
      ? { read: true }
      : { read: false, rating: null };
    try {
      await patchBook(book.id, patchPayload);
      await refreshAfterMutation();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRateBook(id, rating) {
    setActionError("");
    setBusyId(id);
    try {
      await patchBook(id, { rating });
      await refreshAfterMutation();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteBook(id) {
    setActionError("");
    setBusyId(id);
    try {
      await deleteBook(id);
      if (editingBook && editingBook.id === id) {
        setEditingBook(null);
      }
      await refreshAfterMutation();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main>
      <h1>Reading List</h1>

      <StatsPanel stats={stats} />

      {actionError && (
        <p role="alert">
          <strong>Action failed:</strong> {actionError}
        </p>
      )}

      <ControlsBar filters={filters} onChangeFilters={setFilters} />

      <BookForm
        editingBook={editingBook}
        onCancelEdit={() => setEditingBook(null)}
        onSubmitBook={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      <BookList
        books={books}
        loading={loading}
        error={listError}
        busyId={busyId}
        onStartEdit={(book) => {
          setActionError("");
          setEditingBook(book);
        }}
        onToggleRead={handleToggleRead}
        onRateBook={handleRateBook}
        onDeleteBook={handleDeleteBook}
      />
    </main>
  );
}