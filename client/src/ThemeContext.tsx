import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';
export type AppRoomStyle = 'sweet' | 'gamer';

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  curtainClosed: boolean;
  toggleCurtain: () => void;
  roomStyle: AppRoomStyle;
  setRoomStyle: (style: AppRoomStyle) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const THEME_KEY = 'pollipop_theme';
const CURTAIN_KEY = 'pollipop_curtain';
const ROOM_STYLE_KEY = 'pollipop_room_style';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore storage errors
    }
    return 'light';
  });

  const [curtainClosed, setCurtainClosed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CURTAIN_KEY) === 'closed';
    } catch {
      return false;
    }
  });

  const [roomStyle, setRoomStyleState] = useState<AppRoomStyle>(() => {
    try {
      const saved = window.localStorage.getItem(ROOM_STYLE_KEY);
      if (saved === 'gamer' || saved === 'sweet') return saved;
    } catch {
      // ignore
    }
    return 'sweet';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-room-style', roomStyle);
    try {
      window.localStorage.setItem(ROOM_STYLE_KEY, roomStyle);
    } catch {
      // ignore
    }
  }, [roomStyle]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURTAIN_KEY, curtainClosed ? 'closed' : 'open');
    } catch {
      // ignore
    }
  }, [curtainClosed]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const toggleCurtain = () => setCurtainClosed((prev) => !prev);
  const setRoomStyle = (style: AppRoomStyle) => setRoomStyleState(style);

  return (
    <ThemeContext.Provider
      value={{ theme, toggleTheme, curtainClosed, toggleCurtain, roomStyle, setRoomStyle }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
