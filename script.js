/* ==========================================================================
   Khidhari Solutions — shared script
   Loaded with `defer` on every page. No libraries, ~4 KB.

   1. Mobile menu (button, Escape key, click outside)
   2. Header background once the page scrolls
   3. Scroll reveals (skipped when the user prefers reduced motion)
   4. Contact form: validation + Formspree submit (apply.html only)
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Mobile menu -------------------------------------------------------- */
  var toggle = document.querySelector(".menu-toggle");
  var panel = document.getElementById("site-menu");

  function setMenu(open) {
    if (!toggle || !panel) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    panel.classList.toggle("is-open", open);
  }

  if (toggle && panel) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setMenu(open);
      if (open) {
        var first = panel.querySelector("a");
        if (first) first.focus();
      }
    });

    // Escape closes the menu and returns focus to the button
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        toggle.focus();
      }
    });

    // Clicking a link or anywhere outside closes the menu
    document.addEventListener("click", function (e) {
      if (toggle.getAttribute("aria-expanded") !== "true") return;
      if (e.target.closest("#site-menu a") || (!panel.contains(e.target) && !toggle.contains(e.target))) {
        setMenu(false);
      }
    });

    // Reset when resizing back to desktop
    window.matchMedia("(min-width: 861px)").addEventListener("change", function (mq) {
      if (mq.matches) setMenu(false);
    });
  }

  /* 2. Header background on scroll --------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* 3. Scroll reveals ------------------------------------------------------ */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var onReveal = function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target); // reveal once only
        }
      });
    };
    // Default: reveal a little after an element enters the viewport
    var io = new IntersectionObserver(onReveal, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    // data-reveal="edge": for items that sit at the very bottom of the first
    // screen (the hero strip), so they animate on load instead of waiting for a scroll
    var ioEdge = new IntersectionObserver(onReveal, { threshold: 0.2 });
    revealEls.forEach(function (el) {
      (el.getAttribute("data-reveal") === "edge" ? ioEdge : io).observe(el);
    });
  }

  /* 4. Contact form ------------------------------------------------------- */
  var form = document.getElementById("contact-form");
  if (!form) return;

  var statusEl = document.getElementById("form-status");
  var successEl = document.getElementById("form-success");
  var submitBtn = form.querySelector('button[type="submit"]');

  // Friendly messages for each field, in plain language
  var messages = {
    name: { valueMissing: "Please tell us your name." },
    email: {
      valueMissing: "Please add your email so we can reply.",
      typeMismatch: "That email doesn’t look right. Example: name@business.com"
    },
    website: { typeMismatch: "Please enter a full web address, starting with https://" },
    service: { valueMissing: "Please choose the service you’re most interested in." },
    message: {
      valueMissing: "Please tell us a little about your goal.",
      tooShort: "A little more detail helps us quote accurately (at least 20 characters)."
    }
  };

  function errorFor(field) {
    var v = field.validity;
    var m = messages[field.name] || {};
    if (v.valid) return "";
    if (v.valueMissing) return m.valueMissing || "This field is required.";
    if (v.typeMismatch) return m.typeMismatch || "Please check this field.";
    if (v.tooShort) return m.tooShort || "This is a bit short.";
    return field.validationMessage;
  }

  function showError(field) {
    var msg = errorFor(field);
    var out = document.getElementById(field.id + "-error");
    field.setAttribute("aria-invalid", msg ? "true" : "false");
    if (out) out.textContent = msg;
    return !msg;
  }

  // Use our own messages instead of the browser's pop-up bubbles
  form.setAttribute("novalidate", "");

  var fields = form.querySelectorAll("input:not([type=hidden]):not([name=_gotcha]), select, textarea");
  fields.forEach(function (field) {
    // Check once the user leaves a field, then live while they fix it
    field.addEventListener("blur", function () {
      if (field.value !== "" || field.dataset.touched) showError(field);
      field.dataset.touched = "1";
    });
    field.addEventListener("input", function () {
      if (field.getAttribute("aria-invalid") === "true") showError(field);
    });
  });

  function setStatus(text, isError) {
    statusEl.textContent = text;
    statusEl.classList.toggle("is-error", !!isError);
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setStatus("");

    // Validate everything and move focus to the first problem
    var firstBad = null;
    fields.forEach(function (field) {
      if (!showError(field) && !firstBad) firstBad = field;
    });
    if (firstBad) {
      setStatus("Please fix the highlighted fields and try again.", true);
      firstBad.focus();
      return;
    }

    // Guard against a missing Formspree ID during setup
    if (form.action.indexOf("YOUR_FORM_ID") !== -1) {
      setStatus("Sorry, this form isn’t accepting messages yet. Your message was not sent. Please check back soon.", true);
      return;
    }

    submitBtn.setAttribute("aria-busy", "true");
    submitBtn.disabled = true;
    var label = submitBtn.querySelector(".label-text");
    var original = label.textContent;
    label.textContent = "Sending…";

    fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" }
    })
      .then(function (res) {
        if (res.ok) {
          // Swap the form for the success panel and move focus to it
          form.hidden = true;
          successEl.hidden = false;
          successEl.focus();
          return;
        }
        return res.json().then(function (data) {
          var detail = data && data.errors ? data.errors.map(function (x) { return x.message; }).join(" ") : "";
          throw new Error(detail || "Server error");
        });
      })
      .catch(function (err) {
        setStatus("Sorry, your message didn’t send. " + (err && err.message && err.message !== "Failed to fetch" ? err.message + " " : "") +
          "Please check your connection and try again.", true);
      })
      .finally(function () {
        submitBtn.removeAttribute("aria-busy");
        submitBtn.disabled = false;
        label.textContent = original;
      });
  });
})();
