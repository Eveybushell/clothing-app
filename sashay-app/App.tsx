import { useState } from 'react';
import LoginScreen from './pages/LoginScreen';
import ClosetScreen from './pages/ClosetScreen';
import { Customer } from './lib/supabase';
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() {
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null);

  const handleLogout = () => {
    setCurrentCustomer(null);
  };

  return (
    <SafeAreaProvider>
      {!currentCustomer ? (
        <LoginScreen onLoginSuccess={(customer) => setCurrentCustomer(customer)} />
      ) : (
        <ClosetScreen customer={currentCustomer} onLogout={handleLogout} />
      )}
    </SafeAreaProvider>
  );
}