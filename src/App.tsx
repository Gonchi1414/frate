import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppThemeProvider } from '@/theme/ThemeContext';
import { AuthProvider } from '@/modules/auth';
import { AppRouter } from '@/routes/AppRouter';

const clienteQuery = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 2,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={clienteQuery}>
      <AppThemeProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </AppThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
