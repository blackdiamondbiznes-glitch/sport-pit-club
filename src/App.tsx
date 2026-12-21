import React, { useEffect } from 'react';
import { AppProvider, useApp } from './store/AppContext';
import { RoleBar } from './components/layout/RoleBar';
import { CustomerView } from './components/customer/CustomerView';
import { BranchAdminView } from './components/branch/BranchAdminView';
import { OwnerView } from './components/owner/OwnerView';
import { ToastContainer } from './components/common/Toast';

const Shell: React.FC = () => {
  const { state } = useApp();

  useEffect(() => {
    document.documentElement.lang = state.language;
  }, [state.language]);

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#111315] flex flex-col">
      <RoleBar />
      <div className="flex-1">
        {state.role === 'customer' && <CustomerView />}
        {state.role === 'branch_admin' && <BranchAdminView />}
        {state.role === 'owner' && <OwnerView />}
      </div>
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
