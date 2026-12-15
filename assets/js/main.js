/* RMK Commercial Ltd: mobile menu, smooth scrolling, legal dialogs, copy address */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  /* Current year in the footer */
  var year = String(new Date().getFullYear());
  Array.prototype.forEach.call(document.querySelectorAll('[data-year]'), function (el) {
    el.textContent = year;
  });

  /* Mobile menu */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('hidden', !open);
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  function menuIsOpen() {
    return toggle && toggle.getAttribute('aria-expanded') === 'true';
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(!menuIsOpen());
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuIsOpen()) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 768 && menuIsOpen()) setMenu(false);
    });
  }

  /* Smooth scrolling for in-page links */
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (link) {
    link.addEventListener('click', function (event) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      if (menuIsOpen()) setMenu(false);

      target.scrollIntoView({
        behavior: reduceMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });

      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', '#' + id);
      }

      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      try {
        target.focus({ preventScroll: true });
      } catch (err) {
        target.focus();
      }
    });
  });

  /* Legal dialogs (Privacy Policy, Terms of Service) */
  var lastOpener = null;

  function openDialog(dialog, opener) {
    if (!dialog) return;
    lastOpener = opener || null;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.documentElement.classList.add('dialog-open');
    var closeBtn = dialog.querySelector('.legal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      afterClose();
    }
  }

  function afterClose() {
    document.documentElement.classList.remove('dialog-open');
    if (lastOpener) {
      lastOpener.focus();
      lastOpener = null;
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-open-dialog]'), function (btn) {
    btn.addEventListener('click', function () {
      openDialog(document.getElementById(btn.getAttribute('data-open-dialog')), btn);
    });
  });

  Array.prototype.forEach.call(document.querySelectorAll('dialog'), function (dialog) {
    Array.prototype.forEach.call(dialog.querySelectorAll('[data-close-dialog]'), function (btn) {
      btn.addEventListener('click', function () {
        closeDialog(dialog);
      });
    });

    /* Click on the dimmed backdrop closes the dialog */
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog(dialog);
    });

    /* Esc closes natively; this restores focus and page scrolling */
    dialog.addEventListener('close', afterClose);

    /* Fallback Esc handling for browsers without native dialog support */
    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && typeof dialog.showModal !== 'function') {
        closeDialog(dialog);
      }
    });
  });

  /* Copy the postal address */
  var copyBtn = document.getElementById('copy-address');
  var copyStatus = document.getElementById('copy-status');

  function showStatus(message) {
    if (!copyStatus) return;
    copyStatus.textContent = '';
    window.setTimeout(function () {
      copyStatus.textContent = message;
    }, 50);
  }

  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy-text') || '';
      var success = 'Address copied to your clipboard.';
      var failure = 'Copying is not available in this browser. Please select the address and copy it.';

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () {
          showStatus(success);
        }, function () {
          showStatus(fallbackCopy(text) ? success : failure);
        });
      } else {
        showStatus(fallbackCopy(text) ? success : failure);
      }
    });
  }
})();
