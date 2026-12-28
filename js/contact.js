(function () {
  'use strict';

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) {
      return;
    }

    var summary = document.getElementById('form-error-summary');
    var summaryList = summary ? summary.querySelector('ul') : null;
    var successPanel = document.getElementById('form-success');
    var successText = document.getElementById('success-message-text');
    var mailtoLink = document.getElementById('send-via-email-link');
    var writeAnotherBtn = document.getElementById('write-another-btn');
    var submitBtn = form.querySelector('button[type="submit"]');
    var submitLabel = submitBtn ? submitBtn.innerHTML : '';

    var motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    var activeErrors = new Map();
    var submittedOnce = false;

    var fields = [
      {
        id: 'contact-name',
        validate: function (value) {
          if (!value) {
            return 'Enter your full name.';
          }
          if (value.length < 2) {
            return 'Enter a full name with at least 2 characters.';
          }
          return '';
        }
      },
      {
        id: 'contact-email',
        validate: function (value) {
          if (!value) {
            return 'Enter your email address.';
          }
          if (!EMAIL_PATTERN.test(value)) {
            return 'Enter a valid email address in the format name@example.com.';
          }
          return '';
        }
      },
      {
        id: 'contact-phone',
        validate: function (value) {
          if (!value) {
            return '';
          }
          var digits = value.replace(/[\s\-()+.]/g, '');
          if (!/^\d{7,15}$/.test(digits)) {
            return 'Enter a valid phone number using 7 to 15 digits (spaces and dashes are fine), or leave this field blank.';
          }
          return '';
        }
      },
      {
        id: 'contact-subject',
        validate: function (value) {
          if (!value) {
            return 'Choose a subject from the list.';
          }
          return '';
        }
      },
      {
        id: 'contact-message',
        validate: function (value) {
          if (!value) {
            return 'Enter a message.';
          }
          if (value.length < 20) {
            return 'Enter a message of at least 20 characters so your request is clear.';
          }
          return '';
        }
      }
    ];

    function getInput(field) {
      return document.getElementById(field.id);
    }

    function getErrorEl(field) {
      return document.getElementById(field.id + '-error');
    }

    function renderSummary() {
      if (!summary || !summaryList) {
        return;
      }
      summaryList.textContent = '';

      if (activeErrors.size === 0) {
        summary.hidden = true;
        return;
      }

      summary.hidden = false;
      fields.forEach(function (field) {
        if (!activeErrors.has(field.id)) {
          return;
        }
        var li = document.createElement('li');
        var link = document.createElement('a');
        link.href = '#' + field.id;
        link.textContent = activeErrors.get(field.id);
        link.addEventListener('click', function (event) {
          event.preventDefault();
          var input = getInput(field);
          if (input) {
            input.focus({ preventScroll: true });
            input.scrollIntoView({
              block: 'center',
              behavior: motionQuery.matches ? 'auto' : 'smooth'
            });
          }
        });
        li.appendChild(link);
        summaryList.appendChild(li);
      });
    }

    function setFieldState(field, message) {
      var input = getInput(field);
      var errorEl = getErrorEl(field);
      if (!input || !errorEl) {
        return;
      }

      if (message) {
        input.setAttribute('aria-invalid', 'true');
        errorEl.textContent = message;
        activeErrors.set(field.id, message);
      } else {
        input.removeAttribute('aria-invalid');
        errorEl.textContent = '';
        activeErrors.delete(field.id);
      }

      if (summary && !summary.hidden) {
        renderSummary();
      }
    }

    function validateField(field, forceEmpty) {
      var input = getInput(field);
      if (!input) {
        return '';
      }
      var value = input.value.trim();
      if (!value && !forceEmpty && input.getAttribute('aria-invalid') !== 'true') {
        return '';
      }
      var message = field.validate(value);
      setFieldState(field, message);
      return message;
    }

    fields.forEach(function (field) {
      var input = getInput(field);
      if (!input) {
        return;
      }

      input.addEventListener('blur', function () {
        if (input.value.trim() !== '' || input.getAttribute('aria-invalid') === 'true' || submittedOnce) {
          validateField(field, true);
        }
      });

      var eventName = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(eventName, function () {
        if (input.getAttribute('aria-invalid') === 'true' || activeErrors.has(field.id)) {
          validateField(field, true);
        } else if (submittedOnce) {
          validateField(field, true);
        }
      });
    });

    function buildMailtoUrl(data) {
      var recipient = form.getAttribute('data-recipient') || 'ramzantayyaba64@gmail.com';
      var subjectLabel = data.subjectLabel || data.subject;
      var subjectLine = 'Website inquiry: ' + subjectLabel;
      var lines = [
        'Hello Tayyaba,',
        '',
        data.message,
        '',
        '— — —',
        'Name: ' + data.name,
        'Email: ' + data.email
      ];
      if (data.phone) {
        lines.push('Phone: ' + data.phone);
      }
      lines.push('Subject: ' + subjectLabel);

      return 'mailto:' + recipient +
        '?subject=' + encodeURIComponent(subjectLine) +
        '&body=' + encodeURIComponent(lines.join('\r\n'));
    }

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      submittedOnce = true;

      var errors = [];
      fields.forEach(function (field) {
        var message = field.validate(getInput(field).value.trim());
        setFieldState(field, message);
        if (message) {
          errors.push(message);
        }
      });

      if (errors.length > 0) {
        renderSummary();
        if (summary && !summary.hidden) {
          summary.focus({ preventScroll: true });
          summary.scrollIntoView({
            block: 'center',
            behavior: motionQuery.matches ? 'auto' : 'smooth'
          });
        }
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.textContent = 'Validating details…';
      }

      var snapshot = {
        name: document.getElementById('contact-name').value.trim(),
        email: document.getElementById('contact-email').value.trim(),
        phone: document.getElementById('contact-phone').value.trim(),
        subject: document.getElementById('contact-subject').value,
        subjectLabel: document.getElementById('contact-subject').options[document.getElementById('contact-subject').selectedIndex].text,
        message: document.getElementById('contact-message').value.trim()
      };

      window.setTimeout(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.removeAttribute('aria-busy');
          submitBtn.innerHTML = submitLabel;
        }

        if (mailtoLink) {
          mailtoLink.href = buildMailtoUrl(snapshot);
        }

        form.hidden = true;
        if (summary) {
          summary.hidden = true;
        }
        if (successPanel) {
          successPanel.hidden = false;
          if (successText) {
            successText.textContent = 'Thank you, ' + snapshot.name + '. Your details have been checked and are ready. Nothing was uploaded to a server — select “Open email app to send” below to deliver your message directly to ' + (form.getAttribute('data-recipient') || 'ramzantayyaba64@gmail.com') + '.';
          }
          successPanel.focus({ preventScroll: true });
          successPanel.scrollIntoView({
            block: 'center',
            behavior: motionQuery.matches ? 'auto' : 'smooth'
          });
        }
      }, 600);
    });

    if (writeAnotherBtn) {
      writeAnotherBtn.addEventListener('click', function () {
        form.reset();
        activeErrors.clear();
        fields.forEach(function (field) {
          var input = getInput(field);
          var errorEl = getErrorEl(field);
          if (input) {
            input.removeAttribute('aria-invalid');
          }
          if (errorEl) {
            errorEl.textContent = '';
          }
        });
        submittedOnce = false;
        if (summary) {
          summary.hidden = true;
        }
        if (successPanel) {
          successPanel.hidden = true;
        }
        form.hidden = false;
        var firstInput = getInput(fields[0]);
        if (firstInput) {
          firstInput.focus();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initContactForm);
  } else {
    initContactForm();
  }
})();
