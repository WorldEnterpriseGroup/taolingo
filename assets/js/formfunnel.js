/*
 * Tao Lingo inquiry form -> formfunnel (reCAPTCHA v3 gate) -> TLI_Interest.
 *
 * The compiled Angular bundle renders form#register (home page modal and
 * /requestmodal). Its own handler posted straight to a Logic App URL with no
 * bot check. This listener runs in the capture phase on document, so it sees
 * the submit before the bundle's jQuery and Angular handlers and stops them.
 *
 * Contract (tao-ninja/formfunnel): POST application/x-www-form-urlencoded to
 * /api/form with every form field plus token (reCAPTCHA v3) and formType.
 * 200 "Human" means accepted; 400 means the token failed or scored too low.
 */
(function () {
  'use strict';

  var ENDPOINT = 'https://door.taolearning.org/api/form';
  var SITE_KEY = '6LcHIYcUAAAAAPnqH0iBwnDeFma0mWAMJKJHAoEO';
  var FORM_TYPE = 'inquiry';
  var ACTION = 'taolingo_inquiry';

  function loadRecaptcha() {
    if (document.querySelector('script[data-formfunnel-recaptcha]')) return;
    var s = document.createElement('script');
    s.src = 'https://www.google.com/recaptcha/api.js?render=' + SITE_KEY;
    s.async = true;
    s.defer = true;
    s.setAttribute('data-formfunnel-recaptcha', '');
    document.head.appendChild(s);
  }

  function getToken() {
    return new Promise(function (resolve, reject) {
      var waited = 0;
      (function wait() {
        if (window.grecaptcha && typeof window.grecaptcha.execute === 'function') {
          window.grecaptcha.ready(function () {
            window.grecaptcha.execute(SITE_KEY, { action: ACTION }).then(resolve, reject);
          });
        } else if ((waited += 100) > 10000) {
          reject(new Error('reCAPTCHA did not load'));
        } else {
          setTimeout(wait, 100);
        }
      })();
    });
  }

  function notify(ok, detail) {
    var title = ok ? '<strong>Submission Successful</strong>' : '<strong>Something went wrong</strong>';
    var html = ok
      ? 'We received your request. A representative will get in touch soon!'
      : 'We could not send your request. Please try again in a moment, or email us. ' + (detail || '');
    if (typeof window.Swal === 'function') {
      window.Swal({ title: title, type: ok ? 'success' : 'error', html: html, showCloseButton: true });
    } else {
      window.alert(html);
    }
  }

  function submit(form) {
    if (form.getAttribute('data-formfunnel-busy') === '1') return;
    if (typeof form.reportValidity === 'function' && !form.reportValidity()) return;
    var honeypot = form.querySelector('[name="_gotcha"]');
    if (honeypot && honeypot.value) return;

    loadRecaptcha();
    var button = form.querySelector('[type="submit"]');
    form.setAttribute('data-formfunnel-busy', '1');
    if (button) button.disabled = true;

    getToken()
      .then(function (token) {
        var body = new URLSearchParams(new FormData(form));
        body.set('token', token);
        body.set('formType', FORM_TYPE);
        return fetch(ENDPOINT, { method: 'POST', body: body, mode: 'cors', credentials: 'omit' });
      })
      .then(function (res) {
        if (res.ok) {
          form.reset();
          notify(true);
        } else {
          console.error('formfunnel rejected the submission: HTTP ' + res.status);
          notify(false);
        }
      })
      .catch(function (err) {
        console.error('formfunnel submission failed:', err);
        notify(false);
      })
      .then(function () {
        form.removeAttribute('data-formfunnel-busy');
        if (button) button.disabled = false;
      });
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    if (!form || form.id !== 'register') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    submit(form);
  }, true);

  // reCAPTCHA is only needed when a visitor submits the form, so it is not fetched
  // while the page loads. It starts on the first sign of a visitor (pointer, key,
  // touch, scroll or focus), and submit() also starts it if nothing did yet.
  var WAKE_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'focusin'];
  var WAKE_OPTIONS = { capture: true, passive: true };
  function wake() {
    WAKE_EVENTS.forEach(function (name) {
      window.removeEventListener(name, wake, WAKE_OPTIONS);
    });
    loadRecaptcha();
  }
  WAKE_EVENTS.forEach(function (name) {
    window.addEventListener(name, wake, WAKE_OPTIONS);
  });
})();
