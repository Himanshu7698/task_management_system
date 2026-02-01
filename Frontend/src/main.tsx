import { createRoot } from 'react-dom/client'
import App from './App.tsx';
import '../src/assets/main.css';
import 'bootstrap/dist/css/bootstrap.min.css'
import { Toaster } from 'sonner'
import { QueryClientProvider, QueryClient } from '@tanstack/react-query'
import GlobalLoader from './components/GlobalLoader.tsx';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <GlobalLoader  />
    <App />
    <Toaster richColors position='top-center' />
  </QueryClientProvider>
)
