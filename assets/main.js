(function () {
  'use strict';

  document.documentElement.classList.add('js');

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

  /* ---------- ambient bgm ---------- */
  var bgm = document.getElementById('ll-bgm');
  var bgmBtn = document.getElementById('bgmToggle');
  var bgmLabel = document.getElementById('bgmLabel');

  if (bgm && bgmBtn) {
    var BGM_VOL = 0.4;
    var fadeTimer = null;

    bgm.volume = BGM_VOL;

    var fadeTo = function (target, ms, done) {
      if (fadeTimer) clearInterval(fadeTimer);
      var from = bgm.volume;
      var steps = Math.max(1, Math.round(ms / 40));
      var i = 0;
      fadeTimer = setInterval(function () {
        i += 1;
        var t = Math.min(1, i / steps);
        bgm.volume = Math.max(0, Math.min(1, from + (target - from) * t));
        if (t >= 1) {
          clearInterval(fadeTimer);
          fadeTimer = null;
          bgm.volume = target;
          if (done) done();
        }
      }, 40);
    };

    var setBgmState = function (on) {
      bgmBtn.classList.toggle('is-on', on);
      bgmBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      bgmBtn.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기');
      if (bgmLabel) bgmLabel.textContent = on ? 'Playing' : 'Sound';
    };

    bgmBtn.addEventListener('click', function () {
      if (bgm.paused) {
        bgm.volume = 0;
        var req = bgm.play();
        if (req && typeof req.then === 'function') {
          req.then(function () {
            fadeTo(BGM_VOL, 1600);
          }).catch(function () {
            setBgmState(false);
          });
        } else {
          fadeTo(BGM_VOL, 1600);
        }
      } else {
        fadeTo(0, 420, function () {
          bgm.pause();
          bgm.volume = BGM_VOL;
        });
      }
    });

    bgm.addEventListener('play', function () { setBgmState(true); });
    bgm.addEventListener('pause', function () { setBgmState(false); });
    setBgmState(false);
  }
})();
