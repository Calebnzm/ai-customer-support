import { titleCase } from '@/lib/format';

const ACTION_LABELS = {
  'tickets.create_ticket': 'Create ticket',
  'tickets.get_timeline': 'Get timeline',
  'tickets.add_comment': 'Add comment',
  'tickets.escalate_ticket': 'Escalate ticket',
  'tickets.close_ticket': 'Close ticket',
  'tickets.close_session': 'Close session',
  'knowledge_base.search': 'Search knowledge base',
  'agents.get_candidate_skill': 'Get support skill',
  'network_ops.reboot_router': 'Reboot router',
  'network_ops.update_wifi_config': 'Update Wi-Fi config',
  'technician_ops.create_work_order': 'Create work order',
  'technician_ops.get_active_work_order': 'Get active work order',
  'technician_ops.add_work_order_note': 'Add work order note',
};

export function formatToolName(name = '') {
  if (!name) return 'Tool';
  if (ACTION_LABELS[name]) return ACTION_LABELS[name];
  const action = name.includes('.') ? name.split('.').slice(1).join('.') : name;
  return titleCase(action.replaceAll('_', ' '));
}

export function formatActionName(name = '') {
  if (!name) return 'Action';
  const action = name.includes('.') ? name.split('.').slice(1).join('.') : name;
  return titleCase(action.replaceAll('_', ' '));
}

export function displayTicketStatus(status = '') {
  return ['open', 'in_progress', 'waiting_customer'].includes(status) ? 'open' : status;
}

export function toolCategory(name = '') {
  const scope = name.includes('.') ? name.split('.')[0] : '';
  const labels = {
    tickets: 'Ticket',
    knowledge_base: 'Knowledge',
    agents: 'Skill',
    network_ops: 'Router',
    technician_ops: 'Field service',
  };
  return labels[scope] || 'Tool';
}

export function hasVisibleData(value) {
  if (value === null || value === undefined || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  return true;
}
