(function () {
  'use strict'
  var T = window.msTheme || { routes: {}, strings: {} }
  var lastFocus = null

  function openDrawer(id) {
    var d = document.getElementById(id)
    if (!d) return
    lastFocus = document.activeElement
    d.classList.add('is-open')
    d.setAttribute('aria-hidden', 'false')
    document.body.style.overflow = 'hidden'
    var f = d.querySelector('input[type="search"], button, a')
    if (f) setTimeout(function () { f.focus() }, 50)
  }
  function closeDrawer(d) {
    d.classList.remove('is-open')
    d.setAttribute('aria-hidden', 'true')
    document.body.style.overflow = ''
    if (lastFocus) lastFocus.focus()
  }

  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-drawer-open]')
    if (opener) {
      e.preventDefault()
      openDrawer(opener.getAttribute('data-drawer-open'))
      return
    }
    var closer = e.target.closest('[data-drawer-close]')
    if (closer) { closeDrawer(closer.closest('[data-drawer]')); return }
    if (e.target.matches('[data-drawer]')) closeDrawer(e.target)
  })
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return
    document.querySelectorAll('[data-drawer].is-open').forEach(closeDrawer)
    var lb = document.querySelector('[data-lightbox].is-open')
    if (lb) lb.classList.remove('is-open')
  })

  /* Cart */
  function setCount(n) {
    document.querySelectorAll('[data-cart-count]').forEach(function (el) {
      el.textContent = n
      el.setAttribute('data-count', n)
    })
  }
  function refreshDrawer(html, open) {
    var drawer = document.getElementById('cart-drawer')
    if (!drawer || !html) return
    var doc = new DOMParser().parseFromString(html, 'text/html')
    var fresh = doc.querySelector('#cart-drawer .drawer__panel')
    if (fresh) drawer.querySelector('.drawer__panel').replaceWith(fresh)
    if (open) openDrawer('cart-drawer')
  }
  function cartChange(line, qty) {
    return fetch(T.routes.cart_change_url + '.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line: line, quantity: qty, sections: 'cart-drawer' })
    }).then(function (r) { return r.json() }).then(function (cart) {
      setCount(cart.item_count)
      if (document.querySelector('[data-cart-page]') || (cart.item_count === 0 && location.pathname === T.routes.cart_url)) {
        location.reload()
        return
      }
      refreshDrawer(cart.sections && cart.sections['cart-drawer'], false)
    })
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-line-change]')
    if (!b) return
    e.preventDefault()
    cartChange(parseInt(b.getAttribute('data-line-change'), 10), parseInt(b.getAttribute('data-qty'), 10))
  })
  document.addEventListener('change', function (e) {
    var i = e.target.closest('[data-line-input]')
    if (!i) return
    cartChange(parseInt(i.getAttribute('data-line-input'), 10), Math.max(0, parseInt(i.value, 10) || 0))
  })

  function addToCart(form, buyNow) {
    var btn = form.querySelector('[type="submit"]')
    var label = btn && btn.querySelector('span')
    var original = label ? label.textContent : ''
    if (btn) btn.disabled = true
    if (label) label.textContent = T.strings.adding
    var fd = new FormData(form)
    if (!buyNow) fd.append('sections', 'cart-drawer')
    return fetch(T.routes.cart_add_url + '.js', { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, data: j } }) })
      .then(function (res) {
        if (btn) btn.disabled = false
        if (!res.ok) {
          if (label) label.textContent = original
          alert(res.data.description || res.data.message || 'Could not add to cart')
          return
        }
        if (buyNow) { window.location.href = '/checkout'; return }
        if (label) {
          label.textContent = T.strings.added
          setTimeout(function () { label.textContent = original }, 1200)
        }
        fetch(T.routes.cart_url + '.js').then(function (r) { return r.json() }).then(function (c) { setCount(c.item_count) })
        refreshDrawer(res.data.sections && res.data.sections['cart-drawer'], T.openDrawer)
      })
      .catch(function () { if (btn) btn.disabled = false; form.submit() })
  }
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('.js-product-form')
    if (!form) return
    e.preventDefault()
    addToCart(form, false)
  })
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-buy-now]')
    if (!b) return
    var form = document.querySelector('[data-main-form]')
    if (form) addToCart(form, true)
  })

  /* Hero slideshow */
  document.querySelectorAll('[data-slideshow]').forEach(function (root) {
    var slides = root.querySelectorAll('[data-slide]')
    if (slides.length < 2) return
    var active = 0
    var interval = parseInt(root.getAttribute('data-interval'), 10) || 5500
    var timer = null
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    function go(i) {
      active = (i + slides.length) % slides.length
      slides.forEach(function (s, idx) { s.classList.toggle('is-active', idx === active) })
      root.querySelectorAll('.hero__dot').forEach(function (d, idx) { d.setAttribute('aria-current', idx === active ? 'true' : 'false') })
      slides[active].querySelectorAll('.hero__num').forEach(function (d, idx) { d.setAttribute('aria-current', idx === active ? 'true' : 'false') })
    }
    function restart() {
      if (timer) clearInterval(timer)
      if (!reduce) timer = setInterval(function () { go(active + 1) }, interval)
    }
    root.addEventListener('click', function (e) {
      var g = e.target.closest('[data-goto]')
      if (g) { e.preventDefault(); go(parseInt(g.getAttribute('data-goto'), 10)); restart(); return }
      if (e.target.closest('[data-prev]')) { go(active - 1); restart() }
      if (e.target.closest('[data-next]')) { go(active + 1); restart() }
    })
    root.addEventListener('mouseenter', function () { if (timer) clearInterval(timer) })
    root.addEventListener('mouseleave', restart)
    document.addEventListener('shopify:block:select', function (e) {
      var idx = Array.prototype.indexOf.call(slides, e.target)
      if (idx > -1) { go(idx); if (timer) clearInterval(timer) }
    })
    restart()
  })

  /* Product page */
  document.querySelectorAll('[data-product]').forEach(function (root) {
    var jsonEl = document.querySelector(root.getAttribute('data-product-json'))
    if (!jsonEl) return
    var data = JSON.parse(jsonEl.textContent)
    var mainImg = root.querySelector('[data-main-image]')
    var idInput = root.querySelector('[data-variant-id]')
    var addBtn = root.querySelector('[data-add-button]')
    var buyBtn = root.querySelector('[data-buy-now]')
    function selected() {
      var opts = []
      root.querySelectorAll('.variants').forEach(function (group, i) {
        var p = group.querySelector('[aria-pressed="true"]')
        opts[i] = p ? p.getAttribute('data-option-value') : null
      })
      return opts
    }
    function setImage(src, mediaId) {
      if (!mainImg || !src) return
      mainImg.removeAttribute('srcset')
      mainImg.src = src
      root.querySelectorAll('[data-thumb]').forEach(function (t) {
        t.setAttribute('aria-current', String(t.getAttribute('data-media-id')) === String(mediaId) ? 'true' : 'false')
      })
    }
    function update() {
      var opts = selected()
      var v = data.variants.find(function (x) { return x.options.every(function (o, i) { return o === opts[i] }) })
      if (!v) return
      idInput.value = v.id
      opts.forEach(function (o, i) { var l = root.querySelector('[data-option-label="' + i + '"]'); if (l) l.textContent = o })
      root.querySelector('[data-price]').textContent = v.price
      var cmp = root.querySelector('[data-compare]')
      var ys = root.querySelector('[data-you-save]')
      var badge = root.querySelector('[data-save-badge]')
      cmp.hidden = !v.compare
      cmp.textContent = v.compare || ''
      ys.hidden = !v.save
      ys.textContent = v.save ? data.strings.youSave.replace('{{ amount }}', v.save) : ''
      if (badge) { badge.hidden = !v.save; badge.textContent = v.save ? data.strings.savePct.replace('{{ amount }}', v.save).replace('{{ percent }}', v.pct) : '' }
      var sku = root.querySelector('[data-sku]')
      sku.hidden = !v.sku
      sku.textContent = v.sku ? '· ' + data.strings.sku.replace('{{ sku }}', v.sku) : ''
      var stock = root.querySelector('[data-stock]')
      stock.className = v.available ? 'in-stock' : 'out-stock'
      stock.textContent = '· ' + (v.available ? data.strings.inStock : data.strings.soldOut)
      addBtn.disabled = !v.available
      addBtn.querySelector('span').textContent = v.available ? data.strings.addToCart : data.strings.soldOut
      buyBtn.disabled = !v.available
      if (v.image) setImage(v.image, v.mediaId)
      var url = new URL(window.location.href)
      url.searchParams.set('variant', v.id)
      window.history.replaceState({}, '', url.toString())
    }
    root.addEventListener('click', function (e) {
      var ob = e.target.closest('.variant-btn')
      if (ob) {
        ob.parentElement.querySelectorAll('.variant-btn').forEach(function (b) { b.setAttribute('aria-pressed', 'false') })
        ob.setAttribute('aria-pressed', 'true')
        update()
        return
      }
      var th = e.target.closest('[data-thumb]')
      if (th) { setImage(th.getAttribute('data-src'), th.getAttribute('data-media-id')); return }
      var step = e.target.closest('[data-qty-step]')
      if (step) {
        var input = step.parentElement.querySelector('input')
        input.value = Math.max(1, (parseInt(input.value, 10) || 1) + parseInt(step.getAttribute('data-qty-step'), 10))
        return
      }
      if (e.target.closest('[data-zoom-open]') || e.target === mainImg) {
        var lb = document.querySelector('[data-lightbox]')
        lb.querySelector('[data-lightbox-img]').src = mainImg.currentSrc || mainImg.src
        lb.classList.add('is-open')
      }
    })
  })
  document.addEventListener('click', function (e) {
    var lb = e.target.closest('[data-lightbox]')
    if (lb && (e.target === lb || e.target.closest('[data-zoom-close]'))) lb.classList.remove('is-open')
  })

  /* Predictive search */
  var input = document.querySelector('[data-predictive-input]')
  var results = document.querySelector('[data-predictive-results]')
  if (input && results) {
    var t = null
    input.addEventListener('input', function () {
      clearTimeout(t)
      var q = input.value.trim()
      if (!q) { results.innerHTML = ''; return }
      t = setTimeout(function () {
        fetch(T.routes.predictive_search_url + '.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=6')
          .then(function (r) { return r.json() })
          .then(function (d) {
            var items = (d.resources && d.resources.results && d.resources.results.products) || []
            results.innerHTML = ''
            items.forEach(function (p) {
              var a = document.createElement('a')
              a.className = 'search-result'
              a.href = p.url
              var img = document.createElement('img')
              img.src = p.featured_image && p.featured_image.url ? p.featured_image.url : p.image || ''
              img.alt = ''
              var div = document.createElement('div')
              var title = document.createElement('p')
              title.className = 'search-result__title'
              title.textContent = p.title
              var price = document.createElement('p')
              price.className = 'search-result__price'
              price.textContent = p.price ? '₹' + Number(p.price).toLocaleString('en-IN') : ''
              div.appendChild(title)
              div.appendChild(price)
              a.appendChild(img)
              a.appendChild(div)
              results.appendChild(a)
            })
          })
          .catch(function () {})
      }, 250)
    })
  }

  /* WhatsApp */
  var wa = document.querySelector('[data-wa]')
  if (wa) {
    wa.addEventListener('click', function (e) {
      if (!e.target.closest('[data-wa-toggle]')) return
      var open = wa.classList.toggle('is-open')
      var tg = wa.querySelector('.wa__toggle')
      if (tg) tg.setAttribute('aria-expanded', String(open))
    })
  }
})()
