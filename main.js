(() => {
  'use strict';

  // Mobile navigation toggle
  const navToggle = document.getElementById('navToggle');
  const siteNav = document.getElementById('siteNav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', () => {
      const open = siteNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Deliverable structure inspector tabs (accessible WAI-ARIA tab pattern)
  const tabBtns = [...document.querySelectorAll('[role="tab"][data-tab-target]')];
  if (tabBtns.length) {
    const activateTab = (btn) => {
      const targetId = btn.getAttribute('data-tab-target');
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.setAttribute('aria-selected', active ? 'true' : 'false');
        b.tabIndex = active ? 0 : -1;
        const pid = b.getAttribute('data-tab-target');
        const panel = pid ? document.getElementById(pid) : null;
        if (panel) panel.hidden = !active;
      });
      if (targetId) {
        const activePanel = document.getElementById(targetId);
        if (activePanel) activePanel.hidden = false;
      }
    };
    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => activateTab(btn));
      btn.addEventListener('keydown', (ev) => {
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
          ev.preventDefault();
          const next = tabBtns[(idx + (ev.key === 'ArrowRight' ? 1 : tabBtns.length - 1)) % tabBtns.length];
          activateTab(next);
          next.focus();
        }
      });
    });
  }

  // Scope brief generator & mailto builder
  const form = document.getElementById('scopeBriefForm');
  const copyBtn = document.getElementById('btnCopyBrief');
  const feedback = document.getElementById('formFeedback');

  function showFeedback(msg, isError) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.classList.add('is-visible');
    feedback.classList.toggle('is-err', Boolean(isError));
    feedback.classList.toggle('is-ok', !isError);
  }

  function buildBriefText() {
    const services = [...document.querySelectorAll('input[name="service"]:checked')].map((el) => el.value);
    const company = (document.getElementById('inpCompany')?.value || '').trim();
    const email = (document.getElementById('inpEmail')?.value || '').trim();
    const timeline = (document.getElementById('inpTimeline')?.value || '').trim();
    const scope = (document.getElementById('inpScope')?.value || '').trim();

    if (!services.length) {
      showFeedback('Please select at least one service area before generating a scope inquiry.', true);
      return null;
    }
    if (!company || !email) {
      showFeedback('Please provide your organization name and business email address.', true);
      return null;
    }

    const lines = [
      'Psionova LLC — Security Engagement Inquiry',
      '------------------------------------------',
      `Organization: ${company}`,
      `Contact Email: ${email}`,
      `Requested Services: ${services.join(', ')}`,
      `Target Window: ${timeline || 'Flexible / Next 30 days'}`,
      `Scope & Systems Overview: ${scope || 'To be defined during scoping call'}`,
      '',
      'Note: All testing engagements proceed only after formal SOW and written authorization.',
    ];
    return {
      subject: `Engagement Inquiry: ${services[0]} — ${company}`,
      body: lines.join('\n'),
    };
  }

  if (form) {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const brief = buildBriefText();
      if (!brief) return;
      const mailto = `mailto:contact@psionova.com?subject=${encodeURIComponent(brief.subject)}&body=${encodeURIComponent(brief.body)}`;
      window.location.href = mailto;
      showFeedback('Opening your mail client addressed to contact@psionova.com. You can also copy the structured brief below.', false);
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const brief = buildBriefText();
      if (!brief) return;
      try {
        await navigator.clipboard.writeText(brief.body);
        showFeedback('Structured engagement brief copied. Send it directly to contact@psionova.com.', false);
      } catch (_) {
        showFeedback('Clipboard access was blocked by the browser. Please email contact@psionova.com directly.', true);
      }
    });
  }
})();
