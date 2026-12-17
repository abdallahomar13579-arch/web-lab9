export default function BookList({
  books,
  loading,
  error,
  busyId,
  onStartEdit,
  onToggleRead,
  onRateBook,
  onDeleteBook,
}) {
  if (loading) {
    return <p>Loading books...</p>;
  }

  if (error) {
    return <p role="alert">Error: {error}</p>;
  }

  if (books.length === 0) {
    return <p>No books match the current criteria.</p>;
  }

  return (
    <section aria-label="Books">
      <h2>Books ({books.length})</h2>
      <ul>
        {books.map((book) => {
          const isBusy = busyId === book.id;
          return (
            <li key={book.id}>
              <div>
                <strong>{book.title}</strong> by {book.author} ({book.year}) —{" "}
                <span>{book.genre}</span> —{" "}
                <span>{book.read ? "Read" : "Unread"}</span> —{" "}
                <span>
                  Rating: {book.rating === null ? "Unrated" : `${book.rating}/5`}
                </span>
              </div>
              <div>
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onToggleRead(book)}
                >
                  {book.read ? "Mark Unread" : "Mark Read"}
                </button>

                <label>
                  {" "}
                  Rate:{" "}
                  <select
                    disabled={isBusy || !book.read}
                    value={book.rating ?? ""}
                    onChange={(e) => {
                      const val =
                        e.target.value === "" ? null : Number(e.target.value);
                      onRateBook(book.id, val);
                    }}
                  >
                    <option value="">—</option>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                    <option value="5">5</option>
                  </select>
                </label>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onStartEdit(book)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onDeleteBook(book.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}