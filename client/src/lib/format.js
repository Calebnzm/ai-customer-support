export function displayName(user) {
    return [user?.f_name, user?.l_name].filter(Boolean).join(' ') || user?.email || 'User';
}

export function initials(user) {
    const name = displayName(user);
    return name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase();
}

export function formatDate(value) {
    if (!value) return 'Not set';
    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(new Date(value));
}

export function titleCase(value) {
    return String(value || 'unknown')
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function errorMessage(error, fallback = 'Something went wrong.') {
    const detail = error?.response?.data?.detail;
    if (Array.isArray(detail)) return fallback;
    if (typeof detail === 'object' && detail !== null) {
        const code = detail.error || detail.detail || detail.code;
        return readableError(code, fallback);
    }
    return readableError(detail, fallback);
}

export function readableError(value, fallback = 'Something went wrong.') {
    if (!value) return fallback;
    const messages = {
        'auth.invalid_credentials': 'Invalid email or password.',
        'auth.email_exists': 'An account with this email already exists.',
        'auth.inactive': 'This account is inactive.',
        'agent_session.closed': 'This conversation is already closed.',
        'knowledge_base.category.invalid': 'Select a valid knowledge-base category.',
        'knowledge_base.document.not_found': 'Document not found.',
        'knowledge_base.file.empty': 'Upload a non-empty file.',
        'knowledge_base.file.no_text': 'The uploaded file does not contain readable text.',
        'skill.not_found': 'Skill not found.',
        'skill.owning_agent.invalid': 'Select a valid owning agent.',
        'skill.owning_agents.invalid': 'Select at least one valid owning agent.',
        'skill.tools.unknown': 'One or more selected tools are not available.',
        'skill.tools.not_allowed_for_agent': 'One or more selected tools are outside the owning agent scope.',
        'skill.tools.overlap': 'A tool cannot be both allowed and forbidden.',
        'ticket.not_found': 'Ticket not found.',
        'ticket.not_escalated': 'Only escalated tickets can be taken.',
        'ticket.already_assigned': 'This ticket is already assigned.',
        'ticket.closed_immutable': 'Closed tickets cannot be changed.',
        'ticket.status.invalid_transition': 'That ticket status change is not allowed.',
        'ticket.resolution_summary_required': 'Add a resolution summary before closing the ticket.',
        'tool.not_allowed': 'This tool is not allowed for this ticket.',
        'tool.not_found': 'Selected tool not found.',
        'techops.work_order.not_found': 'Work order not found.',
        'techops.account.not_found': 'Account not found.',
        'techops.active_work_order.exists': 'This account already has an active work order.',
        'techops.status.invalid_transition': 'That work-order status change is not allowed.',
        'techops.work_order.closed': 'Closed work orders cannot be changed.',
        'techops.work_order.assigned': 'This work order is already assigned.',
    };
    if (messages[value]) return messages[value];
    const normalized = String(value)
        .replace(/^[a-z_]+[.]/, '')
        .replaceAll('.', ' ')
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase()) || fallback;
    return normalized.length > 90 ? fallback : normalized;
}
