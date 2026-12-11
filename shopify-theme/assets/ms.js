(() => {
  const MS = (window.MS = window.MS || {});
  const theme = window.msTheme || { routes: {}, strings: {}, delivery: {}, thresholds: [] };
  MS.theme = theme;
  MS.strings = theme.strings || {};
  MS.qs = (selector, root = document) => root.querySelector(selector);
  MS.qsa = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  MS.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  MS.parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');
  MS.routes = theme.routes || {};
  MS.url = (path) => {
    const base = MS.routes.root || '/';
    return base.replace(/\/$/, '') + path;
  };

  MS.postJSON = async (url, body) => {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error(data.description || data.message || MS.strings.error || 'Error');
      error.status = response.status;
      throw error;
    }
    return data;
  };

  MS.fetchText = async (url) => {
    const response = await fetch(url, { headers: { Accept: 'text/html' } });
    if (!response.ok) throw new Error(String(response.status));
    return response.text();
  };

  let toastTimer;
  MS.toast = (message) => {
    let toast = document.querySelector('.toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'toast';
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    requestAnimationFrame(() => toast.classList.add('is-visible'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3500);
  };

  MS.openDialog = (dialog, opener) => {
    if (!dialog) return;
    if (dialog.open) {
      dialog.classList.remove('is-closing');
      return;
    }
    dialog._opener = opener || document.activeElement;
    dialog.classList.remove('is-closing');
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    dialog.dispatchEvent(new CustomEvent('ms:open', { bubbles: true }));
  };

  MS.closeDialog = (dialog) => {
    if (!dialog || !dialog.open || dialog.classList.contains('is-closing')) return;
    const finish = () => {
      dialog.classList.remove('is-closing');
      if (typeof dialog.close === 'function') {
        dialog.close();
      } else {
        dialog.removeAttribute('open');
      }
    };
    if (MS.reducedMotion) {
      finish();
      return;
    }
    dialog.classList.add('is-closing');
    setTimeout(finish, 190);
  };

  const wireDialog = (dialog) => {
    if (dialog._msWired) return;
    dialog._msWired = true;
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      MS.closeDialog(dialog);
    });
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) MS.closeDialog(dialog);
    });
    dialog.addEventListener('close', () => {
      const opener = dialog._opener;
      if (opener && typeof opener.focus === 'function' && document.contains(opener)) {
        opener.focus({ preventScroll: true });
      }
      dialog.dispatchEvent(new CustomEvent('ms:close', { bubbles: true }));
    });
  };

  MS.components = [];
  MS.register = (selector, init) => MS.components.push({ selector, init });
  MS.init = (root = document) => {
    MS.qsa('dialog', root).forEach(wireDialog);
    if (root instanceof Element && root.matches('dialog')) wireDialog(root);
    MS.components.forEach(({ selector, init }) => {
      const nodes = MS.qsa(selector, root);
      if (root instanceof Element && root.matches(selector)) nodes.unshift(root);
      nodes.forEach((node) => {
        node._msInit = node._msInit || new Set();
        if (node._msInit.has(selector)) return;
        node._msInit.add(selector);
        try {
          init(node);
        } catch (error) {
          console.error(error);
        }
      });
    });
  };

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-dialog]');
    if (opener) {
      const dialog = document.getElementById(opener.dataset.openDialog);
      if (dialog) {
        event.preventDefault();
        MS.openDialog(dialog, opener);
      }
      return;
    }
    const closer = event.target.closest('[data-close-dialog]');
    if (closer) {
      const dialog = closer.closest('dialog');
      if (dialog) {
        event.preventDefault();
        MS.closeDialog(dialog);
      }
    }
  });

  document.addEventListener('click', (event) => {
    MS.qsa('details[data-dismissable][open]').forEach((details) => {
      if (!details.contains(event.target)) details.removeAttribute('open');
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    MS.qsa('details[data-dismissable][open]').forEach((details) => {
      details.removeAttribute('open');
      const summary = details.querySelector('summary');
      if (summary) summary.focus();
    });
  });

  document.addEventListener('shopify:section:load', (event) => MS.init(event.target));
})();

(() => {
  const MS = window.MS;
  const cart = (MS.cart = {});
  const routes = MS.routes;
  const strings = MS.strings;
  const getDrawer = () => document.getElementById('CartDrawer');

  cart.sectionIds = () => {
    const ids = [];
    if (document.getElementById('shopify-section-cart-drawer')) ids.push('cart-drawer');
    MS.qsa('[data-cart-page][data-section-id]').forEach((page) => ids.push(page.dataset.sectionId));
    return ids;
  };

  cart.state = () => {
    const root = document.querySelector('#CartDrawer [data-cart-contents]') || document.querySelector('[data-cart-page]');
    if (!root) return { count: 0, total: 0 };
    return { count: Number(root.dataset.count || 0), total: Number(root.dataset.total || 0) };
  };

  cart.updateCount = (count) => {
    MS.qsa('[data-cart-count]').forEach((node) => {
      node.textContent = count;
      if (node.hasAttribute('data-hide-empty')) node.hidden = count === 0;
    });
  };

  cart.render = (sections) => {
    if (!sections) return;
    const before = cart.state();
    Object.keys(sections).forEach((id) => {
      const html = sections[id];
      if (!html) return;
      const doc = MS.parseHTML(html);
      if (id === 'cart-drawer') {
        const fresh = doc.querySelector('[data-cart-contents]');
        const current = document.querySelector('#CartDrawer [data-cart-contents]');
        if (!fresh || !current) return;
        const scroller = current.querySelector('[data-cart-scroll]');
        const scrollTop = scroller ? scroller.scrollTop : 0;
        const summaryOpen = Boolean(current.querySelector('[data-cart-summary][open]'));
        current.replaceWith(fresh);
        const nextScroller = fresh.querySelector('[data-cart-scroll]');
        if (nextScroller) nextScroller.scrollTop = scrollTop;
        const summary = fresh.querySelector('[data-cart-summary]');
        if (summary && summaryOpen) summary.open = true;
        MS.init(fresh);
      } else {
        const current = document.querySelector(`[data-cart-page][data-section-id="${id}"]`);
        const fresh = doc.querySelector('[data-cart-page]');
        if (!current || !fresh) return;
        const note = current.querySelector('[data-cart-note]');
        const noteValue = note ? note.value : null;
        current.replaceWith(fresh);
        const nextNote = fresh.querySelector('[data-cart-note]');
        if (nextNote && noteValue !== null) nextNote.value = noteValue;
        MS.init(fresh);
      }
    });
    const after = cart.state();
    cart.updateCount(after.count);
    const thresholds = MS.theme.thresholds || [];
    if (thresholds.some((value) => value > 0 && before.total < value && after.total >= value)) MS.confetti();
  };

  cart.request = async (url, body) => {
    const payload = Object.assign({}, body, {
      sections: cart.sectionIds(),
      sections_url: window.location.pathname
    });
    const data = await MS.postJSON(url, payload);
    if (data && data.sections) cart.render(data.sections);
    return data;
  };

  cart.open = (opener) => {
    const drawer = getDrawer();
    if (!drawer || MS.theme.cartType !== 'drawer') return false;
    MS.openDialog(drawer, opener);
    return true;
  };

  const setLabel = (button, text) => {
    const label = button.querySelector('[data-label]') || button;
    if (!button.dataset.originalLabel) button.dataset.originalLabel = label.textContent.trim();
    label.textContent = text;
  };

  const resetButton = (button) => {
    if (!button) return;
    const label = button.querySelector('[data-label]') || button;
    if (button.dataset.originalLabel) label.textContent = button.dataset.originalLabel;
    button.disabled = button.dataset.soldOut === 'true';
    button.classList.remove('is-done');
    button.removeAttribute('aria-busy');
  };

  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('form[data-product-form]');
    if (!form) return;
    event.preventDefault();
    const submitter = event.submitter && form.contains(event.submitter) ? event.submitter : form.querySelector('[data-add-button]');
    const buyNow = Boolean(submitter && submitter.hasAttribute('data-buy-now'));
    const formData = new FormData(form);
    const id = Number(formData.get('id'));
    const quantity = Math.max(1, Number(formData.get('quantity') || 1));
    if (!id) return;
    const properties = {};
    formData.forEach((value, key) => {
      const match = key.match(/^properties\[(.+)\]$/);
      if (match && value !== '') properties[match[1]] = value;
    });
    const item = { id, quantity };
    if (Object.keys(properties).length) item.properties = properties;
    const sellingPlan = formData.get('selling_plan');
    if (sellingPlan) item.selling_plan = Number(sellingPlan);

    if (submitter) {
      submitter.disabled = true;
      submitter.setAttribute('aria-busy', 'true');
      setLabel(submitter, buyNow ? strings.processing : strings.adding);
    }

    try {
      await cart.request(`${routes.cartAdd}.js`, { items: [item] });
      if (buyNow) {
        window.location.href = MS.url('/checkout');
        return;
      }
      if (submitter && document.contains(submitter)) {
        submitter.classList.add('is-done');
        setLabel(submitter, `✓ ${strings.added}`);
        setTimeout(() => resetButton(submitter), 1200);
      }
      const quickBuy = form.closest('dialog');
      if (quickBuy && quickBuy.id === 'QuickBuy') MS.closeDialog(quickBuy);
      if (MS.theme.cartType === 'page') {
        window.location.href = routes.cart;
        return;
      }
      cart.open(submitter);
      MS.confetti();
    } catch (error) {
      resetButton(submitter);
      MS.toast(error.message || strings.error);
    }
  });

  document.addEventListener('click', async (event) => {
    const opener = event.target.closest('[data-open-cart]');
    if (opener) {
      if (cart.open(opener)) event.preventDefault();
      return;
    }

    const qtyButton = event.target.closest('[data-cart-qty]');
    if (qtyButton) {
      event.preventDefault();
      const line = qtyButton.closest('[data-cart-line]');
      if (line) line.classList.add('is-busy');
      try {
        await cart.request(`${routes.cartChange}.js`, { id: qtyButton.dataset.cartQty, quantity: Number(qtyButton.dataset.qty) });
      } catch (error) {
        if (line) line.classList.remove('is-busy');
        MS.toast(error.message || strings.error);
      }
      return;
    }

    const clear = event.target.closest('[data-cart-clear]');
    if (clear) {
      event.preventDefault();
      clear.disabled = true;
      try {
        await cart.request(MS.url('/cart/clear.js'), {});
      } catch (error) {
        clear.disabled = false;
        MS.toast(error.message || strings.error);
      }
      return;
    }

    const noteSave = event.target.closest('[data-cart-note-save]');
    if (noteSave) {
      const scope = noteSave.closest('[data-cart-page]') || document;
      const note = scope.querySelector('[data-cart-note]');
      if (!note) return;
      noteSave.disabled = true;
      try {
        await MS.postJSON(`${routes.cartUpdate}.js`, { note: note.value });
        setLabel(noteSave, strings.noteSaved);
        setTimeout(() => resetButton(noteSave), 1500);
      } catch (error) {
        resetButton(noteSave);
        MS.toast(error.message || strings.error);
      }
      return;
    }

    const summaryOpener = event.target.closest('[data-open-summary]');
    if (summaryOpener) {
      const scope = summaryOpener.closest('[data-cart-contents]') || document;
      const summary = scope.querySelector('[data-cart-summary]');
      if (summary) {
        summary.open = true;
        summary.scrollIntoView({ behavior: MS.reducedMotion ? 'auto' : 'smooth', block: 'center' });
      }
    }
  });

  document.addEventListener('change', async (event) => {
    const input = event.target.closest('[data-cart-qty-input]');
    if (!input) return;
    const line = input.closest('[data-cart-line]');
    if (line) line.classList.add('is-busy');
    try {
      await cart.request(`${routes.cartChange}.js`, { id: input.dataset.cartQtyInput, quantity: Math.max(0, Number(input.value) || 0) });
    } catch (error) {
      if (line) line.classList.remove('is-busy');
      MS.toast(error.message || strings.error);
    }
  });

  const showCouponError = (message) => {
    MS.qsa('[data-coupon-error]').forEach((node) => {
      node.textContent = message;
      node.hidden = false;
    });
  };

  const currentCodes = (box) => (box && box.dataset.codes ? box.dataset.codes.split(',') : [])
    .map((code) => code.trim())
    .filter(Boolean);

  const renderedCodes = (data) => {
    if (data && Array.isArray(data.discount_codes)) {
      return data.discount_codes.filter((entry) => entry.applicable).map((entry) => String(entry.code).toUpperCase());
    }
    const box = document.querySelector('[data-coupons]');
    return currentCodes(box).map((code) => code.toUpperCase());
  };

  const updateCodes = (codes) => cart.request(`${routes.cartUpdate}.js`, { discount: codes.join(',') });

  const applyCode = async (raw, box) => {
    const code = String(raw || '').trim().toUpperCase();
    if (!code) return;
    const existing = currentCodes(box);
    if (existing.some((value) => value.toUpperCase() === code)) return;
    if (box) box.classList.add('is-busy');
    try {
      const data = await updateCodes(existing.concat(code));
      if (!renderedCodes(data).includes(code)) {
        await updateCodes(existing);
        showCouponError(strings.couponInvalid);
      }
    } catch (error) {
      showCouponError(error.message || strings.couponInvalid);
    } finally {
      MS.qsa('[data-coupons].is-busy').forEach((node) => node.classList.remove('is-busy'));
    }
  };

  document.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-coupon-form]');
    if (!form) return;
    event.preventDefault();
    const input = form.querySelector('[data-coupon-input]');
    applyCode(input ? input.value : '', form.closest('[data-coupons]'));
  });

  document.addEventListener('click', async (event) => {
    const shortcut = event.target.closest('[data-coupon-apply]');
    if (shortcut) {
      applyCode(shortcut.dataset.couponApply, shortcut.closest('[data-coupons]'));
      return;
    }
    const remove = event.target.closest('[data-coupon-remove]');
    if (remove) {
      const box = remove.closest('[data-coupons]');
      const code = remove.dataset.couponRemove.toUpperCase();
      if (box) box.classList.add('is-busy');
      try {
        await updateCodes(currentCodes(box).filter((value) => value.toUpperCase() !== code));
      } catch (error) {
        MS.toast(error.message || strings.error);
      } finally {
        MS.qsa('[data-coupons].is-busy').forEach((node) => node.classList.remove('is-busy'));
      }
    }
  });

  const recCache = new Map();
  MS.register('[data-cart-recs]', (container) => {
    const url = container.dataset.url;
    if (!url) return;
    const fill = (html) => {
      const content = MS.parseHTML(html).querySelector('[data-recs-content]');
      if (!content || !content.querySelector('.mini')) {
        container.hidden = true;
        return;
      }
      container.replaceChildren(...Array.from(content.childNodes));
      container.hidden = false;
    };
    if (recCache.has(url)) fill(recCache.get(url));
    fetch(url)
      .then((response) => (response.ok ? response.text() : ''))
      .then((html) => {
        if (!html || recCache.get(url) === html) return;
        recCache.set(url, html);
        if (document.contains(container)) fill(html);
      })
      .catch(() => {});
  });

  document.addEventListener('shopify:section:select', (event) => {
    if (event.target.id === 'shopify-section-cart-drawer') {
      const drawer = getDrawer();
      if (drawer) MS.openDialog(drawer);
    }
  });

  document.addEventListener('shopify:section:deselect', (event) => {
    if (event.target.id === 'shopify-section-cart-drawer') {
      const drawer = getDrawer();
      if (drawer) MS.closeDialog(drawer);
    }
  });

  MS.confetti = () => {
    if (!MS.theme.confetti || MS.reducedMotion) return;
    const drawer = getDrawer();
    const host = drawer && drawer.open ? drawer : document.body;
    const canvas = document.createElement('canvas');
    canvas.className = 'confetti';
    canvas.setAttribute('aria-hidden', 'true');
    host.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.scale(ratio, ratio);
    const colors = ['#6ea7e5', '#f59e0b', '#10b981', '#ef4444', '#ec4899', '#8b5cf6', '#232325'];
    const originX = drawer && drawer.open ? width - Math.min(width, 512) / 2 : width / 2;
    const pieces = Array.from({ length: 88 }, () => ({
      x: originX + (Math.random() - 0.5) * 160,
      y: height * 0.32 + (Math.random() - 0.5) * 60,
      vx: (Math.random() - 0.5) * 9,
      vy: -(Math.random() * 9 + 4),
      size: Math.random() * 6 + 4,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      round: Math.random() > 0.6
    }));
    const duration = 2200;
    const start = performance.now();
    const frame = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, width, height);
      const fade = elapsed > duration - 500 ? Math.max(0, (duration - elapsed) / 500) : 1;
      pieces.forEach((piece) => {
        piece.vy += 0.28;
        piece.vx *= 0.99;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.rotation += piece.spin;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(piece.x, piece.y);
        ctx.rotate(piece.rotation);
        ctx.fillStyle = piece.color;
        if (piece.round) {
          ctx.beginPath();
          ctx.arc(0, 0, piece.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        }
        ctx.restore();
      });
      if (elapsed < duration) {
        requestAnimationFrame(frame);
      } else {
        canvas.remove();
      }
    };
    requestAnimationFrame(frame);
  };
})();

(() => {
  const MS = window.MS;
  const STORE_KEY = 'cd-pincode';
  const MAX_AGE = 6 * 60 * 60 * 1000;
  const delivery = MS.theme.delivery || {};

  const readSaved = () => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORE_KEY) || 'null');
      if (saved && saved.pincode && Date.now() - saved.time < MAX_AGE) return saved.pincode;
    } catch (error) {
      return null;
    }
    return null;
  };

  const save = (pincode) => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify({ pincode, time: Date.now() }));
    } catch (error) {
      return;
    }
  };

  const estimate = () => {
    const date = new Date();
    date.setDate(date.getDate() + (Number(delivery.days) || 5));
    return date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  const show = (box, pincode) => {
    const result = box.querySelector('[data-delivery-result]');
    if (!result) return;
    result.classList.remove('is-error');
    result.replaceChildren();
    const line = document.createElement('span');
    line.textContent = (MS.strings.deliveryResult || '')
      .replace('[date]', estimate())
      .replace('[note]', delivery.note || '');
    result.appendChild(line);
    if (box.dataset.style === 'cart') {
      const sub = document.createElement('small');
      sub.textContent = (MS.strings.deliveringTo || '')
        .replace('[pincode]', pincode)
        .replace('[note]', delivery.ship || '');
      result.appendChild(sub);
    }
    result.hidden = false;
  };

  const fail = (box) => {
    const result = box.querySelector('[data-delivery-result]');
    if (!result) return;
    result.classList.add('is-error');
    result.textContent = MS.strings.pincodeInvalid || '';
    result.hidden = false;
  };

  MS.register('[data-delivery]', (box) => {
    const input = box.querySelector('[data-delivery-input]');
    const saved = readSaved();
    if (input && saved) {
      input.value = saved;
      show(box, saved);
    }
    if (input) {
      input.addEventListener('input', () => {
        input.value = input.value.replace(/\D/g, '').slice(0, 6);
      });
    }
  });

  document.addEventListener('submit', (event) => {
    const form = event.target.closest('[data-delivery-form]');
    if (!form) return;
    event.preventDefault();
    const box = form.closest('[data-delivery]');
    const input = form.querySelector('[data-delivery-input]');
    const pincode = input ? input.value.trim() : '';
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      fail(box);
      return;
    }
    save(pincode);
    show(box, pincode);
  });
})();

(() => {
  const MS = window.MS;
  const { qs, qsa } = MS;

  const scrollIntoContainer = (container, item) => {
    if (!container || !item) return;
    const vertical = container.scrollHeight > container.clientHeight + 1;
    const horizontal = container.scrollWidth > container.clientWidth + 1;
    if (vertical) {
      const top = item.offsetTop;
      const bottom = top + item.offsetHeight;
      if (top < container.scrollTop) container.scrollTo({ top, behavior: 'smooth' });
      else if (bottom > container.scrollTop + container.clientHeight) {
        container.scrollTo({ top: bottom - container.clientHeight, behavior: 'smooth' });
      }
    }
    if (horizontal) {
      const left = item.offsetLeft;
      const right = left + item.offsetWidth;
      if (left < container.scrollLeft) container.scrollTo({ left, behavior: 'smooth' });
      else if (right > container.scrollLeft + container.clientWidth) {
        container.scrollTo({ left: right - container.clientWidth, behavior: 'smooth' });
      }
    }
  };

  const onSwipe = (element, callback) => {
    let startX = 0;
    let startY = 0;
    let tracking = false;
    element.addEventListener(
      'touchstart',
      (event) => {
        const touch = event.touches[0];
        startX = touch.clientX;
        startY = touch.clientY;
        tracking = true;
      },
      { passive: true }
    );
    element.addEventListener(
      'touchend',
      (event) => {
        if (!tracking) return;
        tracking = false;
        const touch = event.changedTouches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) callback(dx < 0 ? 1 : -1);
      },
      { passive: true }
    );
  };

  MS.register('[data-gallery]', (gallery) => {
    const slides = qsa('[data-gallery-slide]', gallery);
    const thumbs = qsa('[data-gallery-thumb]', gallery);
    const thumbsWrap = qs('.pdp__thumbs', gallery);
    const stage = qs('.pdp__stage', gallery);
    const zoom = qs('[data-zoom]', gallery);
    const zoomImg = zoom ? qs('[data-zoom-img]', zoom) : null;
    let current = Math.max(0, slides.findIndex((slide) => !slide.hidden));

    const setZoomImage = () => {
      const slide = slides[current];
      if (!zoomImg || !slide) return;
      zoomImg.src = slide.dataset.zoomSrc || '';
      zoomImg.alt = slide.dataset.alt || '';
    };

    const show = (index) => {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== current;
      });
      thumbs.forEach((thumb, i) => {
        if (i === current) thumb.setAttribute('aria-current', 'true');
        else thumb.removeAttribute('aria-current');
      });
      scrollIntoContainer(thumbsWrap, thumbs[current]);
      if (zoom && zoom.open) setZoomImage();
    };

    gallery._showMedia = (mediaId) => {
      const index = slides.findIndex((slide) => slide.dataset.mediaId === String(mediaId));
      if (index >= 0) show(index);
    };

    thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => show(Number(thumb.dataset.galleryThumb)));
    });

    gallery.addEventListener('click', (event) => {
      const opener = event.target.closest('[data-zoom-open]');
      if (opener && zoom) {
        setZoomImage();
        MS.openDialog(zoom, opener);
        return;
      }
      const step = event.target.closest('[data-zoom-step]');
      if (step) show(current + Number(step.dataset.zoomStep));
    });

    if (zoom) {
      zoom.addEventListener('keydown', (event) => {
        if (slides.length < 2) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          show(current - 1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          show(current + 1);
        }
      });
      onSwipe(zoom, (direction) => {
        if (slides.length > 1) show(current + direction);
      });
    }

    if (stage && slides.length > 1) onSwipe(stage, (direction) => show(current + direction));
  });

  MS.register('[data-product]', (root) => {
    const buttons = qsa('.variant-btn[data-variant-id]', root);
    if (!buttons.length) return;
    const input = qs('[data-variant-input]', root);
    const addButton = qs('[data-add-button]', root);
    const buyButton = qs('[data-buy-now]', root);
    const isMain = !root.closest('dialog');

    const setText = (selector, text, hideWhenEmpty) => {
      const element = qs(selector, root);
      if (!element) return;
      element.textContent = text || '';
      if (hideWhenEmpty) element.hidden = !text;
    };

    const select = (button) => {
      const data = button.dataset;
      const available = data.available === 'true';
      buttons.forEach((item) => item.setAttribute('aria-pressed', item === button ? 'true' : 'false'));
      if (input) input.value = data.variantId;
      setText('[data-variant-label]', data.title, false);
      setText('[data-price]:not(.variant-btn)', data.price, false);
      setText('[data-compare]:not(.variant-btn)', data.compare, true);
      setText('[data-you-save]', data.save, true);
      setText('[data-sale-badge]', data.badge, true);

      const sku = qs('[data-sku]:not(.variant-btn)', root);
      if (sku) {
        sku.textContent = data.sku ? (sku.dataset.template || '[sku]').replace('[sku]', data.sku) : '';
        sku.hidden = !data.sku;
      }

      const stock = qs('[data-stock]', root);
      if (stock) {
        stock.textContent = available ? stock.dataset.in : stock.dataset.out;
        stock.classList.toggle('is-out', !available);
      }

      if (addButton) {
        const text = available ? addButton.dataset.addText : addButton.dataset.soldoutText;
        const label = qs('[data-label]', addButton) || addButton;
        if (text) {
          label.textContent = text;
          addButton.dataset.originalLabel = text;
        }
        addButton.dataset.soldOut = available ? 'false' : 'true';
        addButton.classList.remove('is-done');
        if (!addButton.hasAttribute('aria-busy')) addButton.disabled = !available;
      }
      if (buyButton && !buyButton.hasAttribute('aria-busy')) buyButton.disabled = !available;

      if (data.media) {
        const gallery = qs('[data-gallery]', root);
        if (gallery && gallery._showMedia) gallery._showMedia(data.media);
      }

      if (isMain && window.history.replaceState) {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', data.variantId);
        window.history.replaceState(window.history.state, '', url.toString());
      }
    };

    buttons.forEach((button) => button.addEventListener('click', () => select(button)));
  });

  MS.register('[data-qty-stepper]', (wrap) => {
    const input = qs('input', wrap);
    if (!input) return;
    const clamp = () => {
      input.value = Math.max(1, parseInt(input.value, 10) || 1);
    };
    wrap.addEventListener('click', (event) => {
      const step = event.target.closest('[data-qty-step]');
      if (!step) return;
      input.value = Math.max(1, (parseInt(input.value, 10) || 1) + Number(step.dataset.qtyStep));
    });
    input.addEventListener('change', clamp);
  });

  const quickBuyCache = new Map();
  const quickBuySkeleton =
    '<div class="qb-loading" aria-hidden="true"><div class="qb-loading__row"><span class="skeleton qb-loading__img"></span><span class="skeleton qb-loading__line"></span></div><span class="skeleton qb-loading__line"></span><span class="skeleton qb-loading__btn"></span></div>';

  const quickBuyUrl = (url) => {
    const target = new URL(url, window.location.origin);
    target.searchParams.set('section_id', 'quick-buy');
    return target.pathname + target.search;
  };

  document.addEventListener('click', async (event) => {
    const opener = event.target.closest('[data-quick-buy]');
    if (!opener || !opener.dataset.quickBuy) return;
    const dialog = document.getElementById('QuickBuy');
    const body = dialog ? qs('[data-quick-buy-body]', dialog) : null;
    if (!body) return;
    event.preventDefault();
    const url = opener.dataset.quickBuy;
    body.innerHTML = quickBuySkeleton;
    body.setAttribute('aria-busy', 'true');
    MS.openDialog(dialog, opener);
    try {
      let html = quickBuyCache.get(url);
      if (!html) html = await MS.fetchText(quickBuyUrl(url));
      const content = MS.parseHTML(html).querySelector('[data-quick-buy-content]');
      if (!content) throw new Error('Quick buy unavailable');
      quickBuyCache.set(url, html);
      body.replaceChildren(document.adoptNode(content));
      body.removeAttribute('aria-busy');
      MS.init(body);
      const focusTarget = qs('.variant-btn[aria-pressed="true"]', body) || qs('[data-add-button]', body);
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    } catch (error) {
      window.location.href = url;
    }
  });

  MS.register('[data-recommendations]', (element) => {
    const url = element.dataset.url;
    if (!url || element.children.length) return;
    const load = async () => {
      try {
        const html = await MS.fetchText(url);
        const fresh = MS.parseHTML(html).querySelector('[data-recommendations]');
        if (fresh && fresh.children.length) {
          element.replaceChildren(...Array.from(fresh.childNodes).map((node) => document.adoptNode(node)));
          MS.init(element);
        }
      } catch (error) {
        element.hidden = true;
      }
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer.disconnect();
            load();
          }
        },
        { rootMargin: '0px 0px 600px 0px' }
      );
      observer.observe(element);
    } else {
      load();
    }
  });

  MS.register('[data-aplus]', (root) => {
    const slides = qsa('[data-aplus-slide]', root);
    const copies = qsa('[data-aplus-copy]', root);
    const dots = qsa('[data-aplus-dot]', root);
    const counter = qs('[data-aplus-current]', root);
    const frame = qs('.aplus-hero__frame', root);
    if (slides.length < 2) return;
    let current = 0;

    const show = (index) => {
      current = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        slide.hidden = i !== current;
      });
      copies.forEach((copy, i) => {
        copy.hidden = i !== current;
      });
      dots.forEach((dot, i) => {
        if (i === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = String(current + 1).padStart(2, '0');
    };

    root.addEventListener('click', (event) => {
      const step = event.target.closest('[data-aplus-step]');
      if (step) {
        show(current + Number(step.dataset.aplusStep));
        return;
      }
      const dot = event.target.closest('[data-aplus-dot]');
      if (dot) show(Number(dot.dataset.aplusDot));
    });

    if (frame) onSwipe(frame, (direction) => show(current + direction));
  });
})();

(() => {
  const MS = window.MS;

  MS.register('[data-hero]', (hero) => {
    const count = Number(hero.dataset.count || 0);
    if (count < 2) return;
    const autoplay = hero.dataset.autoplay === 'true' && !MS.reducedMotion;
    if (!autoplay) hero.classList.add('hero--static');
    let active = 0;

    const go = (index) => {
      active = (index + count) % count;
      MS.qsa('[data-hero-slide]', hero).forEach((slide) => {
        const on = Number(slide.dataset.heroSlide) === active;
        slide.classList.toggle('is-active', on);
        if (on) {
          slide.removeAttribute('aria-hidden');
        } else {
          slide.setAttribute('aria-hidden', 'true');
        }
      });
      MS.qsa('[data-hero-backdrop]', hero).forEach((backdrop) => {
        backdrop.classList.toggle('is-active', Number(backdrop.dataset.heroBackdrop) === active);
      });
      MS.qsa('[data-hero-dot]', hero).forEach((dot) => {
        if (Number(dot.dataset.heroDot) === active) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
      const card = hero.querySelector(`.hero__card-slide[data-hero-slide="${active}"]`);
      if (card && card.dataset.theme) hero.dataset.theme = card.dataset.theme;
    };

    MS.qsa('[data-hero-slide]', hero).forEach((slide) => {
      if (Number(slide.dataset.heroSlide) !== 0) slide.setAttribute('aria-hidden', 'true');
    });

    hero.addEventListener('click', (event) => {
      const dot = event.target.closest('[data-hero-dot]');
      if (dot) {
        go(Number(dot.dataset.heroDot));
        return;
      }
      const step = event.target.closest('[data-hero-step]');
      if (step) go(active + Number(step.dataset.heroStep));
    });

    if (autoplay) {
      hero.addEventListener('animationend', (event) => {
        if (event.target.classList && event.target.classList.contains('hero__progress')) go(active + 1);
      });
      const pause = () => hero.classList.add('is-paused');
      const resume = () => {
        if (!hero.matches(':hover') && !hero.contains(document.activeElement)) hero.classList.remove('is-paused');
      };
      hero.addEventListener('mouseenter', pause);
      hero.addEventListener('mouseleave', resume);
      hero.addEventListener('focusin', pause);
      hero.addEventListener('focusout', () => setTimeout(resume, 0));
    }

    let touchX = null;
    hero.addEventListener('touchstart', (event) => {
      touchX = event.touches[0].clientX;
    }, { passive: true });
    hero.addEventListener('touchend', (event) => {
      if (touchX === null) return;
      const delta = event.changedTouches[0].clientX - touchX;
      if (Math.abs(delta) > 40) go(active + (delta < 0 ? 1 : -1));
      touchX = null;
    });

    hero.addEventListener('shopify:block:select', (event) => {
      hero.classList.add('is-paused');
      const index = Number(event.target.dataset.heroSlide);
      if (!Number.isNaN(index)) go(index);
    });
    hero.addEventListener('shopify:block:deselect', () => hero.classList.remove('is-paused'));
  });
})();

(() => {
  const MS = window.MS;
  const drawer = document.getElementById('SearchDrawer');

  document.addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open-search]');
    if (!opener || !drawer) return;
    event.preventDefault();
    MS.openDialog(drawer, opener);
    const input = drawer.querySelector('[data-search-input]');
    if (input) setTimeout(() => input.focus(), 60);
  });

  if (!drawer) return;

  const input = drawer.querySelector('[data-search-input]');
  const results = drawer.querySelector('[data-search-results]');
  const idle = drawer.querySelector('[data-search-idle]');
  const clear = drawer.querySelector('[data-search-clear]');
  if (!input || !results) return;

  let timer;
  let controller;
  let lastTerm = '';

  const skeleton = () => {
    const row = '<div class="ps-skeleton__row"><div class="skeleton ps-skeleton__img"></div><div class="ps-skeleton__lines"><div class="skeleton ps-skeleton__line"></div><div class="skeleton ps-skeleton__line ps-skeleton__line--short"></div></div></div>';
    return `<div class="ps-skeleton">${row}${row}${row}</div>`;
  };

  const fallback = (term) => {
    const url = `${MS.routes.search}?q=${encodeURIComponent(term)}&type=product&options%5Bprefix%5D=last`;
    const link = document.createElement('a');
    link.className = 'btn btn--dark btn--block';
    link.href = url;
    link.textContent = term;
    results.replaceChildren(link);
  };

  const search = (raw) => {
    const term = raw.trim();
    if (clear) clear.hidden = raw.length === 0;
    if (term === lastTerm) return;
    lastTerm = term;
    if (controller) controller.abort();
    if (!term) {
      results.hidden = true;
      results.innerHTML = '';
      if (idle) idle.hidden = false;
      return;
    }
    if (idle) idle.hidden = true;
    results.hidden = false;
    results.innerHTML = skeleton();
    controller = new AbortController();
    const params = new URLSearchParams({
      q: term,
      section_id: 'predictive-search',
      'resources[type]': 'product,collection',
      'resources[limit]': '8',
      'resources[options][unavailable_products]': 'last'
    });
    fetch(`${MS.routes.predictiveSearch}?${params.toString()}`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.text();
      })
      .then((html) => {
        const content = MS.parseHTML(html).querySelector('[data-ps]');
        if (content) {
          results.replaceChildren(document.importNode(content, true));
        } else {
          fallback(term);
        }
      })
      .catch((error) => {
        if (error.name !== 'AbortError') fallback(term);
      });
  };

  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => search(input.value), 250);
  });

  if (clear) {
    clear.addEventListener('click', () => {
      input.value = '';
      search('');
      input.focus();
    });
  }

  drawer.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-search-term]');
    if (!chip) return;
    input.value = chip.dataset.searchTerm;
    search(input.value);
    input.focus();
  });
})();

(() => {
  const widget = document.querySelector('[data-wa]');
  if (!widget) return;
  const panel = widget.querySelector('[data-wa-panel]');
  const toggle = widget.querySelector('.wa__toggle');

  const setOpen = (open) => {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      const cta = panel.querySelector('.wa__cta');
      if (cta) cta.focus({ preventScroll: true });
    }
  };

  widget.addEventListener('click', (event) => {
    if (event.target.closest('[data-wa-toggle]')) setOpen(panel.hidden);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

(() => {
  const MS = window.MS;
  const { qs, qsa } = MS;

  MS.register('[data-facets]', (root) => {
    const toggle = qs('[data-facets-toggle]', root);
    const panel = toggle ? document.getElementById(toggle.getAttribute('aria-controls')) : null;
    if (toggle && panel) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        toggle.setAttribute('aria-expanded', String(open));
        panel.hidden = !open;
      });
    }

    qsa('[data-price-form]', root).forEach((form) => {
      form.addEventListener('submit', () => {
        qsa('input[type="number"]', form).forEach((input) => {
          if (input.value.trim() === '') input.disabled = true;
        });
      });
    });

    const sort = qs('details.sort', root);
    if (sort) {
      sort.addEventListener('click', (event) => {
        if (event.target.closest('[data-details-close]') || event.target.matches('[data-sort-layer]')) {
          event.preventDefault();
          sort.removeAttribute('open');
          const summary = qs('summary', sort);
          if (summary) summary.focus();
        }
      });
    }
  });

  window.addEventListener('pageshow', () => {
    qsa('[data-price-form] input:disabled').forEach((input) => {
      input.disabled = false;
    });
  });

  MS.register('[data-tracking]', (root) => {
    const form = qs('[data-tracking-form]', root);
    const input = qs('[data-tracking-input]', root);
    const label = qs('[data-tracking-label]', root);
    const error = qs('[data-tracking-error]', root);
    const modes = qsa('input[name="mode"]', root);
    if (!form || !input || !modes.length) return;

    const hideError = () => {
      if (error) {
        error.hidden = true;
        error.textContent = '';
      }
      input.removeAttribute('aria-invalid');
    };

    modes.forEach((mode) => {
      mode.addEventListener('change', () => {
        if (label) label.textContent = mode.dataset.label || '';
        input.placeholder = mode.dataset.placeholder || '';
        hideError();
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const mode = modes.find((item) => item.checked) || modes[0];
      const value = input.value.trim().replace(/^#/, '');
      if (!value) {
        if (error) {
          error.textContent = mode.dataset.error || '';
          error.hidden = false;
        }
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      hideError();
      const template = mode.value === 'awb' ? root.dataset.awbUrl : root.dataset.orderUrl;
      if (!template) return;
      const encoded = encodeURIComponent(value);
      const url = template.includes('[id]') ? template.replace('[id]', encoded) : template + encoded;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  });

  MS.register('[data-manuals]', (root) => {
    const select = qs('[data-manual-select]', root);
    const panels = qsa('[data-manual-panel]', root);
    if (!select) return;
    const show = (id) => {
      panels.forEach((panel) => {
        panel.hidden = panel.dataset.manualPanel !== id;
      });
    };
    select.addEventListener('change', () => show(select.value));
    root.addEventListener('shopify:block:select', (event) => {
      const panel = event.target.closest('[data-manual-panel]');
      if (!panel) return;
      select.value = panel.dataset.manualPanel;
      show(panel.dataset.manualPanel);
    });
  });

  const fillProvinces = (countrySelect, provinceSelect, wrapper, selected) => {
    const option = countrySelect.selectedOptions[0];
    let provinces = [];
    try {
      provinces = JSON.parse((option && option.dataset.provinces) || '[]');
    } catch (error) {
      provinces = [];
    }
    provinceSelect.replaceChildren();
    provinces.forEach(([value, label]) => provinceSelect.add(new Option(label, value)));
    if (selected) provinceSelect.value = selected;
    if (wrapper) wrapper.hidden = provinces.length === 0;
  };

  MS.register('[data-country-select]', (countrySelect) => {
    const form = countrySelect.closest('form');
    const provinceSelect = form ? qs('[data-province-select]', form) : null;
    if (!provinceSelect) return;
    const wrapper = provinceSelect.closest('[data-province-field]');
    if (countrySelect.dataset.default) countrySelect.value = countrySelect.dataset.default;
    fillProvinces(countrySelect, provinceSelect, wrapper, provinceSelect.dataset.default);
    countrySelect.addEventListener('change', () => fillProvinces(countrySelect, provinceSelect, wrapper, ''));
  });

  document.addEventListener('submit', (event) => {
    const form = event.target.closest('form[data-confirm]');
    if (form && !window.confirm(form.dataset.confirm)) event.preventDefault();
  });
})();

(() => {
  const start = () => window.MS.init(document);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
