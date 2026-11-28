/* ══════════════════════════════════════════════════════════════
   CalcSmart 智算 · 交互增强层  (by kudogxy)
   纯原生、无依赖；自动检测页面结构，不改变各工具的算法
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ── Toast ── */
  var wrap;
  function toast(msg, ms) {
    if (!wrap) { wrap = document.createElement('div'); wrap.id = 'kd-toast-wrap'; document.body.appendChild(wrap); }
    var t = document.createElement('div');
    t.className = 'kd-toast';
    t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () {
      t.style.transition = 'opacity .3s, transform .3s';
      t.style.opacity = '0'; t.style.transform = 'translateY(8px)';
      setTimeout(function () { t.remove(); }, 320);
    }, ms || 2200);
  }
  window.kdToast = toast;

  /* ── 移动端菜单 ── */
  var navToggle = $('.nav-toggle'), nav = $('.nav');
  if (navToggle && nav) {
    navToggle.setAttribute('aria-label', '打开菜单');
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      nav.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (nav.classList.contains('open') && !nav.contains(e.target) && e.target !== navToggle) nav.classList.remove('open');
    });
    $$('.nav a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); }); });
  }

  /* ── 回车即计算：找到页面主按钮并触发 ── */
  var primary = $('.card .btn:not(.btn-outline)');
  if (primary) {
    $$('input, select').forEach(function (el) {
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); primary.click(); }
      });
    });
  }

  /* ── 结果数字滚动（监听 #r 与 .result-box 的数字变化） ── */
  function animateNumber(node, to) {
    var from = parseFloat(String(node.dataset.v || 0)) || 0;
    if (!isFinite(to) || Math.abs(to - from) < 0.005) { node.dataset.v = to; return; }
    var t0 = performance.now(), dur = 500;
    node.dataset.v = to;
    function step(t) {
      var k = Math.min((t - t0) / dur, 1);
      var v = from + (to - from) * (1 - Math.pow(1 - k, 3));
      node.textContent = fmtLike(node.textContent, v);
      if (k < 1) requestAnimationFrame(step);
      else node.textContent = fmtLike(node.textContent, to);
    }
    requestAnimationFrame(step);
  }
  function fmtLike(prev, v) {
    var dec = (String(prev).split('.')[1] || '').length;
    var fixed = dec > 0 ? v.toFixed(Math.min(dec, 2)) : Math.round(v).toString();
    return fixed.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  /* ── 复制结果 ── */
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast('已复制到剪贴板'); },
        function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast('已复制到剪贴板'); } catch (e) { toast('复制失败，请手动选择'); }
      ta.remove();
    }
  }

  /* ── 结果区自动加"复制"按钮 ── */
  function decorateResult(scope) {
    $$('.result-box', scope).forEach(function (box) {
      if (box.dataset.kdCopy) return;
      box.dataset.kdCopy = '1';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline btn-sm';
      btn.style.marginTop = '14px';
      btn.textContent = '复制结果';
      btn.addEventListener('click', function () {
        var txt = (box.innerText || '').replace(/\s+/g, ' ').trim();
        copyText(txt);
      });
      box.appendChild(btn);
    });
    // 纯文本结果块（如 #r）
    $$('#r').forEach(function (r) {
      if (r.dataset.kdCopy || !r.innerHTML.trim()) return;
      r.dataset.kdCopy = '1';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-outline btn-sm';
      btn.style.marginTop = '12px';
      btn.textContent = '复制结果';
      btn.addEventListener('click', function () { copyText((r.innerText || '').replace(/\s+/g, ' ').trim()); });
      r.appendChild(btn);
    });
  }

  /* ── 输入记忆（每页记住上次填的值） ── */
  var pageKey = 'kd.calc.' + (location.pathname.split('/').pop() || 'index');
  var fields = $$('input[id], select[id]').filter(function (el) {
    return el.type !== 'hidden' && el.id;
  });
  if (fields.length) {
    var saved = LS.get(pageKey, {});
    fields.forEach(function (el) {
      if (saved[el.id] !== undefined && el.type !== 'date') el.value = saved[el.id];
      el.addEventListener('change', function () {
        saved[el.id] = el.value; LS.set(pageKey, saved);
      });
    });
  }

  /* ── 结果变化监听：复制按钮 + 数字滚动 + Toast 提示 ── */
  var mo = new MutationObserver(function (muts) {
    var busy = false;
    muts.forEach(function (m) {
      $$('.big', m.target.nodeType === 1 ? m.target : m.target.parentElement || document).forEach(function (n) {
        var num = parseFloat(String(n.textContent).replace(/[^\d.-]/g, ''));
        if (!isNaN(num) && n.children.length === 0) { animateNumber(n, num); }
      });
      busy = true;
    });
    if (busy) setTimeout(function () { decorateResult(document); }, 60);
  });
  $$('.result-box, #r, .share-card').forEach(function (el) {
    mo.observe(el, { childList: true, subtree: true, characterData: true });
  });

  /* ── 回到顶部 ── */
  var top = document.createElement('div');
  top.className = 'kd-top';
  top.title = '回到顶部';
  top.innerHTML = '↑';
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  document.body.appendChild(top);
  window.addEventListener('scroll', function () {
    top.classList.toggle('show', window.scrollY > 480);
  }, { passive: true });

  /* ── 空状态提示：结果区尚未计算时给出引导 ── */
  document.addEventListener('DOMContentLoaded', function () { decorateResult(document); });

  /* ── 全局快捷键：? 打开帮助 ── */
  document.addEventListener('keydown', function (e) {
    if (e.key === '?' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      toast('提示：填写后按 Enter 即可直接计算');
    }
  });

  /* ── 页脚年份 ── */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ══════════════════════════════════════════════════════════
     v3 视觉层：滚动进度条 / 卡片聚光 / 入场动画 / 编号
     ══════════════════════════════════════════════════════════ */

  /* 滚动进度条 */
  var prog = document.createElement('div');
  prog.id = 'kd-progress';
  document.body.appendChild(prog);
  var onScroll = function () {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* 卡片编号 + 聚光跟随 */
  $$('.calc-card').forEach(function (c, i) {
    var n = document.createElement('span');
    n.className = 'idx';
    n.textContent = String(i + 1).padStart(2, '0');
    c.appendChild(n);
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
    c.addEventListener('mouseleave', function () {
      c.style.setProperty('--mx', '50%'); c.style.setProperty('--my', '0%');
    });
    c.classList.add('reveal');
    c.style.transitionDelay = Math.min(i, 12) * 0.04 + 's';
  });

  /* 入场动画 */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    $$('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
})();
