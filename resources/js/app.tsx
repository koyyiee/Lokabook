import '../css/app.css';
import './bootstrap';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import type { BeforeInstallPromptEvent } from './hooks/usePwaInstall';

if (typeof window !== 'undefined') {
    window.addEventListener('beforeinstallprompt', (event) => {
        event.preventDefault();
        window.__lokaDeferredPrompt = event as BeforeInstallPromptEvent;
        window.dispatchEvent(new Event('lokabook:pwa-ready'));
    });

    window.addEventListener('appinstalled', () => {
        window.__lokaDeferredPrompt = null;
        window.dispatchEvent(new Event('lokabook:pwa-installed'));
    });

    if ('serviceWorker' in navigator && window.isSecureContext) {
        window.addEventListener('load', () => {
            navigator.serviceWorker
                .register('/sw.js', { scope: '/' })
                .catch(() => {
                    // Ignore SW registration failure on unsupported/blocked contexts
                });
        });
    }
}

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/*.tsx'),
        ),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(<App {...props} />);
    },
    progress: {
        color: '#4B5563',
    },
});
