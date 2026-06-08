import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { filterByTrigrams } from '../utils/trigramSearch.js';

const emptyForm = { full_name: '', address: '', phone: '' };

export default function ClimbersPage({ climbers, refresh, scrollToForm, onScrolledToForm, notify }) {
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [selectedClimber, setSelectedClimber] = useState(null);
  const [climberMountains, setClimberMountains] = useState([]);
  const formRef = useRef(null);

  const filteredClimbers = useMemo(
    () => filterByTrigrams(climbers, search, (climber) => `${climber.id} ${climber.full_name}`),
    [climbers, search]
  );

  useEffect(() => {
    if (!scrollToForm || !formRef.current) return;
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      onScrolledToForm();
    }, 50);
  }, [scrollToForm, onScrolledToForm]);

  const submitClimber = async (event) => {
    event.preventDefault();
    if (!form.full_name.trim() || !form.address.trim()) return notify('Заполните ФИО и адрес', 'error');
    try {
      await api.createClimber({ ...form, phone: form.phone || null });
      setForm(emptyForm);
      notify('Альпинист добавлен', 'success');
      refresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const showClimberMountains = async (climber) => {
    try {
      const stats = await api.getClimberMountainStatuses();
      setSelectedClimber(climber);
      setClimberMountains(stats.filter((item) => item.climber_id === climber.id));
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Альпинисты" subtitle="Справочник участников клуба." />
      <section className="dashboard">
        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Таблица альпинистов</h2>
              <p>Поиск по ФИО и ID использует триграммы: сочетания из трех символов.</p>
            </div>
          </div>
          <div className="filters table-filters">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск альпиниста по имени или ID"
            />
          </div>
          <div className="table-scroll climbers-table-scroll">
            <DataTable
              columns={[
                { key: 'id', label: 'ID', render: (row) => `#${row.id}` },
                { key: 'full_name', label: 'ФИО' },
                { key: 'address', label: 'Адрес' },
                { key: 'phone', label: 'Телефон', render: (row) => row.phone || 'Не указан' },
                { key: 'actions', label: 'Восхождения', render: (row) => <button className="btn compact" type="button" onClick={() => showClimberMountains(row)}>Показать</button> },
              ]}
              rows={filteredClimbers}
            />
          </div>
        </div>

        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Покоренные вершины</h2>
              <p>{selectedClimber ? `Альпинист: ${selectedClimber.full_name}` : 'Выберите альпиниста в таблице'}</p>
            </div>
          </div>
          <div className="table-scroll climber-mountains-scroll">
            <DataTable
              columns={[
                { key: 'mountain_name', label: 'Вершина' },
                {
                  key: 'ascents_count',
                  label: 'Восхождений',
                  render: (row) => (
                    <span className="status-counts">
                      <span className="count-done">{row.completed_count}</span>
                      <span>+</span>
                      <span className="count-active">{row.active_count}</span>
                      <span>+</span>
                      <span className="count-planned">{row.planned_count}</span>
                    </span>
                  ),
                },
              ]}
              rows={climberMountains}
              emptyText={selectedClimber ? 'У этого альпиниста пока нет восхождений' : 'Альпинист не выбран'}
            />
          </div>
        </div>
      </section>

      <section className="content-card" ref={formRef}>
        <div className="card-header"><h2>Добавление альпиниста</h2></div>
        <form onSubmit={submitClimber}>
          <div className="form-grid">
            <input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="ФИО" />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Телефон" />
            <input className="full" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Адрес" />
          </div>
          <button className="btn primary">Сохранить</button>
        </form>
      </section>
    </>
  );
}
