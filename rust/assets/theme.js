try {
  document.documentElement.dataset.theme =
    localStorage.getItem('koluvu.theme') ||
    (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
} catch {}
