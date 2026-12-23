/* نسخ صلاحيات من مستخدم — زرار في شاشة المستخدمين (لماستر فقط).
   ملف مستقل: مش بيلمس كود البرنامج، ولو اتحذف السطر اللي بيحمّله البرنامج بيرجع زي ما كان. */
(function () {
  if (window.__pcInit) return;
  window.__pcInit = 1;

  function isMaster() {
    try { return typeof me !== "undefined" && me && me.role === "master_admin"; } catch (e) { return false; }
  }
  function users() {
    try { return (typeof PAGES !== "undefined" && PAGES && PAGES._us) || []; } catch (e) { return []; }
  }

  function build() {
    var cb = document.querySelector('[data-mb="um"]');
    if (!cb || document.getElementById("pcbox") || !isMaster()) return;
    var grid = cb.parentNode;
    if (!grid) return;
    var us = users().filter(function (u) { return u && Array.isArray(u.modules); });
    if (!us.length) return;

    var wrap = document.createElement("div");
    wrap.id = "pcbox";
    wrap.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:10px 0 8px";

    var sel = document.createElement("select");
    sel.id = "pcsel";
    sel.style.cssText = "flex:1;min-width:160px;padding:7px;border:1px solid #d8e2f2;border-radius:8px;font-family:inherit;font-size:13px";
    var opts = ['<option value="">نسخ صلاحيات من…</option>'];
    for (var i = 0; i < us.length; i++) {
      opts.push('<option value="' + us[i].id + '">' + (us[i].full_name || "") + (us[i].username ? " — " + us[i].username : "") + "</option>");
    }
    sel.innerHTML = opts.join("");

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn sm ghost";
    btn.textContent = "نسخ صلاحيات من مستخدم";

    var msg = document.createElement("div");
    msg.id = "pcm";
    msg.style.cssText = "font-size:12.5px;font-weight:700;color:#1b7a3d;width:100%";

    btn.onclick = function () {
      var id = sel.value;
      if (!id) { sel.focus(); return; }
      var src = null;
      for (var k = 0; k < us.length; k++) { if (us[k].id === id) { src = us[k]; break; } }
      if (!src) return;
      if (!confirm("هيتم ظبط التكات زي " + (src.full_name || "") + " — متأكد؟")) return;
      var mods = src.modules || [];
      var boxes = document.querySelectorAll('[data-mb="um"]');
      for (var j = 0; j < boxes.length; j++) {
        boxes[j].checked = mods.indexOf(boxes[j].value) >= 0;
      }
      msg.textContent = "التكات اتظبطت زي " + (src.full_name || "") + " — اضغط حفظ";
    };

    wrap.appendChild(sel);
    wrap.appendChild(btn);
    wrap.appendChild(msg);
    grid.parentNode.insertBefore(wrap, grid);
  }

  try {
    new MutationObserver(function () { setTimeout(build, 60); }).observe(document.body, { childList: true, subtree: true });
  } catch (e) {}
  setInterval(build, 1500);
})();
