'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  prompt(): Promise<void>;
}

export type InstallPlatformKind =
  | 'installed'
  | 'prompt_ready'
  | 'in_app_ios'
  | 'in_app_android'
  | 'ios_safari'
  | 'ios_other'
  | 'android_manual'
  | 'desktop_manual';

export interface PwaInstallState {
  platformKind: InstallPlatformKind;
  platformLabel: string;
  isStandalone: boolean;
  isKakaoInApp: boolean;
  canPromptNative: boolean;
  openExternalBrowser: () => boolean;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
}

const PwaInstallContext = createContext<PwaInstallState | null>(null);

function detectBasePlatform(): {
  isStandalone: boolean;
  isIos: boolean;
  isAndroid: boolean;
  isInApp: boolean;
  isKakaoInApp: boolean;
  isSafari: boolean;
} {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      isStandalone: false,
      isIos: false,
      isAndroid: false,
      isInApp: false,
      isKakaoInApp: false,
      isSafari: false,
    };
  }

  const ua = navigator.userAgent || '';
  const navWithStandalone = navigator as Navigator & { standalone?: boolean };
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    navWithStandalone.standalone === true;

  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const isKakaoInApp = /KAKAOTALK/i.test(ua);
  const isInApp =
    isKakaoInApp || /NAVER|Instagram|FBAN|FBAV|Line|Snapchat|DaumApps/i.test(ua);
  const isSafari =
    isIos && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(ua) && !isInApp;

  return { isStandalone, isIos, isAndroid, isInApp, isKakaoInApp, isSafari };
}

export function PwaInstallProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installedNow, setInstalledNow] = useState(false);
  const [env, setEnv] = useState(() => ({
    isStandalone: false,
    isIos: false,
    isAndroid: false,
    isInApp: false,
    isKakaoInApp: false,
    isSafari: false,
  }));

  useEffect(() => {
    setEnv(detectBasePlatform());

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalledNow(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    if (!deferredPrompt) return 'unavailable';
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      }
      return choice.outcome;
    } catch {
      return 'unavailable';
    }
  }, [deferredPrompt]);

  const openExternalBrowser = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    const targetUrl = window.location.href;

    if (env.isKakaoInApp) {
      window.location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(targetUrl)}`;
      return true;
    }

    if (env.isAndroid && env.isInApp) {
      const scheme = window.location.protocol.replace(':', '') || 'https';
      const stripped = targetUrl.replace(/^https?:\/\//i, '');
      window.location.href = `intent://${stripped}#Intent;scheme=${scheme};package=com.android.chrome;end`;
      return true;
    }

    return false;
  }, [env.isAndroid, env.isInApp, env.isKakaoInApp]);

  const value = useMemo<PwaInstallState>(() => {
    const isStandalone = env.isStandalone || installedNow;
    const canPromptNative = !isStandalone && deferredPrompt !== null;

    let platformKind: InstallPlatformKind = 'desktop_manual';
    let platformLabel = 'PC 브라우저';

    if (isStandalone) {
      platformKind = 'installed';
      platformLabel = '홈 화면 앱으로 실행 중';
    } else if (canPromptNative) {
      platformKind = 'prompt_ready';
      platformLabel = env.isAndroid ? 'Android · 원터치 설치 지원' : '원터치 앱 설치 지원';
    } else if (env.isInApp && env.isIos) {
      platformKind = 'in_app_ios';
      platformLabel = env.isKakaoInApp ? '카카오톡 인앱 (iPhone)' : 'iPhone 인앱 브라우저';
    } else if (env.isInApp && env.isAndroid) {
      platformKind = 'in_app_android';
      platformLabel = env.isKakaoInApp ? '카카오톡 인앱 (Android)' : 'Android 인앱 브라우저';
    } else if (env.isSafari) {
      platformKind = 'ios_safari';
      platformLabel = 'iPhone · Safari';
    } else if (env.isIos) {
      platformKind = 'ios_other';
      platformLabel = 'iPhone 브라우저';
    } else if (env.isAndroid) {
      platformKind = 'android_manual';
      platformLabel = 'Android 브라우저';
    }

    return {
      platformKind,
      platformLabel,
      isStandalone,
      isKakaoInApp: env.isKakaoInApp,
      canPromptNative,
      openExternalBrowser,
      promptInstall,
    };
  }, [deferredPrompt, env, installedNow, openExternalBrowser, promptInstall]);

  return <PwaInstallContext.Provider value={value}>{children}</PwaInstallContext.Provider>;
}

export function usePwaInstall(): PwaInstallState {
  const ctx = useContext(PwaInstallContext);
  if (!ctx) {
    throw new Error('usePwaInstall must be used within PwaInstallProvider');
  }
  return ctx;
}
