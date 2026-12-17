import { useEffect, useState } from "react";

const GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

const EMPTY_FORM = {
  title: "",
  author: "",
  year: new Date().getFullYear(),
  genre: "fiction",
  read: false,
  rating: "",
};

export default function BookForm({
  editingBook,
  onCancelEdit,
  onSubmitBook,
  isSubmitting,
}) {
  const [formState, setFormState] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingBook) {
      setFormState({
        title: editingBook.title,
        author: editingBook.author,
        year: editingBook.year,
        genre: editingBook.genre,
        read: Boolean(editingBook.read),
        rating: editingBook.rating ?? "",
      });
    } else {
      setFormState(EMPTY_FORM);
    }
  }, [editingBook]);

  function handleReadToggle(checked) {
    setFormState((prev) => ({
      ...prev,
      read: checked,
      rating: checked ? prev.rating : "",
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const parsedYear = Number(formState.year);
    const parsedRating =
      !formState.read || formState.rating === ""
        ? null
        : Number(formState.rating);

    onSubmitBook(
      {
        title: formState.title,
        author: formState.author,
        year: parsedYear,
        genre: formState.genre,
        read: formState.read,
        rating: parsedRating,
      },
      editingBook ? editingBook.id : null
    );
  }

  return (
    <section aria-label={editingBook ? "Edit Book" : "Add Book"}>
      <h2>{editingBook ? `Edit Book #${editingBook.id}` : "Add a Book"}</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>
            Title:{" "}
            <input
              type="text"
              value={formState.title}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, title: e.target.value }))
              }
              required
            />
          </label>
        </div>

        <div>
          <label>
            Author:{" "}
            <input
              type="text"
              value={formState.author}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, author: e.target.value }))
              }
              required
            />
          </label>
        </div>

        <div>
          <label>
            Year:{" "}
            <input
              type="number"
              value={formState.year}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, year: e.target.value }))
              }
              required
            />
          </label>
        </div>

        <div>
          <label>
            Genre:{" "}
            <select
              value={formState.genre}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, genre: e.target.value }))
              }
            >
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <label>
            <input
              type="checkbox"
              checked={formState.read}
              onChange={(e) => handleReadToggle(e.target.checked)}
            />{" "}
            Read
          </label>
        </div>

        <div>
          <label>
            Rating (1-5):{" "}
            <select
              disabled={!formState.read}
              value={formState.rating}
              onChange={(e) =>
                setFormState((prev) => ({ ...prev, rating: e.target.value }))
              }
            >
              <option value="">None</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
            </select>
          </label>
        </div>

        <div>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting
              ? "Saving..."
              : editingBook
                ? "Save Changes (PUT)"
                : "Add Book"}
          </button>
          {editingBook && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onCancelEdit}
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </section>
  );
}