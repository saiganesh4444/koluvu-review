if (new URLSearchParams(location.search).get('payment') === 'return') {
  const form = document.querySelector('[data-billing]');
  form.requestSubmit(form.querySelector('[value=sync]'));
}
