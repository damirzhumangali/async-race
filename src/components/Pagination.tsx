interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  disabled?: boolean;
  onChange: (nextPage: number) => void;
}

export const Pagination = ({
  page,
  pageSize,
  total,
  disabled = false,
  onChange,
}: PaginationProps) => {
  const totalPages = Math.max(Math.ceil(total / pageSize), 1);
  const prevDisabled = disabled || page <= 1;
  const nextDisabled = disabled || page >= totalPages;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(page - 1)}
        disabled={prevDisabled}
      >
        Prev
      </button>
      <span>
        Page {page} / {totalPages}
      </span>
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={nextDisabled}
      >
        Next
      </button>
    </nav>
  );
};
