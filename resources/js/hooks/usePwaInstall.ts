import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
    readonly platforms: string[];
    readonly userChoice: Promise<{
        outcome: 'accepted' | 'dismissed';
        platform: string;
    }>;
    prompt(): Promise<void>;
}

declare global {
    interface Window {
        __lokaDeferredPrompt?: BeforeInstallPromptEvent | null;
    }
}

export type PwaInstallOutcome =
    | 'accepted'
    | 'dismissed'
    | 'ios'
    | 'manual'
    | 'insecure'
    | 'installed';

function checkIsStandalone(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    const nav = window.navigator as Navigator & { standalone?: boolean };
    return (
        window.matchMedia?.('(display-mode: standalone)').matches === true ||
        nav.standalone === true
    );
}

function checkIsIos(): boolean {
    if (typeof window === 'undefined') {
        return false;
    }
    const ua = window.navigator.userAgent;
    return (
        /(iphone|ipad|ipod)/i.test(ua) ||
        (window.navigator.platform === 'MacIntel' &&
            window.navigator.maxTouchPoints > 1)
    );
}

/**
 * Tracks browser PWA installability and handles native install prompts with device-aware fallbacks.
 */
export function usePwaInstall() {
    const [deferredPrompt, setDeferredPrompt] =
        useState<BeforeInstallPromptEvent | null>(() =>
            typeof window !== 'undefined'
                ? (window.__lokaDeferredPrompt ?? null)
                : null
        );
    const [isInstalled, setIsInstalled] = useState<boolean>(() =>
        checkIsStandalone()
    );
    const [isIos] = useState<boolean>(() => checkIsIos());

    useEffect(() => {
        if (typeof window === 'undefined') {
            return;
        }

        const syncPrompt = () => {
            setDeferredPrompt(window.__lokaDeferredPrompt ?? null);
        };

        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            const promptEvent = event as BeforeInstallPromptEvent;
            window.__lokaDeferredPrompt = promptEvent;
            setDeferredPrompt(promptEvent);
        };

        const handleInstalled = () => {
            window.__lokaDeferredPrompt = null;
            setDeferredPrompt(null);
            setIsInstalled(true);
        };

        window.addEventListener(
            'beforeinstallprompt',
            handleBeforeInstallPrompt
        );
        window.addEventListener('lokabook:pwa-ready', syncPrompt);
        window.addEventListener('appinstalled', handleInstalled);
        window.addEventListener('lokabook:pwa-installed', handleInstalled);

        const mediaQuery = window.matchMedia?.('(display-mode: standalone)');
        const handleDisplayModeChange = (event: MediaQueryListEvent) => {
            if (event.matches) {
                setIsInstalled(true);
            }
        };
        mediaQuery?.addEventListener?.('change', handleDisplayModeChange);

        return () => {
            window.removeEventListener(
                'beforeinstallprompt',
                handleBeforeInstallPrompt
            );
            window.removeEventListener('lokabook:pwa-ready', syncPrompt);
            window.removeEventListener('appinstalled', handleInstalled);
            window.removeEventListener('lokabook:pwa-installed', handleInstalled);
            mediaQuery?.removeEventListener?.(
                'change',
                handleDisplayModeChange
            );
        };
    }, []);

    const installApp = useCallback(async (): Promise<PwaInstallOutcome> => {
        if (isInstalled) {
            return 'installed';
        }

        const promptEvent = deferredPrompt ?? window.__lokaDeferredPrompt;
        if (promptEvent) {
            await promptEvent.prompt();
            const choice = await promptEvent.userChoice;
            window.__lokaDeferredPrompt = null;
            setDeferredPrompt(null);
            if (choice.outcome === 'accepted') {
                setIsInstalled(true);
            }
            return choice.outcome;
        }

        if (typeof window !== 'undefined' && !window.isSecureContext) {
            return 'insecure';
        }

        if (isIos) {
            return 'ios';
        }

        return 'manual';
    }, [deferredPrompt, isInstalled, isIos]);

    return {
        canInstallNatively: Boolean(deferredPrompt),
        isInstalled,
        isIos,
        installApp,
    };
}
