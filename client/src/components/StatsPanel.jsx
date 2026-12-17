export default function StatsPanel({ stats }) {
  if (!stats) return null;

  const genreEntries = Object.entries(stats.byGenre || {});

  return (
    <section aria-label="Reading Statistics">
      <h2>Statistics</h2>
      <p>
        <strong>Total:</strong> {stats.total} | <strong>Read:</strong>{" "}
        {stats.read} | <strong>Unread:</strong> {stats.unread} |{" "}
        <strong>Average Rating:</strong>{" "}
        {stats.averageRating === null ? "N/A" : stats.averageRating}
      </p>
      {genreEntries.length > 0 && (
        <p>
          <strong>By Genre:</strong>{" "}
          {genreEntries.map(([g, count]) => `${g}: ${count}`).join(" · ")}
        </p>
      )}
    </section>
  );
}