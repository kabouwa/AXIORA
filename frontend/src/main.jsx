import { createRoot } from 'react-dom/client'
import App from '@/app/App'

// Fonts 
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
// Bootstrap
import 'bootstrap/dist/css/bootstrap.min.css';
// Global styles
import '@/styles/globals.css';
// Bootstrap customization
import '@/styles/bootstrap/index.css';

createRoot(document.getElementById('app') ?? document.body).render(
    <App />
);