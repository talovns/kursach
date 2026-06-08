export const currentDate = () => new Date().toISOString().slice(0, 10);

export function getGroupStatus(group, current = currentDate()) {
  if (group.start_date > current) {
    return {
      id: 'planned',
      label: 'Запланировано',
      className: 'status-text status-planned',
      rowClassName: 'row-status-planned',
    };
  }

  if (group.end_date && group.end_date < current) {
    return {
      id: 'done',
      label: 'Завершено',
      className: 'status-text status-done',
      rowClassName: 'row-status-done',
    };
  }

  return {
    id: 'active',
    label: 'В процессе',
    className: 'status-text status-active',
    rowClassName: 'row-status-active',
  };
}

export const isActiveGroup = (group, current = currentDate()) => (
  group.start_date <= current && (!group.end_date || group.end_date >= current)
);

export const isCompletedGroup = (group, current = currentDate()) => (
  Boolean(group.end_date && group.end_date < current)
);
