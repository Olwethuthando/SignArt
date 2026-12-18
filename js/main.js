/* ===========================================================
   SIGN ART — SETTINGS
   Change ENQUIRY_EMAIL to the address that should receive
   website enquiries. (Uses FormSubmit.co — the first enquiry
   sends a one-time activation email to this address; click the
   link in it and all future enquiries arrive automatically.)
   =========================================================== */
const ENQUIRY_EMAIL = "admin@signartpr.co.za";

document.addEventListener("DOMContentLoaded", () => {
  // mobile menu
  const burger = document.querySelector(".burger");
  const menu = document.querySelector(".menu");
  const setMenu = open => {
    menu.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };
  if (burger) {
    burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
    menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      if (!a.parentElement.classList.contains("has-drop")) setMenu(false);
    }));
    window.addEventListener("resize", () => { if (window.innerWidth > 900) setMenu(false); });
  }
  document.querySelectorAll(".has-drop > a").forEach(a => a.addEventListener("click", e => {
    if (window.innerWidth <= 900) { e.preventDefault(); a.parentElement.classList.toggle("open"); }
  }));

  // reveal on scroll
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
  }), { threshold: .12 }) : null;
  document.querySelectorAll(".reveal").forEach(el => io ? io.observe(el) : el.classList.add("in"));

  // rotating hero word
  const rw = document.querySelector(".rot-word");
  if (rw && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const words = ["vehicles.", "workwear.", "signboards.", "glass.", "canvas.", "everything."]; let i = 0;
    rw.addEventListener("animationiteration", () => { i = (i + 1) % words.length; rw.textContent = words[i]; });
  }
  // count-up stats
  document.querySelectorAll("[data-count]").forEach(el => {
    const end = +el.dataset.count, suf = el.dataset.suffix || "", start = end > 1000 ? end - 60 : 0, t0 = performance.now();
    const step = now => { const k = Math.min(1, (now - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(start + (end - start) * e) + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });

  // footer year + email placeholders
  document.querySelectorAll("[data-year]").forEach(el => el.textContent = new Date().getFullYear());
  document.querySelectorAll("[data-email]").forEach(el => {
    el.textContent = ENQUIRY_EMAIL; if (el.tagName === "A") el.href = "mailto:" + ENQUIRY_EMAIL;
  });

  // gallery filters
  const btns = document.querySelectorAll(".filters button");
  btns.forEach(b => b.addEventListener("click", () => {
    btns.forEach(x => x.classList.remove("on")); b.classList.add("on");
    const f = b.dataset.filter;
    document.querySelectorAll(".gallery figure").forEach(fig =>
      fig.classList.toggle("hide", f !== "all" && fig.dataset.cat !== f));
  }));

  // lightbox
  const lb = document.querySelector(".lightbox");
  if (lb) {
    const img = lb.querySelector("img");
    document.querySelectorAll(".gallery figure").forEach(fig => fig.addEventListener("click", () => {
      const s = fig.querySelector("img"); img.src = s.src; img.alt = s.alt; lb.classList.add("open");
    }));
    lb.addEventListener("click", e => { if (e.target !== img) lb.classList.remove("open"); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });
  }

  // enquiry form
  const form = document.getElementById("enquiry-form");
  if (form) {
    const svc = new URLSearchParams(location.search).get("service");
    if (svc && form.service) [...form.service.options].forEach(o => { if (o.value === svc) o.selected = true; });
    const msg = form.querySelector(".form-msg");
    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (form._honey.value) return;
      const btn = form.querySelector("button[type=submit]");
      const data = Object.fromEntries(new FormData(form));
      data._subject = "Website enquiry: " + (data.service || "General") + " — " + data.name;
      data._template = "table";
      data._captcha = "false";
      btn.disabled = true; btn.textContent = "Sending…"; msg.className = "form-msg";
      try {
        const r = await fetch("https://formsubmit.co/ajax/" + ENQUIRY_EMAIL, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data)
        });
        if (!r.ok) throw 0;
        form.reset();
        msg.className = "form-msg ok";
        msg.textContent = "Thank you! Your enquiry has been sent. We'll get back to you within one business day.";
      } catch {
        const body = encodeURIComponent(`Name: ${data.name}\nPhone: ${data.phone}\nCompany: ${data.company}\nService: ${data.service}\n\n${data.message}`);
        msg.className = "form-msg err";
        msg.innerHTML = `Sorry, the message couldn't be sent right now. Please <a href="mailto:${ENQUIRY_EMAIL}?subject=${encodeURIComponent(data._subject)}&body=${body}" style="text-decoration:underline">email us directly</a> or call 017 826 0411.`;
      }
      btn.disabled = false; btn.textContent = "Send enquiry";
    });
  }
});
