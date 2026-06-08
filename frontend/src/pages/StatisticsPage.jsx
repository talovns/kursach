import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';

const formatDate = (value) => value ? new Date(value).toLocaleDateString('ru-RU') : 'В процессе';
const today = () => new Date().toISOString().slice(0, 10);

const getGroupStatus = (group) => {
  if (group.start_date > today()) return { id: 'planned', label: 'Запланировано', className: 'status-text status-planned', rowClassName: 'row-status-planned' };
  if (group.end_date && group.end_date < today()) return { id: 'done', label: 'Завершено', className: 'status-text status-done', rowClassName: 'row-status-done' };
  return { id: 'active', label: 'В процессе', className: 'status-text status-active', rowClassName: 'row-status-active' };
};

const StatusCounts = ({ completed, active, planned }) => (
  <span className="status-counts">
    <span className="count-done">{completed}</span>
    <span>+</span>
    <span className="count-active">{active}</span>
    <span>+</span>
    <span className="count-planned">{planned}</span>
  </span>
);

export default function StatisticsPage({ notify }) {
  const [period, setPeriod] = useState({ start: '2024-01-01', end: '2024-12-31' });
  const [periodGroups, setPeriodGroups] = useState([]);
  const [periodClimbers, setPeriodClimbers] = useState([]);
  const [completedMountainClimbers, setCompletedMountainClimbers] = useState([]);

  const loadStats = async () => {
    if (period.end < period.start) return notify('Дата окончания не может быть раньше даты начала', 'error');
    try {
      const [groupsByPeriod, climbersByPeriod, mountainCounts] = await Promise.all([
        api.getGroupsByPeriod(period.start, period.end),
        api.getClimberPeriodStatuses(period.start, period.end),
        api.getCompletedMountainClimbers(),
      ]);
      setPeriodGroups(groupsByPeriod);
      setPeriodClimbers(climbersByPeriod);
      setCompletedMountainClimbers(mountainCounts);
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <>
      <PageHeader title="Статистика" subtitle="Отчеты по восхождениям и участникам за выбранный период." />

      <section className="content-card">
        <div className="card-header">
          <div>
            <h2>Выбор периода</h2>
            <p>Укажите даты начала и окончания отчетного периода.</p>
          </div>
        </div>
        <div className="filters">
          <input type="date" value={period.start} onChange={(e) => setPeriod({ ...period, start: e.target.value })} />
          <input type="date" value={period.end} onChange={(e) => setPeriod({ ...period, end: e.target.value })} />
          <button className="btn primary" onClick={loadStats}>Показать период</button>
        </div>
      </section>

      <section className="bottom-grid">
        <div className="content-card">
          <div className="card-header"><h2>Альпинисты за период</h2></div>
          <DataTable
            columns={[
              { key: 'climber_name', label: 'ФИО' },
              { key: 'phone', label: 'Телефон', render: (row) => row.phone || 'Не указан' },
              {
                key: 'ascents',
                label: 'Восхождения',
                render: (row) => (
                  <StatusCounts
                    completed={row.completed_count}
                    active={row.active_count}
                    planned={row.planned_count}
                  />
                ),
              },
            ]}
            rows={periodClimbers}
          />
        </div>

        <div className="content-card">
          <div className="card-header"><h2>Восхождения за период</h2></div>
          <DataTable
            columns={[
              { key: 'name', label: 'Группа' },
              { key: 'mountain', label: 'Вершина', render: (row) => row.mountain?.name || 'Не указана' },
              { key: 'start_date', label: 'Начало', render: (row) => formatDate(row.start_date) },
              { key: 'end_date', label: 'Завершение', render: (row) => formatDate(row.end_date) },
            ]}
            rows={periodGroups}
            getRowClassName={(row) => getGroupStatus(row).rowClassName}
          />
        </div>
      </section>

      <section className="content-card">
        <div className="card-header">
          <div>
            <h2>Альпинисты на вершинах</h2>
            <p>Учитываются только завершенные восхождения.</p>
          </div>
        </div>
        <DataTable
          columns={[
            { key: 'mountain_name', label: 'Вершина' },
            { key: 'climbers_count', label: 'Количество человек' },
          ]}
          rows={completedMountainClimbers}
        />
      </section>
    </>
  );
}
