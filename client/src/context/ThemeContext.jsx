import React, { createContext, useState, useEffect, useContext } from 'react';

const ThemeContext = createContext();

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('chat-theme');
    return saved || 'light';
  });

  // useEffect(() => {
  //   localStorage.setItem('chat-theme', theme);
  //   const root = document.documentElement;
  //   if (theme === 'dark') {
  //     root.classList.add('dark');
  //     root.classList.remove('light');
  //   } else {
  //     root.classList.add('light');
  //     root.classList.remove('dark');
  //   }
  // }, [theme]);

useEffect(() => {
  const root = document.documentElement;

  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  localStorage.setItem("chat-theme", theme);
}, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};
