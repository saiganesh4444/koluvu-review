try {
  document.documentElement.dataset.theme =
    localStorage.getItem('koluvu.review.theme') ||
    (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
} catch {}
