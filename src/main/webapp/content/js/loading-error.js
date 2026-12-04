/* global document, window */
// Shows the error message when the application takes more than 4 seconds to load.
window.addEventListener('load', () => {
  setTimeout(() => {
    const errorElement = document.getElementById('jhipster-error');
    if (errorElement?.style) {
      errorElement.style.display = 'block';
    }
  }, 4000);
});
