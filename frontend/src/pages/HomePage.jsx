import PageHeader from '../components/PageHeader.jsx';
import StatCard from '../components/StatCard.jsx';
import DataTable from '../components/DataTable.jsx';

const formatDate = (value) => value ? new Date(value).toLocaleDateString('ru-RU') : 'В процессе';
const formatDateTime = (value) => value ? new Date(value).toLocaleString('ru-RU') : '';
const today = () => new Date().toISOString().slice(0, 10);

const getStatus = (group) => {
  if (group.start_date > today()) return { label: 'Запланировано', className: 'status-text status-planned' };
  if (group.end_date && group.end_date < today()) return { label: 'Завершено', className: 'status-text status-done' };
  return { label: 'В процессе', className: 'status-text status-active' };
};

export default function HomePage({ mountains, groups, climbers, activity, setPage, setGroupStatusFilter, setScrollToClimberForm }) {
  const activeGroups = groups.filter((group) => group.start_date <= today() && (!group.end_date || group.end_date >= today())).length;
  const completedGroups = groups.filter((group) => group.end_date && group.end_date < today()).length;
  const popular = mountains.map((mountain) => ({
    ...mountain,
    groupsCount: groups.filter((group) => group.mountain_id === mountain.id).length,
  })).sort((a, b) => b.groupsCount - a.groupsCount).slice(0, 3);

  const openClimberForm = () => {
    setScrollToClimberForm(true);
    setPage('climbers');
  };

  const openPlannedGroups = () => {
    setGroupStatusFilter('planned');
    setPage('groups');
  };

  return (
    <>
      <PageHeader
        title="Панель управления"
        subtitle="Общий обзор данных по восхождениям, группам и участникам клуба."
      />

      <section className="stats">
        <StatCard label="Всего вершин" value={mountains.length} />
        <StatCard label="Активных групп" value={activeGroups} />
        <StatCard label="Альпинистов в базе" value={climbers.length} />
        <StatCard label="Завершенных восхождений" value={completedGroups} />
      </section>

      <section className="quick-actions content-card">
        <div className="card-header">
          <div>
            <h2>Быстрые действия</h2>
            <p>Основные переходы для ежедневной работы с журналом восхождений.</p>
          </div>
        </div>
        <div className="quick-actions-row">
          <button className="btn primary" onClick={openClimberForm}>Добавить альпиниста</button>
          <button className="btn primary" onClick={openPlannedGroups}>Просмотр запланированных восхождений</button>
        </div>
      </section>

      <section className="dashboard">
        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Список групп</h2>
              <p>Группы, выполнявшие восхождения по выбранным вершинам.</p>
            </div>
          </div>
          <DataTable
            columns={[
              { key: 'name', label: 'Группа' },
              { key: 'mountain', label: 'Вершина', render: (row) => row.mountain?.name || 'Не указана' },
              { key: 'start_date', label: 'Дата начала', render: (row) => formatDate(row.start_date) },
              { key: 'end_date', label: 'Дата завершения', render: (row) => formatDate(row.end_date) },
              {
                key: 'status',
                label: 'Статус',
                render: (row) => {
                  const status = getStatus(row);
                  return <span className={status.className}>{status.label}</span>;
                },
              },
            ]}
            rows={groups.slice(0, 8)}
          />
        </div>

        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Популярные вершины</h2>
              <p>Наиболее посещаемые горы в базе данных.</p>
            </div>
          </div>
          <div className="mini-list">
            {popular.map((mountain) => (
              <div className="mini-item" key={mountain.id}>
                <h4>{mountain.name}</h4>
                <p>Высота: {mountain.height} м<br />Регион: {mountain.region || 'Не указан'}<br />Количество групп: {mountain.groupsCount}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="content-card">
        <div className="card-header">
          <div>
            <h2>Последние действия</h2>
            <p>Журнал недавних изменений в системе.</p>
          </div>
        </div>
        <ul className="activity-list">
          {activity.length === 0 ? (
            <li><strong>Пока нет действий</strong><span>Добавьте вершину, группу или альпиниста</span></li>
          ) : activity.map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong>
              <span>{item.description} · {formatDateTime(item.created_at)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
