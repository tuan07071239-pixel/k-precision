/* Contact / RFQ form: sends each inquiry by email through Web3Forms (https://web3forms.com).
 *
 * SETUP: create a free access key at https://web3forms.com with consumable@k-precision.net,
 * then paste it below. The key is meant to sit in public website code: it only lets
 * this form send email to that one inbox.
 */
const KP_CONTACT_CONFIG = {
  accessKey: 'YOUR_WEB3FORMS_ACCESS_KEY',
  endpoint: 'https://api.web3forms.com/submit',
  inbox: 'consumable@k-precision.net'
};

(function () {
  const form = document.getElementById('consultationForm');
  if (!form) return;

  const statusBox = document.getElementById('contactFormStatus');
  const submitBtn = form.querySelector('button[type="submit"]');

  function t(key, fallback) {
    const lang = localStorage.getItem('kp-lang') || 'en';
    const dict = window.KP_TRANSLATIONS || {};
    return (dict[lang] && dict[lang][key]) || (dict.en && dict.en[key]) || fallback;
  }

  // Remember what is shown so it can be re-translated when the visitor switches language
  let lastStatus = null;

  function showStatus(type, html, render) {
    if (!statusBox) return;
    lastStatus = render ? { type: type, render: render } : null;
    statusBox.className = 'contact-form-status contact-form-status-' + type;
    statusBox.innerHTML = html;
    statusBox.hidden = false;
    statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function value(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  function errorMessage() {
    const mail = '<a href="mailto:' + KP_CONTACT_CONFIG.inbox + '">' + KP_CONTACT_CONFIG.inbox + '</a>';
    return t('contact.form.error', 'Sorry, your request could not be sent. Please email us directly at {email}.')
      .replace('{email}', mail);
  }

  function successMessage() {
    return t('contact.form.success',
      'Thank you. Your request has been sent to K-Precision. We will reply within 24 business hours.');
  }

  window.addEventListener('kp-language-change', () => {
    if (lastStatus && statusBox && !statusBox.hidden) statusBox.innerHTML = lastStatus.render();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    if (!KP_CONTACT_CONFIG.accessKey || KP_CONTACT_CONFIG.accessKey.indexOf('YOUR_') === 0) {
      console.error('Contact form: Web3Forms access key is not set in assets/js/contact-form.js');
      showStatus('error', errorMessage(), errorMessage);
      return;
    }

    const interestEl = document.getElementById('contactInterest');
    const interest = interestEl && interestEl.selectedIndex > 0
      ? interestEl.options[interestEl.selectedIndex].text.trim()
      : '';
    const company = value('contactCompany');
    const name = value('contactName');

    const payload = {
      access_key: KP_CONTACT_CONFIG.accessKey,
      subject: 'New RFQ from website: ' + company + ' (' + name + ')',
      from_name: 'K-Precision Website',
      botcheck: form.querySelector('[name="botcheck"]') ? form.querySelector('[name="botcheck"]').checked : false,
      'Name': name,
      'Company': company,
      'email': value('contactEmail'),
      'Phone': value('contactPhone'),
      'Area of interest': interest,
      'Workpiece material & machine': value('contactWorkpiece'),
      'Specifications / quantities': value('contactDetails'),
      'Page language': (localStorage.getItem('kp-lang') || 'en').toUpperCase()
    };

    const originalLabel = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = t('contact.form.sending', 'Sending...');
    }
    if (statusBox) statusBox.hidden = true;

    try {
      const res = await fetch(KP_CONTACT_CONFIG.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.message || ('HTTP ' + res.status));

      form.reset();
      showStatus('success', successMessage(), successMessage);
    } catch (err) {
      console.error('Contact form submission failed:', err);
      showStatus('error', errorMessage(), errorMessage);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = t('contact.form.submit', originalLabel);
      }
    }
  });
})();
