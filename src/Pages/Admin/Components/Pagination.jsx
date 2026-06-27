const Pagination = ({ page, totalPages, totalCount, limit, onPageChange, onLimitChange }) => {
  const handlePrev = () => onPageChange(Math.max(page - 1, 1));
  const handleNext = () => onPageChange(Math.min(page + 1, totalPages));

  return (
    <div className="flex flex-col md:flex-row justify-between items-center gap-3 mt-4">
      <p className="text-sm text-gray-600">
        Halaman {page} dari {totalPages} | Total data: {totalCount}
      </p>

      <div className="flex items-center gap-2">
        <select
          value={limit}
          onChange={(e) => onLimitChange(Number(e.target.value))}
          className="border px-3 py-1 rounded"
        >
          <option value={5}>5 / halaman</option>
          <option value={10}>10 / halaman</option>
          <option value={25}>25 / halaman</option>
        </select>

        <button
          type="button"
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          onClick={handlePrev}
          disabled={page === 1}
        >
          Prev
        </button>
        <button
          type="button"
          className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
          onClick={handleNext}
          disabled={page === totalPages || totalCount === 0}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Pagination;
