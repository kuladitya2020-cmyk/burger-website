(() => {
  'use strict';

  const sections = Array.from(document.querySelectorAll('.story-section'));
  const sectionPatty = document.getElementById('sear');
  const progressRail = document.getElementById('progress-rail');
  const progressDots = Array.from(document.querySelectorAll('.progress-dot'));
  const layerHud = document.getElementById('layer-hud');
  const hudText = document.getElementById('hud-text');

  const burgerTiltWrap = document.getElementById('burger-tilt-wrap');
  const burgerStage = document.getElementById('burger-stage');
  const burgerImpact = document.getElementById('burger-impact');
  const burgerShadow = document.getElementById('burger-shadow');
  const layerLettuce = document.getElementById('layer-lettuce');
  const layerPatty = document.getElementById('layer-patty');
  const layerTopBun = document.getElementById('layer-top-bun');

  const HUD_LABELS = [
    '01 / 04 — TOASTED BASE',
    '02 / 04 — COLD CRISP',
    '03 / 04 — 195°C SEAR',
    '04 / 04 — SESAME CROWN',
  ];

  const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  let activeChapter = -1;
  let hudSwapTimer = 0;
  let bounceTimer = 0;

  function triggerImpactBounce(delayMs = 340) {
    if (prefersReducedMotion || !burgerImpact || !burgerShadow) return;
    window.clearTimeout(bounceTimer);
    bounceTimer = window.setTimeout(() => {
      burgerImpact.classList.remove('is-bouncing');
      burgerShadow.classList.remove('is-pulsing');
      // Single intentional animation restart trigger on compositor class
      void burgerImpact.offsetWidth;
      burgerImpact.classList.add('is-bouncing');
      burgerShadow.classList.add('is-pulsing');
    }, delayMs);
  }

  function applyChapter(nextChapter) {
    if (nextChapter === activeChapter) return;
    const prevChapter = activeChapter;
    activeChapter = nextChapter;

    if (burgerStage) {
      burgerStage.dataset.chapter = String(nextChapter);
    }

    // Snappy GPU layer drop states
    const lettuceIn = nextChapter >= 1;
    const pattyIn = nextChapter >= 2;
    const topBunIn = nextChapter >= 3;

    layerLettuce?.classList.toggle('is-landed', lettuceIn);
    layerPatty?.classList.toggle('is-landed', pattyIn);
    layerTopBun?.classList.toggle('is-landed', topBunIn);

    // Section 3 snappy sequence (0.0s patty drop -> 0.35s hairlines shoot out -> SEARED/MELTED slide in)
    if (sectionPatty) {
      sectionPatty.classList.toggle('is-revealed', nextChapter === 2);
    }

    // Trigger weighty landing bounce only when stepping forward onto a new layer
    if (prevChapter >= 0 && nextChapter > prevChapter) {
      const impactDelay = nextChapter === 2 ? 350 : 330;
      triggerImpactBounce(impactDelay);
    }

    // Reset 3D mouse-tilt whenever leaving Section 4
    if (nextChapter !== 3 && burgerTiltWrap) {
      burgerTiltWrap.style.setProperty('--tilt-x', '0deg');
      burgerTiltWrap.style.setProperty('--tilt-y', '0deg');
    }

    // Update theme for progress dots & bottom-left Layer HUD
    const theme = sections[nextChapter]?.dataset.theme || 'light';
    progressRail?.classList.toggle('is-light', theme === 'dark');
    layerHud?.classList.toggle('is-light', theme === 'dark');

    progressDots.forEach((dot, idx) => {
      if (idx === nextChapter) {
        dot.setAttribute('aria-current', 'step');
      } else {
        dot.removeAttribute('aria-current');
      }
    });

    if (hudText) {
      window.clearTimeout(hudSwapTimer);
      const label = HUD_LABELS[nextChapter] || HUD_LABELS[0];
      if (prevChapter === -1 || prefersReducedMotion) {
        hudText.textContent = label;
      } else {
        hudText.classList.add('is-switching');
        hudSwapTimer = window.setTimeout(() => {
          hudText.textContent = label;
          hudText.classList.remove('is-switching');
        }, 120);
      }
    }

    // Trigger upward clip-path headline reveal on active section
    const headline = sections[nextChapter]?.querySelector('.reveal-mask');
    headline?.classList.add('is-visible');
  }

  // Primary chapter detection via IntersectionObserver (zero scroll-scrubbing overhead!)
  if ('IntersectionObserver' in window) {
    const chapterObserver = new IntersectionObserver(
      (entries) => {
        let bestEntry = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry) {
          const idx = Number(bestEntry.target.dataset.index || 0);
          applyChapter(idx);
        }
      },
      { threshold: [0.45, 0.65] }
    );
    sections.forEach((sec) => chapterObserver.observe(sec));
  }

  // Fast scroll fallback so instant programmatic jumps (scrollTo / hash) always sync immediately
  let scrollTicking = false;
  function syncChapterFromScroll() {
    scrollTicking = false;
    const midY = window.scrollY + window.innerHeight * 0.5;
    let found = 0;
    for (let i = 0; i < sections.length; i += 1) {
      if (midY >= sections[i].offsetTop) {
        found = i;
      }
    }
    applyChapter(found);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(syncChapterFromScroll);
      }
    },
    { passive: true }
  );

  // Subtle 3D mouse-tilt parallax on Section 4 (assembled burger only)
  window.addEventListener(
    'pointermove',
    (event) => {
      if (prefersReducedMotion || event.pointerType !== 'mouse' || activeChapter !== 3 || !burgerStage || !burgerTiltWrap) {
        return;
      }
      const rect = burgerStage.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.52;
      const nx = (event.clientX - cx) / (rect.width * 0.9);
      const ny = (event.clientY - cy) / (rect.height * 0.65);

      if (Math.abs(nx) <= 1.25 && Math.abs(ny) <= 1.25) {
        const ty = clamp(nx, -1, 1) * 9;
        const tx = clamp(-ny, -1, 1) * 7;
        burgerTiltWrap.style.setProperty('--tilt-x', `${tx.toFixed(2)}deg`);
        burgerTiltWrap.style.setProperty('--tilt-y', `${ty.toFixed(2)}deg`);
      } else {
        burgerTiltWrap.style.setProperty('--tilt-x', '0deg');
        burgerTiltWrap.style.setProperty('--tilt-y', '0deg');
      }
    },
    { passive: true }
  );

  document.addEventListener('pointerleave', () => {
    if (burgerTiltWrap) {
      burgerTiltWrap.style.setProperty('--tilt-x', '0deg');
      burgerTiltWrap.style.setProperty('--tilt-y', '0deg');
    }
  });

  // Right-edge dot navigation
  progressDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const idx = Number(dot.dataset.section || 0);
      const target = sections[idx];
      if (target) {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      }
    });
  });

  reducedMotionQuery.addEventListener('change', (event) => {
    prefersReducedMotion = event.matches;
    if (prefersReducedMotion && burgerTiltWrap) {
      burgerTiltWrap.style.setProperty('--tilt-x', '0deg');
      burgerTiltWrap.style.setProperty('--tilt-y', '0deg');
    }
  });

  // Sync initial chapter on load
  syncChapterFromScroll();

  // =========================================================================
  // Dedicated Full-Screen Dark Charcoal (#111111) Inspect Layers View
  // =========================================================================
  const inspectDialog = document.getElementById('inspect-dialog');
  const btnInspect = document.getElementById('btn-inspect');
  const btnInspectBack = document.getElementById('btn-inspect-back');

  function openInspectView() {
    if (!inspectDialog) return;
    inspectDialog.classList.remove('is-expanded');
    inspectDialog.showModal();
    // Trigger smooth layer explosion on next paint frame
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        inspectDialog.classList.add('is-expanded');
      });
    });
  }

  function closeInspectView() {
    if (!inspectDialog || !inspectDialog.open) return;
    inspectDialog.classList.remove('is-expanded');
    inspectDialog.close('back');
  }

  btnInspect?.addEventListener('click', openInspectView);
  btnInspectBack?.addEventListener('click', closeInspectView);
  inspectDialog?.addEventListener('close', () => {
    inspectDialog.classList.remove('is-expanded');
    inspectDialog.returnValue = '';
  });

  // =========================================================================
  // Native <dialog> Modals (Menu, Locations & Order)
  // =========================================================================
  const menuDialog = document.getElementById('menu-dialog');
  const locationsDialog = document.getElementById('locations-dialog');
  const orderDialog = document.getElementById('order-dialog');
  const orderTitle = document.getElementById('order-dialog-title');
  const orderItemSummary = document.getElementById('order-item-summary');
  const orderFormView = document.getElementById('order-form-view');
  const orderForm = document.getElementById('order-form');
  const orderConfirmation = document.getElementById('order-confirmation');
  const confirmMessage = document.getElementById('confirm-message');
  const confirmDetails = document.getElementById('confirm-details');
  const confirmDone = document.getElementById('confirm-done');

  const qtyDec = document.getElementById('qty-dec');
  const qtyInc = document.getElementById('qty-inc');
  const qtyValue = document.getElementById('qty-value');
  const orderTotal = document.getElementById('order-total');
  const nameInput = document.getElementById('customer-name');
  const emailInput = document.getElementById('customer-email');
  const nameError = document.getElementById('name-error');
  const emailError = document.getElementById('email-error');

  const DEFAULT_SUMMARY =
    'Single 195°C seared veggie patty, aged cheddar, cold-snap greens, and toasted sesame brioche.';

  let activeItemName = 'The Signature Crust';
  let activeBasePrice = 14;
  let quantity = 1;

  function installLightDismissFallback(dialog) {
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event);
    });
    dialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close('backdrop');
      }
      pressedOutside = false;
    });
  }

  [menuDialog, locationsDialog, orderDialog].forEach((dialog) => {
    installLightDismissFallback(dialog);
    dialog?.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  });

  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.closest('dialog')?.close('cancel');
    });
  });

  function getSelectedBun() {
    const checked = orderForm?.querySelector('input[name="bun"]:checked');
    return {
      name: checked ? checked.value : 'Sesame Brioche',
      delta: checked ? Number(checked.dataset.delta || 0) : 0,
    };
  }

  function updateTotal() {
    const { delta } = getSelectedBun();
    const total = (activeBasePrice + delta) * quantity;
    if (qtyValue) qtyValue.textContent = String(quantity);
    if (orderTotal) orderTotal.textContent = `$${total.toFixed(2)}`;
    if (qtyDec) qtyDec.setAttribute('aria-disabled', String(quantity <= 1));
    if (qtyInc) qtyInc.setAttribute('aria-disabled', String(quantity >= 10));
  }

  function clearErrors() {
    if (nameInput) nameInput.removeAttribute('aria-invalid');
    if (emailInput) emailInput.removeAttribute('aria-invalid');
    if (nameError) nameError.textContent = '';
    if (emailError) emailError.textContent = '';
  }

  function openOrderModal(itemName = 'The Signature Crust', basePrice = 14, summary = DEFAULT_SUMMARY) {
    activeItemName = itemName;
    activeBasePrice = basePrice;
    quantity = 1;
    if (orderTitle) orderTitle.textContent = activeItemName;
    if (orderItemSummary) orderItemSummary.textContent = summary;
    const defaultBun = document.getElementById('bun-brioche');
    if (defaultBun) defaultBun.checked = true;
    if (orderFormView) orderFormView.hidden = false;
    if (orderConfirmation) orderConfirmation.hidden = true;
    clearErrors();
    updateTotal();
    orderDialog?.showModal();
  }

  document.querySelectorAll('[data-open-menu]').forEach((trigger) => {
    trigger.addEventListener('click', () => menuDialog?.showModal());
  });

  document.querySelectorAll('[data-open-locations]').forEach((trigger) => {
    trigger.addEventListener('click', () => locationsDialog?.showModal());
  });

  document.querySelectorAll('[data-open-order]').forEach((trigger) => {
    trigger.addEventListener('click', () => openOrderModal('The Signature Crust', 14, DEFAULT_SUMMARY));
  });

  document.querySelectorAll('[data-select-item]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.dataset.selectItem || 'The Signature Crust';
      const price = Number(btn.dataset.itemPrice || 14);
      const summary = btn.dataset.itemSummary || DEFAULT_SUMMARY;
      menuDialog?.close('select');
      openOrderModal(item, price, summary);
    });
  });

  confirmDone?.addEventListener('click', () => orderDialog?.close('done'));

  qtyDec?.addEventListener('click', () => {
    if (quantity > 1) {
      quantity -= 1;
      updateTotal();
    }
  });

  qtyInc?.addEventListener('click', () => {
    if (quantity < 10) {
      quantity += 1;
      updateTotal();
    }
  });

  function validateName() {
    if (!nameInput) return true;
    const ok = nameInput.value.trim().length >= 2;
    if (ok) {
      nameInput.removeAttribute('aria-invalid');
      if (nameError) nameError.textContent = '';
    }
    return ok;
  }

  function validateEmail() {
    if (!emailInput) return true;
    const ok = emailInput.value.trim().length > 0 && emailInput.checkValidity();
    if (ok) {
      emailInput.removeAttribute('aria-invalid');
      if (emailError) emailError.textContent = '';
    }
    return ok;
  }

  nameInput?.addEventListener('input', () => {
    if (nameInput.getAttribute('aria-invalid') === 'true') validateName();
  });

  emailInput?.addEventListener('input', () => {
    if (emailInput.getAttribute('aria-invalid') === 'true') validateEmail();
  });

  orderForm?.addEventListener('change', (event) => {
    if (event.target && event.target.name === 'bun') {
      updateTotal();
    }
  });

  orderForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    clearErrors();

    let firstInvalid = null;
    if (!validateName()) {
      nameInput?.setAttribute('aria-invalid', 'true');
      if (nameError) nameError.textContent = 'Enter a pickup name of at least 2 characters.';
      firstInvalid = firstInvalid || nameInput;
    }
    if (!validateEmail()) {
      emailInput?.setAttribute('aria-invalid', 'true');
      if (emailError) emailError.textContent = 'Enter a valid email address for your receipt.';
      firstInvalid = firstInvalid || emailInput;
    }
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const bun = getSelectedBun();
    const total = (activeBasePrice + bun.delta) * quantity;
    const orderNum = 4040 + Math.floor(Math.random() * 890);

    if (confirmMessage) {
      confirmMessage.textContent = `Order #${orderNum} confirmed for ${nameInput.value.trim()}.`;
    }
    if (confirmDetails) {
      confirmDetails.textContent = `${quantity} x ${activeItemName} on ${bun.name} ($${total.toFixed(2)}). Ready for pickup in 12 minutes; receipt sent to ${emailInput.value.trim()}.`;
    }

    if (orderFormView) orderFormView.hidden = true;
    if (orderConfirmation) orderConfirmation.hidden = false;
    confirmDone?.focus();
  });

  updateTotal();
})();
