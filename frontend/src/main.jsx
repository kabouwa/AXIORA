import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import '@/styles/global.css';
import '@/styles/bootstrap.css';

createRoot(document.getElementById('app') ?? document.body).render(
    <App />
);