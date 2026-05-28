import type { SortOrder, WinnerRow, WinnerSortField } from '../types/models';
import { formatRaceTime } from '../utils/format';
import { CarIcon } from './icons/CarIcon';

interface WinnersTableProps {
  rows: WinnerRow[];
  startIndex: number;
  sort: WinnerSortField;
  order: SortOrder;
  onSort: (field: WinnerSortField) => void;
}

const sortIndicator = (
  field: WinnerSortField,
  activeField: WinnerSortField,
  order: SortOrder,
): string => {
  if (field !== activeField) {
    return 'Sort';
  }

  return order === 'ASC' ? 'Ascending' : 'Descending';
};

export const WinnersTable = ({
  rows,
  startIndex,
  sort,
  order,
  onSort,
}: WinnersTableProps) => (
  <div className="table-wrap">
    <table className="winners-table">
      <thead>
        <tr>
          <th scope="col">№</th>
          <th scope="col">Car</th>
          <th scope="col">Name</th>
          <th scope="col">
            <button type="button" onClick={() => onSort('wins')}>
              Wins · {sortIndicator('wins', sort, order)}
            </button>
          </th>
          <th scope="col">
            <button type="button" onClick={() => onSort('time')}>
              Best time · {sortIndicator('time', sort, order)}
            </button>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.id}>
            <td>{startIndex + index + 1}</td>
            <td>
              <CarIcon
                color={row.car?.color ?? '#8f98a3'}
                className="winners-table__car"
              />
            </td>
            <td>{row.car?.name ?? 'Retired car'}</td>
            <td>{row.wins}</td>
            <td>{formatRaceTime(row.time)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);
