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

  // All three languages go in; CSS shows the one the visitor picked, also after a switch
  const text = (en, ko, vi) =>
    '<span class="t-en" lang="en">' + en + '</span><span class="t-ko" lang="ko">' + ko + '</span><span class="t-vi" lang="vi">' + vi + '</span>';
  const mail = '<a href="mailto:' + KP_CONTACT_CONFIG.inbox + '">' + KP_CONTACT_CONFIG.inbox + '</a>';
  const MESSAGES = {
    sending: text('Sending...', '전송 중...', 'Đang gửi...'),
    success: text(
      'Thank you. Your request has been sent to K-Precision. We will reply within 24 business hours.',
      '감사합니다. 문의가 K-Precision에 전달되었습니다. 영업일 기준 24시간 이내에 회신드리겠습니다.',
      'Cảm ơn bạn. Yêu cầu đã được gửi đến K-Precision. Chúng tôi sẽ phản hồi trong vòng 24 giờ làm việc.'),
    error: text(
      'Sorry, your request could not be sent. Please email us directly at ' + mail + '.',
      '죄송합니다. 문의를 전송하지 못했습니다. ' + mail + '(으)로 직접 이메일을 보내 주십시오.',
      'Rất tiếc, chưa gửi được yêu cầu. Vui lòng gửi email trực tiếp đến ' + mail + '.')
  };

  function showStatus(type) {
    if (!statusBox) return;
    statusBox.className = 'form-status form-status-' + type;
    statusBox.innerHTML = MESSAGES[type];
    statusBox.hidden = false;
    statusBox.scrollIntoView({ block: 'nearest' });
  }

  function value(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  // Product links open this page as contact.html?product=cutting: preselect that product
  const interestSelect = document.getElementById('contactInterest');
  const product = new URLSearchParams(location.search).get('product');
  if (interestSelect && [...interestSelect.options].some((o) => o.value && o.value === product)) {
    interestSelect.value = product;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    if (!KP_CONTACT_CONFIG.accessKey || KP_CONTACT_CONFIG.accessKey.indexOf('YOUR_') === 0) {
      console.error('Contact form: Web3Forms access key is not set in assets/js/contact-form.js');
      showStatus('error');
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
      'Area of interest': interest,
      'Workpiece material & machine': value('contactWorkpiece'),
      'Specifications / quantities': value('contactDetails'),
      'Page language': document.documentElement.lang.toUpperCase()
    };

    const originalLabel = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = MESSAGES.sending;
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
      showStatus('success');
    } catch (err) {
      console.error('Contact form submission failed:', err);
      showStatus('error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalLabel;
      }
    }
  });
})();
