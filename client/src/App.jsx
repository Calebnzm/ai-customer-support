import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import LoginPage from '@/pages/LoginPage';
import SignupPage from '@/pages/SignupPage';
import ChatPage from '@/pages/ChatPage';
import ProfilePage from '@/pages/ProfilePage';
import StaffLayout from '@/components/StaffLayout';
import StaffTicketsPage from '@/pages/staff/StaffTicketsPage';
import KnowledgeBasePage from '@/pages/staff/KnowledgeBasePage';
import SkillsPage from '@/pages/staff/SkillsPage';
import SkillEditorPage from '@/pages/staff/SkillEditorPage';
import WorkOrdersPage from '@/pages/staff/WorkOrdersPage';
import WorkOrderDetailPage from '@/pages/staff/WorkOrderDetailPage';
import NewDocumentPage from '@/pages/staff/NewDocumentPage';
import DocumentDetailPage from '@/pages/staff/DocumentDetailPage';
import DashboardPage from '@/pages/staff/DashboardPage';
import TicketDetailPage from '@/pages/staff/TicketDetailPage';
import { Toaster } from '@/components/ui/sonner';
import ConfirmationCenter from '@/components/ConfirmationCenter';

function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to={user.role === 'customer' ? '/' : '/staff/dashboard'} replace /> : children;
}

function RoleRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) {
    return <Navigate to={user.role === 'customer' ? '/' : '/staff/dashboard'} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
      <Route path="/" element={<RoleRoute roles={['customer']}><ChatPage /></RoleRoute>} />
      <Route path="/profile" element={<RoleRoute roles={['customer']}><ProfilePage /></RoleRoute>} />
      <Route path="/settings" element={<Navigate to="/profile" replace />} />
      <Route path="/staff" element={<RoleRoute roles={['agent', 'admin']}><StaffLayout /></RoleRoute>}>
        <Route index element={<Navigate to="/staff/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="tickets" element={<StaffTicketsPage />} />
        <Route path="tickets/mine" element={<Navigate to="/staff/tickets" replace />} />
        <Route path="tickets/:ticketId" element={<TicketDetailPage />} />
        <Route path="knowledge-base" element={<KnowledgeBasePage />} />
        <Route path="knowledge-base/new" element={<NewDocumentPage />} />
        <Route path="knowledge-base/:documentId" element={<DocumentDetailPage />} />
        <Route path="skills" element={<SkillsPage />} />
        <Route path="skills/new" element={<SkillEditorPage />} />
        <Route path="skills/:skillId" element={<SkillEditorPage />} />
        <Route path="work-orders" element={<WorkOrdersPage />} />
        <Route path="work-orders/mine" element={<Navigate to="/staff/work-orders" replace />} />
        <Route path="work-orders/:workOrderId" element={<WorkOrderDetailPage />} />
        <Route path="profile" element={<ProfilePage staff />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <ConfirmationCenter />
        <Toaster />
      </AuthProvider>
    </BrowserRouter>
  );
}
