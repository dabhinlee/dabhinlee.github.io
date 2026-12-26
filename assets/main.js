(function () {
  'use strict';

  document.documentElement.classList.add('js');

  /* ---------- language : KR / EN / 简 / 繁 / FR / ES ---------- */
  var root = document.documentElement;
  var LANG_KEY = 'll-lang';
  var langHooks = [];

  var normalizeLang = function (v) {
    if (!v) return null;
    var s = String(v).toLowerCase();
    if (s === 'ko' || s === 'en' || s === 'zh-cn' || s === 'zh-tw' || s === 'fr' || s === 'es') return s;
    if (s === 'zh' || s === 'cn' || s === 'zh-hans' || s === 'sc') return 'zh-cn';
    if (s === 'tw' || s === 'zh-hant' || s === 'tc') return 'zh-tw';
    if (s === 'fr-fr') return 'fr';
    if (s === 'es-es') return 'es';
    return null;
  };

  var htmlLangOf = function (lang) {
    if (lang === 'en') return 'en';
    if (lang === 'zh-cn') return 'zh-Hans';
    if (lang === 'zh-tw') return 'zh-Hant';
    if (lang === 'fr') return 'fr';
    if (lang === 'es') return 'es';
    return 'ko';
  };

  var urlLang = function () {
    try {
      return normalizeLang(new URLSearchParams(window.location.search).get('lang'));
    } catch (e) { return null; }
  };

  var storedLang = function () {
    try {
      return normalizeLang(localStorage.getItem(LANG_KEY));
    } catch (e) { return null; }
  };

  var currentLang = (function () {
    var marked = normalizeLang(root.getAttribute('data-lang'));
    if (marked) return marked;
    return urlLang() || storedLang() || 'ko';
  })();

  var t = function (ko, en, zhCn, zhTw, fr, es) {
    if (currentLang === 'en') return en;
    if (currentLang === 'zh-cn') return zhCn || en;
    if (currentLang === 'zh-tw') return zhTw || zhCn || en;
    if (currentLang === 'fr') return fr || en;
    if (currentLang === 'es') return es || en;
    return ko;
  };

  var I18N_ATTRS = ['alt', 'aria-label', 'title', 'content'];

  var swapText = function (lang) {
    var nodes = document.querySelectorAll('[data-en]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.__koHTML === undefined) el.__koHTML = el.innerHTML;
      var markup = lang === 'ko'
        ? el.__koHTML
        : (el.getAttribute('data-' + lang) || el.getAttribute('data-en') || el.__koHTML);
      if (el.innerHTML !== markup) el.innerHTML = markup;
    }

    for (var a = 0; a < I18N_ATTRS.length; a++) {
      var attr = I18N_ATTRS[a];
      var list = document.querySelectorAll('[data-en-' + attr + ']');
      for (var j = 0; j < list.length; j++) {
        var node = list[j];
        if (!node.__koAttrs) node.__koAttrs = {};
        if (node.__koAttrs[attr] === undefined) node.__koAttrs[attr] = node.getAttribute(attr) || '';
        var value = lang === 'ko'
          ? node.__koAttrs[attr]
          : (node.getAttribute('data-' + lang + '-' + attr) || node.getAttribute('data-en-' + attr) || node.__koAttrs[attr]);
        if (value) node.setAttribute(attr, value);
        else node.removeAttribute(attr);
      }
    }
  };

  var syncLangButtons = function (lang) {
    var btns = document.querySelectorAll('[data-lang-btn]');
    for (var i = 0; i < btns.length; i++) {
      var on = btns[i].getAttribute('data-lang-btn') === lang;
      if (on) btns[i].classList.add('is-active');
      else btns[i].classList.remove('is-active');
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  };

  var applyLang = function (lang, writeUrl) {
    currentLang = lang;
    swapText(lang);
    root.setAttribute('lang', htmlLangOf(lang));
    root.setAttribute('data-lang', lang);
    syncLangButtons(lang);

    if (writeUrl) {
      try {
        var url = new URL(window.location.href);
        url.searchParams.set('lang', lang);
        window.history.replaceState(null, '', url.toString());
      } catch (e) {}
    }

    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}

    for (var i = 0; i < langHooks.length; i++) langHooks[i](lang);
  };

  var navLangGroup = document.querySelector('#nav .lang');
  Array.prototype.forEach.call(document.querySelectorAll('[data-lang-btn]'), function (btn) {
    btn.addEventListener('click', function (e) {
      var lang = btn.getAttribute('data-lang-btn');
      var inNav = navLangGroup && navLangGroup.contains(btn);
      if (inNav && window.innerWidth <= 960 && !navLangGroup.classList.contains('is-open')) {
        e.stopPropagation();
        navLangGroup.classList.add('is-open');
        return;
      }
      if (navLangGroup) navLangGroup.classList.remove('is-open');
      if (lang && lang !== currentLang) applyLang(lang, true);
    });
  });
  if (navLangGroup) {
    document.addEventListener('click', function (e) {
      if (!navLangGroup.contains(e.target)) navLangGroup.classList.remove('is-open');
    });
  }

  /* ---------- nav state ---------- */
  var nav = document.getElementById('nav');
  var onScroll = function () {
    if (window.scrollY > 60) nav.classList.add('is-solid');
    else nav.classList.remove('is-solid');
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- mobile menu ---------- */
  var menu = document.getElementById('menu');
  var burger = document.getElementById('burger');
  var menuClose = document.getElementById('menuClose');

  function openMenu() {
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  burger.addEventListener('click', openMenu);
  menuClose.addEventListener('click', closeMenu);
  Array.prototype.forEach.call(menu.querySelectorAll('a'), function (a) {
    a.addEventListener('click', closeMenu);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) closeMenu();
  });

  /* ---------- stay photo switcher ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('.stay__thumb'), function (btn) {
    btn.addEventListener('click', function () {
      var target = document.querySelector(btn.getAttribute('data-target'));
      var src = btn.getAttribute('data-src');
      if (!target || !src || btn.classList.contains('is-active')) return;

      var group = btn.parentNode;
      Array.prototype.forEach.call(group.children, function (sib) {
        sib.classList.remove('is-active');
        sib.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');

      target.style.opacity = '0';
      var img = new Image();
      img.onload = function () {
        target.src = src;
        target.style.opacity = '';
      };
      img.src = src;
    });
  });

  /* ---------- stay photo lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  if (lightbox) {
    var lbImg = document.getElementById('lightboxImg');
    var lbCaption = document.getElementById('lightboxCaption');
    var lbCount = document.getElementById('lightboxCount');
    var lbTitle = document.getElementById('lightboxTitle');
    var lbClose = document.getElementById('lightboxClose');
    var lbPrev = document.getElementById('lightboxPrev');
    var lbNext = document.getElementById('lightboxNext');
    var lbOpen = false;
    var lbGallery = null;
    var lbIndex = 0;
    var lbLastFocus = null;
    var lbReq = 0;

    /* the thumbnails' aria-label carries the photo caption in the current language */
    var captionOf = function (btn) {
      var label = btn ? (btn.getAttribute('aria-label') || '') : '';
      var sep = label.indexOf(' — ');
      return (sep > -1 ? label.slice(sep + 3) : label).trim();
    };

    var lbTitleText = function () {
      if (!lbGallery) return '';
      var tag = lbGallery.tagEl ? lbGallery.tagEl.textContent.trim() : '';
      var name = lbGallery.nameEl ? lbGallery.nameEl.textContent.trim() : '';
      return tag && name ? tag + ' · ' + name : (tag || name);
    };

    var applyLbPhoto = function () {
      if (!lbGallery) return;
      var photos = lbGallery.photos;
      var photo = photos[lbIndex];
      if (!photo) return;
      var total = photos.length;

      lbCount.textContent = (lbIndex + 1) + ' / ' + total;
      lbImg.alt = photo.btn.getAttribute('aria-label') || '';
      lbCaption.textContent = captionOf(photo.btn);
      lbTitle.textContent = lbTitleText();

      var req = ++lbReq;
      var show = function () {
        if (req !== lbReq || lbGallery === null) return;
        lbImg.src = photo.src;
        lbImg.classList.remove('is-loading');
      };

      if (lbImg.getAttribute('src') === photo.src) {
        show();
      } else {
        lbImg.classList.add('is-loading');
        var pre = new Image();
        pre.onload = show;
        pre.onerror = show;
        pre.src = photo.src;
      }

      /* warm the neighbouring photos so the next step is instant */
      var next = photos[(lbIndex + 1) % total];
      var prev = photos[(lbIndex - 1 + total) % total];
      if (next && next !== photo) (new Image()).src = next.src;
      if (prev && prev !== photo && prev !== next) (new Image()).src = prev.src;
    };

    var syncCard = function (gallery, index) {
      if (!gallery) return;
      var photo = gallery.photos[index];
      if (!photo) return;
      for (var i = 0; i < gallery.thumbs.length; i++) {
        var on = gallery.thumbs[i] === photo.btn;
        gallery.thumbs[i].classList.toggle('is-active', on);
        gallery.thumbs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (gallery.mainImg.getAttribute('src') !== photo.src) {
        var mainImg = gallery.mainImg;
        mainImg.style.opacity = '0';
        var im = new Image();
        im.onload = function () {
          mainImg.src = photo.src;
          mainImg.style.opacity = '';
        };
        im.src = photo.src;
      }
    };

    var openLb = function (gallery, index, trigger) {
      lbGallery = gallery;
      lbIndex = index;
      lbLastFocus = trigger || null;
      lbOpen = true;
      applyLbPhoto();
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lbClose && lbClose.focus) {
        try { lbClose.focus({ preventScroll: true }); } catch (e) { lbClose.focus(); }
      }
    };

    var closeLb = function () {
      if (!lbOpen) return;
      lbOpen = false;
      syncCard(lbGallery, lbIndex);
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      if (!menu || !menu.classList.contains('is-open')) document.body.style.overflow = '';
      var back = lbLastFocus;
      lbGallery = null;
      lbLastFocus = null;
      if (back && back.focus) {
        try { back.focus({ preventScroll: true }); } catch (e) {}
      }
    };

    var stepLb = function (delta) {
      if (!lbOpen || !lbGallery) return;
      var total = lbGallery.photos.length;
      if (!total) return;
      lbIndex = (lbIndex + delta + total) % total;
      applyLbPhoto();
    };

    /* bottom map links and the 33m2 link stay outside; the main photo opens the viewer */
    Array.prototype.forEach.call(document.querySelectorAll('.stay__media'), function (media) {
      var mainImg = media.querySelector('.stay__img');
      var article = media.parentNode;
      var thumbsBox = article ? article.querySelector('.stay__thumbs') : null;
      if (!mainImg || !thumbsBox) return;
      var thumbs = Array.prototype.slice.call(thumbsBox.querySelectorAll('.stay__thumb'));
      if (!thumbs.length) return;

      var gallery = {
        mainImg: mainImg,
        thumbs: thumbs,
        photos: thumbs.map(function (btn) {
          return { src: btn.getAttribute('data-src'), btn: btn };
        }),
        tagEl: article.querySelector('.stay__tag'),
        nameEl: article.querySelector('.stay__name')
      };

      mainImg.classList.add('is-zoomable');

      var triggerOpen = function (e) {
        if (e) e.preventDefault();
        var idx = 0;
        for (var i = 0; i < gallery.thumbs.length; i++) {
          if (gallery.thumbs[i].classList.contains('is-active')) { idx = i; break; }
        }
        openLb(gallery, idx, mainImg);
      };

      mainImg.addEventListener('click', triggerOpen);
      mainImg.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') triggerOpen(e);
      });
    });

    lbClose.addEventListener('click', closeLb);
    lbPrev.addEventListener('click', function () { stepLb(-1); });
    lbNext.addEventListener('click', function () { stepLb(1); });

    /* clicking the dark backdrop (not the photo or controls) closes the viewer */
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLb();
    });

    document.addEventListener('keydown', function (e) {
      if (!lbOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLb();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLb(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLb(1);
      } else if (e.key === 'Tab') {
        var ring = [lbClose, lbPrev, lbNext];
        var at = ring.indexOf(document.activeElement);
        e.preventDefault();
        if (at === -1) ring[0].focus();
        else ring[(at + (e.shiftKey ? -1 : 1) + ring.length) % ring.length].focus();
      }
    });

    /* swipe left / right on touch screens */
    var lbTouchX = null, lbTouchY = null, lbTouchT = 0;
    lightbox.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { lbTouchX = null; return; }
      lbTouchX = e.touches[0].clientX;
      lbTouchY = e.touches[0].clientY;
      lbTouchT = Date.now();
    }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (lbTouchX === null) return;
      var tch = e.changedTouches[0];
      var dx = tch.clientX - lbTouchX;
      var dy = tch.clientY - lbTouchY;
      var ms = Date.now() - lbTouchT;
      lbTouchX = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.25 && ms < 900) {
        stepLb(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    /* keep the open viewer's caption and title in the chosen language */
    langHooks.push(function () {
      if (lbOpen && lbGallery) {
        var photo = lbGallery.photos[lbIndex];
        if (!photo) return;
        lbImg.alt = photo.btn.getAttribute('aria-label') || '';
        lbCaption.textContent = captionOf(photo.btn);
        lbTitle.textContent = lbTitleText();
      }
    });
  }

  /* ---------- brand accordions · 04 host note & 05 FAQ ---------- */
  var accReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var accPairs = [];

  Array.prototype.forEach.call(document.querySelectorAll('.brand__acc[aria-controls]'), function (accBtn) {
    var accPanel = document.getElementById(accBtn.getAttribute('aria-controls'));
    if (!accPanel) return;
    var accBody = accPanel.firstElementChild;
    var accOpen = false;

    var accExpand = function () {
      accOpen = true;
      accBtn.setAttribute('aria-expanded', 'true');
      accPanel.classList.add('is-open');
      accPanel.style.height = accReduce.matches ? 'auto' : accBody.offsetHeight + 'px';
    };

    var accCollapse = function () {
      accOpen = false;
      accBtn.setAttribute('aria-expanded', 'false');
      accPanel.classList.remove('is-open');
      if (accReduce.matches) {
        accPanel.style.height = '0px';
        return;
      }
      accPanel.style.height = accBody.offsetHeight + 'px';
      void accPanel.offsetHeight; /* lock the current height before collapsing */
      accPanel.style.height = '0px';
    };

    accBtn.addEventListener('click', function () {
      if (accOpen) accCollapse(); else accExpand();
    });

    /* let the height free itself once opened, so reflow and zoom stay exact */
    accPanel.addEventListener('transitionend', function (e) {
      if (e.target !== accPanel || e.propertyName !== 'height') return;
      if (accOpen) accPanel.style.height = 'auto';
    });

    window.addEventListener('resize', function () {
      if (accOpen) accPanel.style.height = 'auto';
    });

    accPairs.push({ panel: accPanel, isOpen: function () { return accOpen; } });
  });

  if (accPairs.length) {
    /* a language switch rewrites the panel text, so re-measure any open panel */
    langHooks.push(function () {
      for (var i = 0; i < accPairs.length; i++) {
        if (accPairs[i].isOpen()) accPairs[i].panel.style.height = 'auto';
      }
    });
  }

  /* ---------- scroll reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(items, function (el) { el.classList.add('is-in'); });
  }

  /* ---------- ambient bgm : 5-track mini playlist (Liberty Lee 1 · Liberty Lee 2 · Liberty Lee 3 · Liberty Lee 4 · Liberty Lee 5) ---------- */
  var bgm = document.getElementById('ll-bgm');
  var bgmBox = document.getElementById('bgm');
  var bgmBtn = document.getElementById('bgmToggle');
  var bgmLabel = document.getElementById('bgmLabel');
  var bgmListBtn = document.getElementById('bgmListBtn');
  var bgmPop = document.getElementById('bgmPop');
  var bgmRows = bgmPop ? bgmPop.querySelectorAll('[data-bgm-idx]') : [];

  if (bgm && bgmBox && bgmBtn) {
    var BGM_VOL = 0.4;
    /* one continuous file so its native loop carries 1 -> 2 -> 3 -> 4 -> 5 -> 1 even while the phone is locked:
       Liberty Lee 1 (DannyHO – Tear It Up, 0:00–3:31, 210.569s) · Liberty Lee 2 (Sunset Pulse, 0:00–2:13, 133.2s) ·
       Liberty Lee 3 (0:44–2:20 of Can We Kiss Forever?, 95.6s) · Liberty Lee 4 (Neuanfang 0:00–1:59, 119s) ·
       Liberty Lee 5 (Focus Drive, 0:00–1:57, 116.928s) */
    var BGM_SRC = './assets/bgm-libertylee-loop.mp3?v=20261227b';
    var BGM_STARTS = [0, 210.569, 343.769, 439.369, 558.369];
    var BGM_STORE = 'll-bgm-v1';
    var bgmIdx = -1;          /* -1 = nothing loaded yet, so the first play starts at track 1 */
    var bgmSaved = { idx: 0, on: true };
    var bgmOpen = false;
    var errorRetries = 0;
    var fadeTimer = null;

    /* always start from track 1 (Liberty Lee 1) on a fresh visit — only remember whether sound was left on */
    try {
      var bgmRaw = window.localStorage.getItem(BGM_STORE);
      if (bgmRaw) {
        var bgmSt = JSON.parse(bgmRaw);
        if (bgmSt && typeof bgmSt === 'object') {
          if (bgmSt.on === false) bgmSaved.on = false;
        }
      }
    } catch (e) {}

    var saveBgm = function (on) {
      try {
        window.localStorage.setItem(BGM_STORE, JSON.stringify({
          idx: bgmIdx >= 0 ? bgmIdx : bgmSaved.idx,
          on: on
        }));
      } catch (e) {}
    };

    bgm.loop = true;
    bgm.setAttribute('loop', '');
    bgm.volume = BGM_VOL;

    var fadeTo = function (target, ms, done) {
      if (fadeTimer) clearInterval(fadeTimer);
      var from = bgm.volume;
      var steps = Math.max(1, Math.round(ms / 40));
      var i = 0;
      fadeTimer = setInterval(function () {
        i += 1;
        var t2 = Math.min(1, i / steps);
        bgm.volume = Math.max(0, Math.min(1, from + (target - from) * t2));
        if (t2 >= 1) {
          clearInterval(fadeTimer);
          fadeTimer = null;
          bgm.volume = target;
          if (done) done();
        }
      }, 40);
    };

    var syncPlaylist = function () {
      var playing = !bgm.paused && bgmIdx >= 0;
      for (var i = 0; i < bgmRows.length; i++) {
        var on = i === bgmIdx;
        bgmRows[i].classList.toggle('is-current', on);
        bgmRows[i].classList.toggle('is-playing', on && playing);
        bgmRows[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    };

    var setBgmState = function (on) {
      bgmBox.classList.toggle('is-on', on);
      bgmBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      bgmBtn.setAttribute('aria-label', on
        ? t('배경음악 끄기', 'Turn off background music', '关闭背景音乐', '關閉背景音樂', 'Couper la musique', 'Silenciar la música')
        : t('배경음악 켜기', 'Turn on background music', '开启背景音乐', '開啟背景音樂', 'Activer la musique', 'Activar la música'));
      if (bgmLabel) bgmLabel.textContent = on
        ? t('재생 중', 'Playing', '播放中', '播放中', 'Lecture', 'Sonando')
        : t('사운드', 'Sound', '声音', '聲音', 'Son', 'Sonido');
      syncPlaylist();
    };

    var loadTrack = function (idx) {
      bgmIdx = ((idx % BGM_STARTS.length) + BGM_STARTS.length) % BGM_STARTS.length;
      bgmSaved.idx = bgmIdx;
      bgm.volume = 0;
      if (bgm.getAttribute('src') !== BGM_SRC) {
        bgm.src = BGM_SRC;
        bgm.load();
        var seekOnce = function () {
          bgm.removeEventListener('loadedmetadata', seekOnce);
          try { bgm.currentTime = BGM_STARTS[bgmIdx] || 0; } catch (e) {}
        };
        bgm.addEventListener('loadedmetadata', seekOnce);
      } else {
        try { bgm.currentTime = BGM_STARTS[bgmIdx] || 0; } catch (e) {}
      }
      syncPlaylist();
    };

    var playCurrent = function (fadeMs) {
      var fade = fadeMs || 1600;
      bgm.volume = 0;
      var req = bgm.play();
      if (req && typeof req.then === 'function') {
        req.then(function () {
          fadeTo(BGM_VOL, fade);
          saveBgm(true);
        }).catch(function () {
          /* autoplay blocked (no user gesture yet): stay quiet and wait for the first gesture */
          bgm.volume = BGM_VOL;
          setBgmState(false);
        });
      } else {
        fadeTo(BGM_VOL, fade);
        saveBgm(true);
      }
    };

    var playTrack = function (idx) {
      errorRetries = 0;
      loadTrack(idx);
      playCurrent();
    };

    /* the play / pause side: first press starts the remembered track (Liberty Lee 1 by default) */
    bgmBtn.addEventListener('click', function () {
      if (bgm.paused) {
        if (bgmIdx < 0 || !bgm.getAttribute('src')) loadTrack(bgmSaved.idx);
        playCurrent();
      } else {
        fadeTo(0, 420, function () {
          bgm.pause();
          bgm.volume = BGM_VOL;
          saveBgm(false);
        });
      }
    });

    /* the list side opens the mini playlist right above the pill; outside click or Escape closes it */
    var openList = function () {
      bgmOpen = true;
      bgmBox.classList.add('is-open');
      if (bgmListBtn) bgmListBtn.setAttribute('aria-expanded', 'true');
      if (bgmPop) bgmPop.setAttribute('aria-hidden', 'false');
    };
    var closeList = function () {
      if (!bgmOpen) return;
      bgmOpen = false;
      bgmBox.classList.remove('is-open');
      if (bgmListBtn) bgmListBtn.setAttribute('aria-expanded', 'false');
      if (bgmPop) bgmPop.setAttribute('aria-hidden', 'true');
    };

    if (bgmListBtn && bgmPop) {
      bgmListBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (bgmOpen) closeList(); else openList();
      });

      Array.prototype.forEach.call(bgmRows, function (row) {
        row.addEventListener('click', function () {
          var idx = parseInt(row.getAttribute('data-bgm-idx'), 10);
          if (isNaN(idx)) return;
          playTrack(idx);
        });
      });

      document.addEventListener('click', function (e) {
        if (bgmOpen && !bgmBox.contains(e.target)) closeList();
      });

      document.addEventListener('keydown', function (e) {
        if (bgmOpen && (e.key === 'Escape' || e.key === 'Esc')) {
          closeList();
          bgmListBtn.focus();
        }
      });
    }

    /* the file itself loops (1 -> 2 -> 3 -> 4 -> 5 -> 1); keep the playlist highlight on the track that is playing */
    bgm.addEventListener('timeupdate', function () {
      if (bgmIdx < 0) return;
      var want = 0;
      for (var s = 1; s < BGM_STARTS.length; s++) {
        if (bgm.currentTime >= BGM_STARTS[s]) want = s;
      }
      if (want !== bgmIdx) {
        bgmIdx = want;
        bgmSaved.idx = want;
        syncPlaylist();
      }
    });

    /* if the file fails to load, retry once before going quiet */
    bgm.addEventListener('error', function () {
      if (!bgm.getAttribute('src') || errorRetries >= 1) return;
      errorRetries += 1;
      bgm.load();
      playCurrent();
    });

    bgm.addEventListener('playing', function () { errorRetries = 0; syncPlaylist(); });
    bgm.addEventListener('play', function () { setBgmState(true); });
    bgm.addEventListener('pause', function () { setBgmState(false); });
    setBgmState(false);

    /* keep the toggle and playlist wording in the chosen language */
    langHooks.push(function () {
      setBgmState(bgmBox.classList.contains('is-on'));
    });

    /* play right on page entry when the browser allows it; if autoplay is blocked (promise rejected),
       keep listening and start on the visitor's first gesture instead — autoDone is only spent once
       playback really begins (or the visitor taps the pill itself), so a manual pause stays paused */
    var autoDone = false;
    var autoWatch = false;
    var stopAutoWatch = function () {
      if (!autoWatch) return;
      autoWatch = false;
      document.removeEventListener('pointerdown', onFirstGesture, true);
      document.removeEventListener('touchstart', onFirstGesture, true);
      document.removeEventListener('touchend', onFirstGesture, true);
      document.removeEventListener('click', onFirstGesture, true);
      document.removeEventListener('keydown', onFirstGesture, true);
    };
    var startAutoWatch = function () {
      if (autoWatch || autoDone) return;
      autoWatch = true;
      document.addEventListener('pointerdown', onFirstGesture, true);
      document.addEventListener('touchstart', onFirstGesture, true);
      document.addEventListener('touchend', onFirstGesture, true);
      document.addEventListener('click', onFirstGesture, true);
      document.addEventListener('keydown', onFirstGesture, true);
    };
    var onFirstGesture = function (e) {
      if (autoDone) return;
      if (bgmBox.contains(e.target) || !bgm.paused) {
        autoDone = true;
        stopAutoWatch();
        return;
      }
      if (bgmIdx < 0 || !bgm.getAttribute('src')) loadTrack(bgmSaved.idx);
      playCurrent(700);
    };
    bgm.addEventListener('playing', function () {
      autoDone = true;
      stopAutoWatch();
    });
    if (bgmSaved.on) {
      loadTrack(0);
      playCurrent(400);
      startAutoWatch();
    }
  }

  /* ---------- hero film sequence : rain hero -> LIBERTY LEE title -> 1·2·3호점 film -> loop ---------- */
  var heroSec = document.querySelector('.hero');
  var heroVids = heroSec ? heroSec.querySelectorAll('.hero__video') : [];
  if (heroSec && heroVids.length > 1) {
    var heroRain = heroVids[0];
    var heroFilm = heroVids[1];
    var heroReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var HERO_TITLE_AT = 10.3;   /* hero.mp4 fades into its own LIBERTY LEE / Stay like home title card */
    var HERO_FILM_AT = 13.3;    /* dissolve into the vertical 1·2·3호점 film (same beat as the combined preview) */
    var heroFilmOn = false;
    var heroLastTry = -9999;
    var heroTitleHold = 0;

    if (heroReduce) {
      /* reduced motion: keep just the single looping rain hero, as before */
      heroFilm.parentNode.removeChild(heroFilm);
    } else {
      heroFilm.pause();
      try { heroFilm.currentTime = 0; } catch (e) {}

      var startHeroFilm = function () {
        if (heroFilmOn) return;
        heroFilmOn = true;
        try { heroFilm.currentTime = 0; } catch (e) {}
        var go = function () {
          heroSec.classList.add('is-film');
          window.setTimeout(function () {
            if (heroFilmOn && !heroRain.paused) heroRain.pause();
          }, 800);
        };
        var req = heroFilm.play();
        if (req && typeof req.then === 'function') {
          req.then(go).catch(function () { heroFilmOn = false; });
        } else {
          go();
        }
      };

      var heroTick = function () {
        if (heroFilmOn) return;
        var ct = heroRain.currentTime || 0;
        if (heroRain.ended) { startHeroFilm(); return; }
        if (ct >= HERO_TITLE_AT) {
          heroSec.classList.add('is-title');
        } else if (Date.now() > heroTitleHold) {
          heroSec.classList.remove('is-title');
        }
        if (ct >= HERO_FILM_AT) {
          var now = Date.now();
          if (now - heroLastTry > 1200) { heroLastTry = now; startHeroFilm(); }
        }
      };

      heroRain.addEventListener('timeupdate', heroTick);
      heroRain.addEventListener('ended', heroTick);
      (function heroLoop() {
        heroTick();
        window.requestAnimationFrame(heroLoop);
      })();

      /* the film closes on its own LIBERTY LEE / SEOUL PRIVATE STAY title, then hands back to the rain */
      heroFilm.addEventListener('ended', function () {
        heroFilmOn = false;
        heroTitleHold = Date.now() + 650;   /* let the film title fade out before the HTML headline returns */
        heroSec.classList.remove('is-film');
        try { heroRain.currentTime = 0; } catch (e) {}
        var req = heroRain.play();
        if (req && typeof req.catch === 'function') req.catch(function () {});
        window.setTimeout(function () {
          if (heroFilmOn) return;
          heroFilm.pause();
          try { heroFilm.currentTime = 0; } catch (e) {}
        }, 800);
      });

      /* if the film cannot load or play, stay on the looping rain hero */
      heroFilm.addEventListener('error', function () {
        heroFilmOn = false;
        heroSec.classList.remove('is-film');
        heroSec.classList.remove('is-title');
      });
    }
  }

  /* ---------- opening intro curtain ---------- */
  var intro = document.getElementById('intro');
  if (intro) {
    var introReduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dropIntro = function () {
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      intro = null;
    };

    if (introReduce) {
      dropIntro();
    } else {
      var introLeaving = false;
      var leaveIntro = function () {
        if (!intro || introLeaving) return;
        introLeaving = true;
        intro.classList.add('is-leaving');
        var done = false;
        var finish = function () {
          if (done) return;
          done = true;
          dropIntro();
        };
        intro.addEventListener('transitionend', function (e) {
          if (e.target === intro && e.propertyName === 'opacity') finish();
        });
        window.setTimeout(finish, 1100);
      };
      window.setTimeout(leaveIntro, 1200);
    }
  }

  /* ---------- GA4 click & interaction tracking ---------- */
  var track = function (name, params) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params || {});
    }
  };

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (link) {
      var href = link.getAttribute('href') || '';
      if (href.indexOf('33m2.co.kr/room/detail/130610') !== -1) {
        track('book_33m2_click', { stay: '1_gangnam', link_url: href });
      } else if (href.indexOf('33m2.co.kr/room/detail/130553') !== -1) {
        track('book_33m2_click', { stay: '2_yangjae', link_url: href });
      } else if (href.indexOf('33m2.co.kr/room/detail/138867') !== -1) {
        track('book_33m2_click', { stay: '3_seocho', link_url: href });
      } else if (href.indexOf('tel:') === 0) {
        track('contact_click', { method: 'tel' });
      } else if (href.indexOf('mailto:') === 0) {
        track('contact_click', { method: 'email' });
      } else if (href.indexOf('instagram.com') !== -1) {
        track('contact_click', { method: 'instagram' });
      } else if (href.indexOf('blog.libertylee.co.kr') !== -1) {
        track('contact_click', { method: 'blog' });
      }
    }

    var stayImg = e.target && e.target.closest ? e.target.closest('.stay__img, .stay__thumb') : null;
    if (stayImg) {
      var id = stayImg.id || stayImg.getAttribute('data-target') || '';
      var stayNum = id.indexOf('stay-1') !== -1 ? '1_gangnam'
        : id.indexOf('stay-2') !== -1 ? '2_yangjae'
        : id.indexOf('stay-3') !== -1 ? '3_seocho' : 'unknown';
      track('stay_photo_click', { stay: stayNum });
    }
  });

  var bgmToggleBtn = document.getElementById('bgmToggle');
  if (bgmToggleBtn) {
    bgmToggleBtn.addEventListener('click', function () {
      track('bgm_toggle', { pressed: bgmToggleBtn.getAttribute('aria-pressed') });
    });
  }

  /* ---------- first paint with the chosen language ---------- */
  applyLang(currentLang, false);
})();
