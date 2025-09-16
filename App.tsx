import React, { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { AuthView } from './components/Auth';
import { Layout } from './components/Layout';
import { Dashboard } from './features/Dashboard';
import { Nutrition } from './features/Nutrition';
import { Workout } from './features/Workout';
import { Cardio } from './features/Cardio';
import { Analysis } from './features/Analysis';
import { NAV_ITEMS } from './constants';
import type { NavItemType } from './constants';
import type { User } from './types';

const App: React.FC = () => {
  const { authState, login, logout, signup, createUser, changePassword, getAllUsers } = useAuth();
  const [activePage, setActivePage] = useState<NavItemType>('Dashboard');
  const [allUsers, setAllUsers] = useState<User[]>([]);

  React.useEffect(() => {
    if (authState.status === 'LOGGED_IN' && authState.currentUser.isAdmin) {
        getAllUsers().then(setAllUsers);
    }
  }, [authState.status, getAllUsers]);


  if (authState.status === 'LOGGED_OUT') {
    return <AuthView mode="LOGIN" login={login} signup={signup} />;
  }

  if (authState.status === 'FORCE_PASSWORD_CHANGE') {
    return <AuthView mode="CHANGE_PASSWORD" changePassword={changePassword} currentUser={authState.currentUser} />;
  }

  if (authState.status === 'LOGGED_IN') {
    const renderContent = () => {
      switch (activePage) {
        case 'Dashboard':
          return <Dashboard currentUser={authState.currentUser} />;
        case 'Nutrição':
          return <Nutrition currentUser={authState.currentUser} />;
        case 'Treino':
          return <Workout currentUser={authState.currentUser} />;
        case 'Cardio':
          return <Cardio currentUser={authState.currentUser} />;
        case 'Progresso':
          return <Analysis 
                    currentUser={authState.currentUser} 
                    allUsers={allUsers} 
                    createUser={async (username, password) => {
                        const result = await createUser(username, password);
                        if (result.success) {
                            getAllUsers().then(setAllUsers);
                            return true;
                        }
                        // Optionally, you could show an error to the admin here based on result.error
                        return false;
                    }} 
                 />;
        default:
          return <Dashboard currentUser={authState.currentUser} />;
      }
    };
    
    return (
      <Layout 
        currentUser={authState.currentUser} 
        logout={logout}
        activePage={activePage}
        setActivePage={setActivePage}
      >
        {renderContent()}
      </Layout>
    );
  }

  return <div className="flex items-center justify-center h-screen bg-background text-text-primary">Carregando...</div>;
};

export default App;
