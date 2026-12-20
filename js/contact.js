/**
 * Contact Form Controller (Formspree Integration)
 * -------------------------------------------------------------------------
 * To activate live email delivery:
 * 1. Create a free form at https://formspree.io/
 * 2. Copy your endpoint URL (e.g., https://formspree.io/f/xabcdefg)
 * 3. Paste it into the `action` attribute of #contact-form in contact.html
 */
(function () {
  'use strict';

  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('contact-submit');
  const statusEl = document.getElementById('form-status');

  if (!form || !submitBtn || !statusEl) return;

  function showStatus(message) {
    statusEl.textContent = message;
    statusEl.classList.add('is-visible');
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const actionUrl = form.getAttribute('action') || '';
    const isPlaceholder = !actionUrl || actionUrl.includes('YOUR_FORMSPREE_ID');

    if (isPlaceholder) {
      showStatus(
        'Form is ready! To receive live submissions, replace YOUR_FORMSPREE_ID in contact.html with your Formspree form ID.'
      );
      return;
    }

    const originalLabel = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'SENDING...';
    statusEl.classList.remove('is-visible');
    statusEl.textContent = '';

    try {
      const formData = new FormData(form);
      const response = await fetch(actionUrl, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      });

      if (response.ok) {
        form.reset();
        showStatus('Message sent—thanks for reaching out. I will get back to you soon.');
      } else {
        const data = await response.json().catch(() => ({}));
        const errorMsg =
          data && Array.isArray(data.errors) && data.errors.length
            ? data.errors.map((err) => err.message).join(' ')
            : 'Something went wrong while sending your message. Please try again.';
        showStatus(errorMsg);
      }
    } catch (_error) {
      showStatus('Network error—please check your connection and try again.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
})();
