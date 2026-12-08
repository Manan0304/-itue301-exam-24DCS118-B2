import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [customer, setCustomer] = useState(() => JSON.parse(localStorage.getItem('swiftparcel_customer') || 'null'));
  const [token, setToken] = useState(() => localStorage.getItem('swiftparcel_token') || '');
  const role = customer?.role || '';

  const login = useCallback((nextCustomer, nextToken) => {
    setCustomer(nextCustomer);
    setToken(nextToken);
    localStorage.setItem('swiftparcel_customer', JSON.stringify(nextCustomer));
    localStorage.setItem('swiftparcel_token', nextToken);
  }, []);

  const logout = useCallback(() => {
    setCustomer(null);
    setToken('');
    localStorage.removeItem('swiftparcel_customer');
    localStorage.removeItem('swiftparcel_token');
  }, []);

  const value = useMemo(() => ({ customer, token, role, login, logout }), [customer, token, role, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
