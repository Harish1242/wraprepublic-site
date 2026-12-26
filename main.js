(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var header = document.querySelector(".site-header");
  var SIGNUP_URL = "https://os.saarholdings.co.uk/api/public/launch-signup";
  var CONSENT_TEXT =
    "I agree to SAAR Convenience Store Ltd contacting me about the Heathhall opening and offers. Unsubscribe any time.";

  function sourceFromQuery() {
    var params = new URLSearchParams(window.location.search);
    var src = (params.get("src") || "").trim();
    return src || "website";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      nav.classList.toggle("is-open", !open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("is-open");
        toggle.focus();
      }
    });
  }

  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-shrunk", window.scrollY > 18);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  var slider = document.querySelector("[data-hero-slider]");
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(slider.querySelectorAll("[data-hero-dot]"));
    var pauseBtn = slider.querySelector("[data-hero-pause]");
    var index = 0;
    var playing = !reduceMotion;
    var timer = null;

    function show(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        slide.classList.toggle("is-active", i === index);
      });
      dots.forEach(function (dot, i) {
        var active = i === index;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-current", active ? "true" : "false");
      });
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    function start() {
      stop();
      if (!playing || slides.length < 2) return;
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5600);
    }

    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        show(i);
        start();
      });
    });

    if (pauseBtn) {
      pauseBtn.textContent = playing ? "Pause" : "Play";
      pauseBtn.setAttribute("aria-pressed", playing ? "false" : "true");
      pauseBtn.addEventListener("click", function () {
        playing = !playing;
        pauseBtn.textContent = playing ? "Pause" : "Play";
        pauseBtn.setAttribute("aria-pressed", playing ? "false" : "true");
        if (playing) start();
        else stop();
      });
    }

    show(0);
    start();
  }

  var ticker = document.querySelector("[data-ticker]");
  if (ticker) {
    var tickerPause = ticker.querySelector("[data-ticker-pause]");
    if (reduceMotion) ticker.classList.add("is-paused");
    if (tickerPause) {
      tickerPause.addEventListener("click", function () {
        var paused = ticker.classList.toggle("is-paused");
        tickerPause.textContent = paused ? "Play" : "Pause";
        tickerPause.setAttribute("aria-pressed", paused ? "true" : "false");
      });
    }
  }

  var tabList = document.querySelector("[data-menu-tabs]");
  if (tabList) {
    var tabs = Array.prototype.slice.call(tabList.querySelectorAll("[role='tab']"));
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-menu-card]"));
    var filters = Array.prototype.slice.call(document.querySelectorAll("[data-menu-filter]"));
    var activeTab = "wraps";
    var activeFilter = "all";

    function applyMenu() {
      cards.forEach(function (card) {
        var tabOk = card.getAttribute("data-category") === activeTab;
        var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
        var filterOk = activeFilter === "all" || tags.indexOf(activeFilter) !== -1;
        card.hidden = !(tabOk && filterOk);
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        activeTab = tab.getAttribute("data-tab");
        tabs.forEach(function (item) {
          var selected = item === tab;
          item.setAttribute("aria-selected", selected ? "true" : "false");
          item.tabIndex = selected ? 0 : -1;
        });
        applyMenu();
      });
    });

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeFilter = btn.getAttribute("data-menu-filter");
        filters.forEach(function (item) {
          item.classList.toggle("is-active", item === btn);
        });
        applyMenu();
      });
    });

    applyMenu();
  }

  function revealIfNear(el) {
    var rect = el.getBoundingClientRect();
    var viewH = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top < viewH * 0.96 && rect.bottom > 0) {
      el.classList.add("is-visible");
      return true;
    }
    return false;
  }

  function revealHashTarget() {
    var id = (window.location.hash || "").replace("#", "");
    if (!id) return;
    var target = document.getElementById(id);
    if (!target) return;
    target.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
    if (target.classList.contains("reveal")) target.classList.add("is-visible");
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px -6% 0px" }
    );
    document.querySelectorAll(".reveal").forEach(function (el) {
      if (!revealIfNear(el)) observer.observe(el);
    });
    revealHashTarget();
    window.addEventListener("hashchange", revealHashTarget);
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function ukMobile(value) {
    var compact = value.replace(/[\s()-]/g, "");
    return /^(07\d{9}|\+447\d{9}|00447\d{9})$/.test(compact);
  }

  function setError(form, name, message) {
    var field = form.querySelector("[name='" + name + "']");
    var error = form.querySelector("[data-error-for='" + name + "']");
    if (field) field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message || "";
  }

  function clearErrors(form) {
    ["name", "phone", "email", "postcode", "consent"].forEach(function (name) {
      setError(form, name, "");
    });
  }

  document.querySelectorAll("[data-launch-form]").forEach(function (form) {
    var card = form.closest(".signup-card") || form.parentElement;
    var status = form.querySelector("[data-form-status]");
    var sourceInput = form.querySelector("[name='source']");
    if (sourceInput) sourceInput.value = sourceFromQuery();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      clearErrors(form);
      if (status) {
        status.textContent = "";
        status.classList.remove("is-error");
      }

      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      var email = form.email.value.trim();
      var postcode = form.postcode.value.trim();
      var consent = form.consent.checked;
      var website = form.website.value;
      var valid = true;

      if (name.length < 2) {
        setError(form, "name", "Please enter your name.");
        valid = false;
      }
      if (!ukMobile(phone)) {
        setError(form, "phone", "Please enter a UK mobile number, for example 07700 900123.");
        valid = false;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError(form, "email", "Please enter a valid email address, or leave it blank.");
        valid = false;
      }
      if (!consent) {
        setError(form, "consent", "Please tick the box so we can contact you about the opening.");
        valid = false;
      }
      if (!valid) return;

      var payload = {
        brand: "wrap-republic",
        name: name,
        phone: phone,
        email: email,
        postcode: postcode,
        consent: true,
        source: sourceInput ? sourceInput.value : sourceFromQuery(),
        website: website
      };

      var submit = form.querySelector("[type='submit']");
      if (submit) submit.disabled = true;

      fetch(SIGNUP_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response.json().catch(function () {
            return {};
          }).then(function (data) {
            return { response: response, data: data };
          });
        })
        .then(function (result) {
          var code = result.response.status;
          var data = result.data || {};
          if ((code === 201 || code === 200) && data.ok) {
            if (card) card.classList.add("is-success");
            var success = card && card.querySelector("[data-success-source]");
            if (success) success.textContent = payload.source;
            return;
          }
          if (code === 429) {
            if (status) {
              status.textContent = "Too many sign-ups just now. Please wait a few minutes and try again.";
              status.classList.add("is-error");
            }
            return;
          }
          if (code === 400 && data.error) {
            var fields = data.error.fields || {};
            Object.keys(fields).forEach(function (key) {
              setError(form, key, fields[key]);
            });
            if (status) {
              status.textContent = data.error.message || "Please check the highlighted fields.";
              status.classList.add("is-error");
            }
            return;
          }
          if (status) {
            status.textContent = "We couldn't save your details just now. Please try again in a moment.";
            status.classList.add("is-error");
          }
        })
        .catch(function () {
          if (status) {
            status.textContent = "We couldn't save your details just now. Please try again in a moment.";
            status.classList.add("is-error");
          }
        })
        .then(function () {
          if (submit) submit.disabled = false;
        });
    });
  });

  document.querySelectorAll("[data-consent-copy]").forEach(function (el) {
    el.textContent = CONSENT_TEXT;
  });
})();
