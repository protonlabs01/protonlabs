interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = [];
  const maxVisible = 5;

  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage < maxVisible - 1) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="flex flex-wrap justify-center items-center gap-2">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 md:px-4 py-2 border-2 border-teal-600 rounded-lg text-xs md:text-sm font-medium text-teal-700 bg-white hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all"
      >
        <span className="hidden sm:inline">Previous</span>
        <span className="sm:hidden">Prev</span>
      </button>

      {startPage > 1 && (
        <>
          <button
            onClick={() => onPageChange(1)}
            className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg text-xs md:text-sm font-medium text-gray-700 bg-white hover:bg-teal-50 hover:border-teal-600 transition-all"
          >
            1
          </button>
          {startPage > 2 && <span className="text-gray-500 px-1">...</span>}
        </>
      )}

      {pages.map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`px-3 md:px-4 py-2 border-2 rounded-lg text-xs md:text-sm font-medium transition-all ${
            page === currentPage
              ? 'bg-gradient-to-r from-teal-600 to-teal-500 text-white border-teal-600 shadow-md'
              : 'border-gray-300 text-gray-700 bg-white hover:bg-teal-50 hover:border-teal-600'
          }`}
        >
          {page}
        </button>
      ))}

      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && <span className="text-gray-500 px-1">...</span>}
          <button
            onClick={() => onPageChange(totalPages)}
            className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg text-xs md:text-sm font-medium text-gray-700 bg-white hover:bg-teal-50 hover:border-teal-600 transition-all"
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 md:px-4 py-2 border-2 border-teal-600 rounded-lg text-xs md:text-sm font-medium text-teal-700 bg-white hover:bg-teal-50 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white transition-all"
      >
        Next
      </button>
    </div>
  );
}
