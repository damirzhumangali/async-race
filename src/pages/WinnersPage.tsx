import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { EmptyState } from '../components/EmptyState';
import { Pagination } from '../components/Pagination';
import { WinnersTable } from '../components/WinnersTable';
import {
  fetchWinnersPage,
  selectWinnersState,
  setWinnersPage,
  setWinnersSort,
} from '../features/winners/winnersSlice';
import { WINNERS_PAGE_SIZE } from '../utils/constants';
import { formatCount } from '../utils/format';

export const WinnersPage = () => {
  const dispatch = useAppDispatch();
  const winners = useAppSelector(selectWinnersState);

  useEffect(() => {
    dispatch(fetchWinnersPage());
  }, [dispatch, winners.order, winners.page, winners.sort]);

  return (
    <div className="page">
      <section className="page__headline">
        <div>
          <p className="page__eyebrow">Winners</p>
          <h2>{formatCount(winners.total, 'winner', 'winners')}</h2>
        </div>
        <p>Sorted by {winners.sort}</p>
      </section>
      {winners.error && <p className="status-card is-error">{winners.error}</p>}
      {winners.status === 'loading' && (
        <p className="status-card">Loading winners...</p>
      )}
      {winners.status !== 'loading' && winners.total === 0 && (
        <EmptyState
          title="No Winners Yet"
          description="Run a full-page race in the garage to crown the first winner."
        />
      )}
      {winners.items.length > 0 && (
        <WinnersTable
          rows={winners.items}
          sort={winners.sort}
          order={winners.order}
          startIndex={(winners.page - 1) * WINNERS_PAGE_SIZE}
          onSort={(field) => dispatch(setWinnersSort(field))}
        />
      )}
      <Pagination
        page={winners.page}
        total={winners.total}
        pageSize={WINNERS_PAGE_SIZE}
        onChange={(nextPage) => dispatch(setWinnersPage(nextPage))}
      />
    </div>
  );
};
