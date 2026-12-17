const GENRES = [
  "",
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

export default function ControlsBar({
  filters,
  onChangeFilters,
}) {
  function handleFieldChange(key, value) {
    onChangeFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }

  return (
    <section aria-label="Search, Filter, and Sort">
      <div>
        <label>
          Search (title or author):{" "}
          <input
            type="search"
            value={filters.q}
            onChange={(e) => handleFieldChange("q", e.target.value)}
            placeholder="e.g. Le Guin or Dune"
          />
        </label>

        <label>
          Genre:{" "}
          <select
            value={filters.genre}
            onChange={(e) => handleFieldChange("genre", e.target.value)}
          >
            {GENRES.map((g) => (
              <option key={g || "all"} value={g}>
                {g ? g : "All genres"}
              </option>
            ))}
          </select>
        </label>

        <label>
          Read status:{" "}
          <select
            value={filters.read}
            onChange={(e) => handleFieldChange("read", e.target.value)}
          >
            <option value="">All</option>
            <option value="true">Read</option>
            <option value="false">Unread</option>
          </select>
        </label>

        <label>
          Sort by:{" "}
          <select
            value={filters.sort}
            onChange={(e) => handleFieldChange("sort", e.target.value)}
          >
            <option value="id">Default (ID)</option>
            <option value="title">Title</option>
            <option value="author">Author</option>
            <option value="year">Year</option>
            <option value="rating">Rating</option>
          </select>
        </label>

        <label>
          Order:{" "}
          <select
            value={filters.order}
            onChange={(e) => handleFieldChange("order", e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </label>
      </div>
    </section>
  );
}