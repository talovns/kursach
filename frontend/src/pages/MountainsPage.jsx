import { useMemo, useState } from 'react';
import { api } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';

const emptyForm = { name: '', height: '', country: '', region: '' };
const formatDate = (value) => value ? new Date(value).toLocaleDateString('ru-RU') : 'В процессе';
const today = () => new Date().toISOString().slice(0, 10);

const getGroupStatus = (group) => {
  if (group.start_date > today()) return { id: 'planned', label: 'Запланировано', className: 'status-text status-planned' };
  if (group.end_date && group.end_date < today()) return { id: 'done', label: 'Завершено', className: 'status-text status-done' };
  return { id: 'active', label: 'В процессе', className: 'status-text status-active' };
};

export default function MountainsPage({ mountains, refresh, notify }) {
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [selectedMountain, setSelectedMountain] = useState(null);
  const [mountainGroups, setMountainGroups] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredMountainGroups = useMemo(() => {
    if (statusFilter === 'all') return mountainGroups;
    return mountainGroups.filter((group) => getGroupStatus(group).id === statusFilter);
  }, [mountainGroups, statusFilter]);

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const validate = () => {
    if (!form.name.trim() || !form.country.trim() || !form.height) return 'Заполните название, высоту и страну';
    if (Number(form.height) <= 0) return 'Высота должна быть положительным числом';
    return '';
  };

  const submit = async (event) => {
    event.preventDefault();
    const validationError = validate();
    if (validationError) return notify(validationError, 'error');
    const payload = { ...form, height: Number(form.height), region: form.region || null };
    try {
      if (editing) {
        await api.updateMountain(editing.id, payload);
        notify('Вершина обновлена', 'success');
      } else {
        await api.createMountain(payload);
        notify('Вершина добавлена', 'success');
      }
      setForm(emptyForm);
      setEditing(null);
      refresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const startEdit = (mountain) => {
    setEditing(mountain);
    setForm({ name: mountain.name, height: mountain.height, country: mountain.country, region: mountain.region || '' });
  };

  const loadMountainGroups = async (mountain) => {
    try {
      setSelectedMountain(mountain);
      setMountainGroups(await api.getMountainGroups(mountain.id));
      setStatusFilter('all');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const clearForm = () => {
    setForm(emptyForm);
    setEditing(null);
  };

  return (
    <>
      <PageHeader title="Горы" subtitle="Справочник вершин альпинистского клуба." />
      <section className="bottom-grid">
        <div className="content-card">
          <div className="card-header"><h2>Таблица гор</h2></div>
          <div className="table-scroll mountains-table-scroll">
            <DataTable
              columns={[
                { key: 'name', label: 'Название' },
                { key: 'height', label: 'Высота, м' },
                { key: 'country', label: 'Страна' },
                { key: 'region', label: 'Регион', render: (row) => row.region || 'Не указан' },
                { key: 'groups', label: 'Восхождения', render: (row) => <button className="btn compact" onClick={() => loadMountainGroups(row)}>Показать</button> },
                { key: 'actions', label: 'Действие', render: (row) => <button className="btn compact" onClick={() => startEdit(row)}>Изменить</button> },
              ]}
              rows={mountains}
            />
          </div>
        </div>

        <div className="content-card">
          <div className="card-header">
            <div>
              <h2>Восхождения на вершину</h2>
              <p>{selectedMountain ? selectedMountain.name : 'Выберите вершину в таблице'}</p>
            </div>
            <div className="filters">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">Все статусы</option>
                <option value="planned">Запланировано</option>
                <option value="active">В процессе</option>
                <option value="done">Завершено</option>
              </select>
            </div>
          </div>
          <div className="table-scroll mountain-groups-scroll">
            <DataTable
              columns={[
                { key: 'name', label: 'Группа' },
                { key: 'start_date', label: 'Начало', render: (row) => formatDate(row.start_date) },
                { key: 'end_date', label: 'Завершение', render: (row) => formatDate(row.end_date) },
                { key: 'status', label: 'Статус', render: (row) => {
                  const status = getGroupStatus(row);
                  return <span className={status.className}>{status.label}</span>;
                } },
              ]}
              rows={filteredMountainGroups}
              emptyText={selectedMountain ? 'Для выбранной вершины восхождений нет' : 'Вершина не выбрана'}
            />
          </div>
        </div>
      </section>

      <section className="content-card">
        <div className="card-header">
          <div>
            <h2>{editing ? 'Редактирование вершины' : 'Добавление вершины'}</h2>
            <p>Изменение запрещено, если по вершине уже есть восхождения.</p>
          </div>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <input name="name" value={form.name} onChange={updateField} placeholder="Название вершины" />
            <input name="height" value={form.height} onChange={updateField} placeholder="Высота" type="number" min="1" />
            <input name="country" value={form.country} onChange={updateField} placeholder="Страна" />
            <input name="region" value={form.region} onChange={updateField} placeholder="Регион" />
          </div>
          <div className="form-actions">
            <button className="btn primary" type="submit">{editing ? 'Сохранить' : 'Добавить'}</button>
            <button className="btn" type="button" onClick={clearForm}>Очистить</button>
          </div>
        </form>
      </section>
    </>
  );
}
