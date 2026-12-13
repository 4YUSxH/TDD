import { useState } from "react";

export function EventFilters({ filters, onChange, onApply, onReset, loading }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const hasActiveFilters = Object.values(filters).some(
    (value) => String(value).trim() !== "",
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    onApply();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg border border-hairline bg-surface p-5 sm:p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="filter-name"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
          >
            Event
          </label>
          <input
            id="filter-name"
            type="text"
            value={filters.name}
            onChange={(e) => onChange("name", e.target.value)}
            placeholder="Search by title..."
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="filter-venue"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
          >
            Venue
          </label>
          <input
            id="filter-venue"
            type="text"
            value={filters.venue}
            onChange={(e) => onChange("venue", e.target.value)}
            placeholder="e.g. Central Hall"
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
          >
            Category
          </label>
          <input
            id="filter-category"
            type="text"
            value={filters.category}
            onChange={(e) => onChange("category", e.target.value)}
            placeholder="e.g. concert, theatre"
            className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
          />
        </div>

        <div className="flex items-end gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-md bg-ink px-4 py-2 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Searching..." : "Search"}
          </button>

          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            aria-expanded={showAdvanced}
            className="rounded-md border border-hairline bg-paper px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-ink/30 hover:text-ink"
          >
            {showAdvanced ? "Fewer" : "Dates & Price"}
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-hairline pt-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="filter-start-date"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              From date
            </label>
            <input
              id="filter-start-date"
              type="date"
              value={filters.startDate}
              onChange={(e) => onChange("startDate", e.target.value)}
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-end-date"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              To date
            </label>
            <input
              id="filter-end-date"
              type="date"
              value={filters.endDate}
              onChange={(e) => onChange("endDate", e.target.value)}
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-min-price"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              Min price ($)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min="0"
              step="0.01"
              value={filters.minPrice}
              onChange={(e) => onChange("minPrice", e.target.value)}
              placeholder="0"
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="filter-max-price"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-ink-secondary"
            >
              Max price ($)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min="0"
              step="0.01"
              value={filters.maxPrice}
              onChange={(e) => onChange("maxPrice", e.target.value)}
              placeholder="Any"
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-sm text-ink placeholder:text-ink-muted focus:border-ink focus:bg-surface focus:outline-none"
            />
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-ink-secondary underline underline-offset-4 hover:text-ink"
          >
            Clear all filters
          </button>
        </div>
      )}
    </form>
  );
}
