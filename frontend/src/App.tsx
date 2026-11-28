import React from 'react';
import { AuthProvider, useAuth, useRole } from './context/AuthContext';
import { LoginView } from './components/auth/LoginView';
import { RoleBasedLayout } from './components/layout/RoleBasedLayout';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { StudentWorkspace } from './components/workspaces/StudentWorkspace';
import { PlacementOfficerWorkspace } from './components/workspaces/PlacementOfficerWorkspace';
import { MentorWorkspaceRouter } from './components/workspaces/MentorWorkspaceRouter';
import { AdminWorkspace } from './components/workspaces/AdminWorkspace';

const RoleBasedRouter: React.FC = () => {
  const { user, isLoading, currentPath } = useAuth();
  const { roleConfig } = useRole();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 text-sm">
        Restoring authenticated workspace...
      </div>
    );
  }

  if (!user || !roleConfig) {
    return <LoginView />;
  }

  const renderWorkspace = () => {
    if (currentPath.startsWith('/student')) {
      return (
        <ProtectedRoute allowedRoles={['student']}>
          <StudentWorkspace />
        </ProtectedRoute>
      );
    }
    if (currentPath.startsWith('/college')) {
      return (
        <ProtectedRoute allowedRoles={['placement_officer']}>
          <PlacementOfficerWorkspace />
        </ProtectedRoute>
      );
    }
    if (currentPath.startsWith('/mentor')) {
      return (
        <ProtectedRoute allowedRoles={['mentor']}>
          <MentorWorkspaceRouter />
        </ProtectedRoute>
      );
    }
    if (currentPath.startsWith('/admin')) {
      return (
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminWorkspace />
        </ProtectedRoute>
      );
    }

    // Fallback to active role's authorized workspace
    if (user.role === 'placement_officer') return <PlacementOfficerWorkspace />;
    if (user.role === 'mentor') return <MentorWorkspaceRouter />;
    if (user.role === 'admin') return <AdminWorkspace />;
    return <StudentWorkspace />;
  };

  return <RoleBasedLayout>{renderWorkspace()}</RoleBasedLayout>;
};

export function App() {
  return (
    <AuthProvider>
      <RoleBasedRouter />
    </AuthProvider>
  );
}

export default App;
