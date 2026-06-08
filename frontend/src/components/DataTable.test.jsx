import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import DataTable from './DataTable.jsx';

describe('DataTable', () => {
  it('renders rows and column values', () => {
    render(
      <DataTable
        columns={[
          { key: 'name', label: 'Название' },
          { key: 'height', label: 'Высота' },
        ]}
        rows={[{ id: 1, name: 'Эльбрус', height: 5642 }]}
      />
    );

    expect(screen.getByText('Эльбрус')).toBeTruthy();
    expect(screen.getByText('5642')).toBeTruthy();
  });

  it('renders empty text when rows are empty', () => {
    render(<DataTable columns={[{ key: 'name', label: 'Название' }]} rows={[]} emptyText="Пусто" />);

    expect(screen.getByText('Пусто')).toBeTruthy();
  });
});
