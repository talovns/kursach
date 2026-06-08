import { useMemo, useState } from 'react';
import { api } from '../api/client.js';
import DataTable from '../components/DataTable.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { filterByTrigrams } from '../utils/trigramSearch.js';

const emptyForm = { name: '', mountain_id: '', start_date: '', end_date: '' };
const formatDate = (value) => value ? new Date(value).toLocaleDateString('ru-RU') : 'В процессе';
const toDateInput = (value) => value || '';
const today = () => new Date().toISOString().slice(0, 10);

const getGroupStatus = (group) => {
  if (group.start_date > today()) return { id: 'planned', label: 'Запланировано', className: 'status-text status-planned' };
  if (group.end_date && group.end_date < today()) return { id: 'done', label: 'Завершено', className: 'status-text status-done' };
  return { id: 'active', label: 'В процессе', className: 'status-text status-active' };
};

export default function GroupsPage({ groups, mountains, climbers, refresh, statusFilter, setStatusFilter, notify }) {
  const [form, setForm] = useState(emptyForm);
  const [members, setMembers] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [dateForm, setDateForm] = useState({ start_date: '', end_date: '' });
  const [memberSearch, setMemberSearch] = useState('');
  const [selectedClimber, setSelectedClimber] = useState(null);
  const [memberToRemove, setMemberToRemove] = useState(null);

  const filteredGroups = useMemo(() => {
    if (statusFilter === 'all') return groups;
    return groups.filter((group) => getGroupStatus(group).id === statusFilter);
  }, [groups, statusFilter]);

  const memberIds = useMemo(() => new Set(members.map((member) => member.climber_id)), [members]);
  const suggestions = useMemo(
    () => filterByTrigrams(
      climbers.filter((climber) => !memberIds.has(climber.id)),
      memberSearch,
      (climber) => `${climber.id} ${climber.full_name}`
    ).slice(0, 6),
    [climbers, memberIds, memberSearch]
  );
  const showSuggestions = selectedGroup && memberSearch.trim() && !selectedClimber;

  const updateField = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.mountain_id || !form.start_date) return notify('Заполните группу, вершину и дату начала', 'error');
    if (form.end_date && form.end_date < form.start_date) return notify('Дата завершения не может быть раньше даты начала', 'error');
    try {
      await api.createGroup({ ...form, mountain_id: Number(form.mountain_id), end_date: form.end_date || null });
      setForm(emptyForm);
      notify('Группа добавлена', 'success');
      refresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const loadMembers = async (group) => {
    try {
      setSelectedGroup(group);
      setDateForm({ start_date: toDateInput(group.start_date), end_date: toDateInput(group.end_date) });
      setMembers(await api.getGroupMembers(group.id));
      setSelectedClimber(null);
      setMemberToRemove(null);
      setMemberSearch('');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const updateDates = async (event) => {
    event.preventDefault();
    if (!selectedGroup) return notify('Сначала выберите группу', 'error');
    if (!dateForm.start_date) return notify('Дата начала должна быть заполнена', 'error');
    if (dateForm.end_date && dateForm.end_date < dateForm.start_date) return notify('Дата завершения не может быть раньше даты начала', 'error');
    try {
      const updated = await api.updateGroup(selectedGroup.id, {
        start_date: dateForm.start_date,
        end_date: dateForm.end_date || null,
      });
      setSelectedGroup(updated);
      setDateForm({ start_date: toDateInput(updated.start_date), end_date: toDateInput(updated.end_date) });
      notify('Даты группы обновлены', 'success');
      refresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const chooseClimber = (climber) => {
    setSelectedClimber(climber);
    setMemberSearch(`#${climber.id} ${climber.full_name}`);
  };

  const addMember = async (event) => {
    event.preventDefault();
    if (!selectedGroup) return notify('Сначала выберите группу', 'error');
    if (!selectedClimber) return notify('Выберите альпиниста из списка подсказок', 'error');
    try {
      await api.addGroupMember(selectedGroup.id, { climber_id: selectedClimber.id });
      setMembers(await api.getGroupMembers(selectedGroup.id));
      setSelectedClimber(null);
      setMemberSearch('');
      notify('Альпинист добавлен в группу', 'success');
      refresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const removeMember = async () => {
    if (!selectedGroup || !memberToRemove) return;
    try {
      await api.deleteGroupMember(selectedGroup.id, memberToRemove.id);
      setMembers(await api.getGroupMembers(selectedGroup.id));
      notify('Участник удален из группы', 'success');
      setMemberToRemove(null);
      refresh();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <>
      <PageHeader title="Группы" subtitle="Учет восхождений и состава групп." />
      <section className="dashboard">
        <div className="content-card">
          <div className="card-header">
            <h2>Таблица групп</h2>
            <div className="filters">
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                <option value="all">Все статусы</option>
                <option value="planned">Запланировано</option>
                <option value="active">В процессе</option>
                <option value="done">Завершено</option>
              </select>
            </div>
          </div>
          <div className="table-scroll groups-table-scroll">
            <DataTable
              columns={[
                { key: 'name', label: 'Группа' },
                { key: 'mountain', label: 'Вершина', render: (row) => row.mountain?.name || 'Не указана' },
                { key: 'start_date', label: 'Начало', render: (row) => formatDate(row.start_date) },
                { key: 'end_date', label: 'Завершение', render: (row) => formatDate(row.end_date) },
                { key: 'status', label: 'Статус', render: (row) => {
                  const status = getGroupStatus(row);
                  return <span className={status.className}>{status.label}</span>;
                } },
                { key: 'actions', label: 'Состав', render: (row) => <button className="btn compact" onClick={() => loadMembers(row)}>Показать</button> },
              ]}
              rows={filteredGroups}
            />
          </div>
        </div>

        <div className="content-card group-members-card">
          <div className="card-header"><h2>Состав группы</h2></div>
          <p className="muted">{selectedGroup ? selectedGroup.name : 'Выберите группу в таблице'}</p>

          {selectedGroup && (
            <>
              <form className="member-add-form compact-form" onSubmit={updateDates}>
                <div className="form-caption">Даты восхождения</div>
                <input type="date" value={dateForm.start_date} onChange={(event) => setDateForm({ ...dateForm, start_date: event.target.value })} />
                <input type="date" value={dateForm.end_date} onChange={(event) => setDateForm({ ...dateForm, end_date: event.target.value })} />
                <button className="btn primary">Обновить даты</button>
              </form>

              <form className="member-add-form" onSubmit={addMember}>
                <div className="form-caption">Добавление участника</div>
                <div className="autocomplete">
                  <input
                    value={memberSearch}
                    onChange={(event) => {
                      setMemberSearch(event.target.value);
                      setSelectedClimber(null);
                    }}
                    placeholder="Начните вводить имя или ID альпиниста"
                  />
                  {showSuggestions && (
                    <div className="suggestions">
                      {suggestions.length === 0 ? (
                        <div className="suggestion-empty">Ничего не найдено</div>
                      ) : suggestions.map((climber) => (
                        <button type="button" key={climber.id} onClick={() => chooseClimber(climber)}>
                          <strong>#{climber.id} {climber.full_name}</strong>
                          <span>{climber.phone || 'Телефон не указан'}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <button className="btn primary">Добавить в состав</button>
              </form>
            </>
          )}

          <div className="mini-list members-list-scroll">
            {members.map((member) => (
              <div className="mini-item member-item" key={member.id}>
                <button className="remove-member-btn" type="button" onClick={() => setMemberToRemove(member)}>×</button>
                <h4>#{member.climber?.id} {member.climber?.full_name}</h4>
                <p>{member.climber?.address}<br />{member.climber?.phone || 'Телефон не указан'}</p>
              </div>
            ))}
          </div>

          {memberToRemove && (
            <div className="confirm-box">
              <p>Вы действительно хотите убрать {memberToRemove.climber?.full_name} из группы {selectedGroup?.name}?</p>
              <div className="form-actions">
                <button className="btn" type="button" onClick={removeMember}>Да</button>
                <button className="btn primary" type="button" onClick={() => setMemberToRemove(null)}>Нет</button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="content-card">
        <div className="card-header"><h2>Добавление новой группы</h2></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <input name="name" value={form.name} onChange={updateField} placeholder="Название группы" />
            <select name="mountain_id" value={form.mountain_id} onChange={updateField}>
              <option value="">Выберите вершину</option>
              {mountains.map((mountain) => <option key={mountain.id} value={mountain.id}>{mountain.name}</option>)}
            </select>
            <input name="start_date" value={form.start_date} onChange={updateField} type="date" />
            <input name="end_date" value={form.end_date} onChange={updateField} type="date" />
          </div>
          <div className="form-actions"><button className="btn primary">Сохранить</button></div>
        </form>
      </section>
    </>
  );
}
