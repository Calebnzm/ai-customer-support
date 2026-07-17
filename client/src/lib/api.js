import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

function redirectToLogin() {
    const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    const next = current && !current.startsWith('/login') ? `?next=${encodeURIComponent(current)}` : '';
    window.dispatchEvent(new Event('auth:unauthorized'));
    if (window.location.pathname !== '/login') {
        window.location.assign(`/login${next}`);
    }
}

// Handle expired/invalid auth globally.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            console.warn('401 Unauthorized:', error.config?.url);
            const url = error.config?.url || '';
            if (!url.includes('/auth/login') && !url.includes('/auth/signup')) {
                localStorage.removeItem('token');
                redirectToLogin();
            }
        }
        return Promise.reject(error);
    }
);

// === Auth ===
export const signup = (data) => api.post('/auth/signup', { role: 'customer', ...data });
export const login = (data) => api.post('/auth/login', data);
export const getMe = () => api.get('/auth/me');
export const updateMe = (updates) => api.patch('/auth/me', updates);
export const deactivateMe = () => api.patch('/auth/me/deactivate');

// === Account Router Device ===
export const getRouterDevice = () => api.get('/accounts/me/router-device');
export const updateRouterCredentials = (data) => api.post('/accounts/me/router-device', data);

// === Agent Sessions / Chat ===
export const listConversations = (params = {}) => api.get('/agents/sessions', { params });
export const getConversation = (id) => api.get(`/agents/sessions/${id}`);
export const closeConversation = (id) => api.post(`/agents/sessions/${id}/close`);
export const sendMessage = (sessionId, content) =>
    api.post('/agents/messages', { session_id: sessionId ?? null, content });

// === Confirmation Modals ===
export const listPendingConfirmations = () => api.get('/confirmations/pending');
export const approvePendingAction = (actionId, approved, actionToken, reason = null) =>
    api.post(`/confirmations/${actionId}/decision`, { approved, action_token: actionToken, reason });

// === Tickets ===
export const listTickets = (params = {}) => api.get('/tickets', { params });
export const listEscalatedTickets = (params = {}) => api.get('/tickets/escalated', { params });
export const takeTicket = (ticketId) => api.post(`/tickets/${ticketId}/take`);
export const getTicketTimeline = (ticketId) => api.get(`/tickets/${ticketId}/timeline`);
export const listTicketTools = (ticketId) => api.get(`/tickets/${ticketId}/tools`);
export const runTicketTool = (ticketId, toolName, argumentsJson) =>
    api.post(`/tickets/${ticketId}/tools/run`, { tool_name: toolName, arguments: argumentsJson });
export const addTicketComment = (ticketId, content, visibility = 'internal') =>
    api.post(`/tickets/${ticketId}/comments`, { content, visibility });
export const sendTicketMessage = (ticketId, content) =>
    api.post(`/tickets/${ticketId}/messages`, { content });
export const closeTicket = (ticketId, resolutionReason) =>
    api.post(`/tickets/${ticketId}/close`, { resolution_reason: resolutionReason });

// === Knowledge Base ===
export const listDocuments = (params = {}) => api.get('/knowledge-base/documents', { params });
export const getDocument = (documentId) => api.get(`/knowledge-base/documents/${documentId}`);
export const addDocument = (data) => {
    const form = new FormData();
    Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') form.append(key, value);
    });
    return api.post('/knowledge-base/documents', form);
};
export const updateDocument = (documentId, data) =>
    api.patch(`/knowledge-base/documents/${documentId}`, data);
export const replaceDocumentFile = (documentId, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.put(`/knowledge-base/documents/${documentId}/file`, form);
};
export const deleteDocument = (documentId) => api.delete(`/knowledge-base/documents/${documentId}`);
export const reindexKnowledge = (category = null) => api.post('/knowledge-base/reindex', { category });

// === Skills ===
export const listSkills = (params = {}) => api.get('/knowledge-base/skills', { params });
export const getSkill = (skillId) => api.get(`/knowledge-base/skills/${skillId}`);
export const createSkill = (data) => api.post('/knowledge-base/skills', data);
export const updateSkill = (skillId, data) => api.patch(`/knowledge-base/skills/${skillId}`, data);
export const activateSkill = (skillId) => api.post(`/knowledge-base/skills/${skillId}/activate`);
export const deactivateSkill = (skillId) => api.post(`/knowledge-base/skills/${skillId}/deactivate`);
export const archiveSkill = (skillId) => api.post(`/knowledge-base/skills/${skillId}/archive`);
export const reindexSkills = () => api.post('/knowledge-base/skills/reindex');
export const testSkillMatch = (data) => api.post('/knowledge-base/skills/test-match', data);

// === Work Orders ===
export const listWorkOrders = (params = {}) => api.get('/technician-ops/work-orders', { params });
export const getWorkOrder = (workOrderId) => api.get(`/technician-ops/work-orders/${workOrderId}`);
export const runWorkOrderDiagnostics = (workOrderId) =>
    api.post(`/technician-ops/work-orders/${workOrderId}/diagnostics/run`);
export const createWorkOrder = (data) => api.post('/technician-ops/work-orders', data);
export const takeWorkOrder = (workOrderId, note = null) =>
    api.post(`/technician-ops/work-orders/${workOrderId}/take`, { note });
export const addWorkOrderNote = (workOrderId, note) =>
    api.post(`/technician-ops/work-orders/${workOrderId}/notes`, { note });
export const completeWorkOrder = (workOrderId, completionSummary) =>
    api.post(`/technician-ops/work-orders/${workOrderId}/complete`, { completion_summary: completionSummary });
export const cancelWorkOrder = (workOrderId, cancelReason) =>
    api.post(`/technician-ops/work-orders/${workOrderId}/cancel`, { cancel_reason: cancelReason });

export default api;
