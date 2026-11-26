/* Human Archive — Student Programme Interactions
   Handles mobile navigation, hero verb toggles, rotating CTA words,
   FAQ accordion, scroll reveals, and application form validation. */

(function () {
  "use strict";

  /* 0. About Section Canvas handled by /scripts/about-robot-canvas.js */

  /* 0b. Populate [data-discord-link] and [data-primary-cta] from single config */
  function initSiteConfigLinks() {
    var discordLinks = [].slice.call(document.querySelectorAll("[data-discord-link]"));
    var primaryCtas = [].slice.call(document.querySelectorAll("[data-primary-cta]"));
    if (!discordLinks.length && !primaryCtas.length) return;

    fetch("/data/openings.json?v=3")
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data || !data.config) return;
        if (data.config.discordInviteUrl) {
          discordLinks.forEach(function (a) {
            a.setAttribute("href", data.config.discordInviteUrl);
          });
        }
        if (data.config.primaryCtaLabel || data.config.primaryCtaHref) {
          primaryCtas.forEach(function (a) {
            if (data.config.primaryCtaHref) {
              a.setAttribute("href", data.config.primaryCtaHref);
            }
            if (data.config.primaryCtaLabel) {
              var textEl = a.querySelector("[data-primary-cta-text]");
              if (textEl) textEl.textContent = data.config.primaryCtaLabel;
              else a.textContent = data.config.primaryCtaLabel;
            }
          });
        }
      })
      .catch(function () {});
  }

  /* 0c. Populate Campus Chapters from /data/pipeline.json */
  function initCampusChapters() {
    var grid = document.getElementById("chapters-grid");
    if (!grid) return;

    fetch("/data/pipeline.json?v=3")
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data || !data.campusChapters) return;
        var cc = data.campusChapters;
        var labelEl = document.getElementById("chapters-label");
        var tagEl = document.getElementById("chapters-tagline");
        if (labelEl && cc.label) labelEl.textContent = cc.label;
        if (tagEl && cc.tagline) tagEl.textContent = cc.tagline;

        if (Array.isArray(cc.steps)) {
          grid.innerHTML = cc.steps
            .map(function (s) {
              return (
                '<article class="ha-pillar-card">' +
                  '<div class="ha-pillar-meta">' +
                    "<span>" + String(s.num || "").replace(/</g, "&lt;") + "</span>" +
                    "<span>" + String(s.tag || "").replace(/</g, "&lt;") + "</span>" +
                  "</div>" +
                  '<h3 class="ha-pillar-title">' + String(s.title || "").replace(/</g, "&lt;") + "</h3>" +
                  '<p class="ha-pillar-desc">' + String(s.description || "").replace(/</g, "&lt;") + "</p>" +
                "</article>"
              );
            })
            .join("");
        }
      })
      .catch(function () {});
  }

  /* 0d. Teams Carousel (populated from /data/teams.json) */
  function initTeamsCarousel() {
    var track = document.getElementById("teams-track");
    var viewport = document.getElementById("teams-viewport");
    var prevBtn = document.getElementById("teams-prev");
    var nextBtn = document.getElementById("teams-next");
    var autoBtn = document.getElementById("teams-autoplay");
    if (!track || !viewport || !prevBtn || !nextBtn || !autoBtn) return;

    var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var index = 0;
    var items = [];
    var timer = null;

    function visibleCount() {
      return window.innerWidth <= 720 ? 1 : 2;
    }

    function maxIndex() {
      return Math.max(0, items.length - visibleCount());
    }

    function renderSlide() {
      var max = maxIndex();
      if (index > max) index = max;
      if (index < 0) index = 0;

      var firstCard = track.querySelector(".ha-team-card");
      if (firstCard) {
        var gap = 24;
        var stepPx = firstCard.getBoundingClientRect().width + gap;
        track.style.transform = "translateX(-" + index * stepPx + "px)";
      }

      prevBtn.disabled = index <= 0;
      prevBtn.setAttribute("aria-disabled", String(index <= 0));
      nextBtn.disabled = index >= max;
      nextBtn.setAttribute("aria-disabled", String(index >= max));
    }

    function stopAutoplay() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      autoBtn.setAttribute("aria-pressed", "false");
      autoBtn.setAttribute("aria-label", "Start carousel autoplay");
    }

    function startAutoplay() {
      if (reducedMotion || maxIndex() === 0) return;
      stopAutoplay();
      autoBtn.setAttribute("aria-pressed", "true");
      autoBtn.setAttribute("aria-label", "Pause carousel autoplay");
      timer = setInterval(function () {
        index = index >= maxIndex() ? 0 : index + 1;
        renderSlide();
      }, 4000);
    }

    function renderTeamGlyph(glyph) {
      var safeType = glyph === "rnd" || glyph === "arm" || glyph === "ops" ? glyph : "ops";
      return '<canvas class="ha-team-canvas" data-team-glyph="' + safeType + '" aria-hidden="true"></canvas>';
    }

    fetch("/data/teams.json?v=3")
      .then(function (res) {
        return res.ok ? res.json() : null;
      })
      .then(function (data) {
        if (!data || !Array.isArray(data.teams)) return;
        items = data.teams;

        var headingEl = document.getElementById("teams-heading");
        var introEl = document.getElementById("teams-intro");
        var countEl = document.getElementById("teams-count");
        if (headingEl && data.heading) headingEl.textContent = data.heading;
        if (introEl && data.intro) introEl.textContent = data.intro;
        if (countEl) countEl.textContent = String(items.length).padStart(2, "0") + " teams";

        track.innerHTML = items
          .map(function (t) {
            return (
              '<article class="ha-team-card">' +
                '<div class="ha-team-media ha-team-media--glyph">' +
                  '<div class="ha-team-glyph-wrap">' + renderTeamGlyph(t.glyph) + "</div>" +
                "</div>" +
                '<h3 class="ha-team-title">' + String(t.title || "").replace(/</g, "&lt;") + "</h3>" +
                '<p class="ha-team-desc">' + String(t.description || "").replace(/</g, "&lt;") + "</p>" +
              "</article>"
            );
          })
          .join("");

        renderSlide();
        if (window.initHumanArchiveTeamCanvases) {
          window.initHumanArchiveTeamCanvases(track);
        }
      })
      .catch(function () {});

    prevBtn.addEventListener("click", function () {
      stopAutoplay();
      if (index > 0) {
        index -= 1;
        renderSlide();
      }
    });

    nextBtn.addEventListener("click", function () {
      stopAutoplay();
      if (index < maxIndex()) {
        index += 1;
        renderSlide();
      }
    });

    autoBtn.addEventListener("click", function () {
      var active = autoBtn.getAttribute("aria-pressed") === "true";
      if (active) stopAutoplay();
      else startAutoplay();
    });

    viewport.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextBtn.click();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prevBtn.click();
      }
    });

    window.addEventListener("resize", renderSlide);
  }

  /* 1. Mobile Navigation Drawer */
  function initNav() {
    var toggle = document.getElementById("ha-menu-toggle");
    var nav = document.getElementById("ha-nav");
    if (!toggle || !nav) return;

    function closeNav() {
      nav.classList.remove("ha-open");
      toggle.setAttribute("aria-expanded", "false");
    }

    toggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("ha-open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("ha-open")) {
        closeNav();
        toggle.focus();
      }
    });
  }

  /* 2. Hero Verb Tap Toggle (touch devices) */
  function initHeroVerbs() {
    var verbs = [].slice.call(document.querySelectorAll("#hero-sub .verb"));
    verbs.forEach(function (v) {
      v.addEventListener("click", function () {
        var on = !v.classList.contains("is-on");
        verbs.forEach(function (x) {
          x.classList.remove("is-on");
        });
        v.classList.toggle("is-on", on);
      });
    });
  }

  /* 3. Rotating Action Verb in Hero & CTA Banner */
  function initRotatingWord() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var targets = [
      document.getElementById("ha-hero-verb"),
      document.getElementById("ha-cta-verb")
    ].filter(Boolean);
    if (!targets.length) return;

    var words = ["build", "collect", "ship"];
    var idx = 0;
    setInterval(function () {
      idx = (idx + 1) % words.length;
      targets.forEach(function (el) {
        el.textContent = words[idx];
      });
    }, 2400);
  }

  /* 4. FAQ Accordion (single-open) */
  function initFaqAccordion() {
    var list = document.getElementById("ha-faq-list");
    if (!list) return;

    var triggers = [].slice.call(list.querySelectorAll(".ha-faq-trigger"));
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var targetId = btn.getAttribute("aria-controls");
        var panel = document.getElementById(targetId);

        // Close all others
        triggers.forEach(function (other) {
          if (other !== btn) {
            other.setAttribute("aria-expanded", "false");
            var otherIcon = other.querySelector(".ha-faq-icon");
            if (otherIcon) otherIcon.textContent = "+";
            var otherPanel = document.getElementById(other.getAttribute("aria-controls"));
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        // Toggle current
        var nextState = !expanded;
        btn.setAttribute("aria-expanded", String(nextState));
        var icon = btn.querySelector(".ha-faq-icon");
        if (icon) icon.textContent = nextState ? "−" : "+";
        if (panel) panel.hidden = !nextState;
      });
    });
  }

  /* 5. Subtle Scroll Reveal */
  function initScrollReveal() {
    var items = [].slice.call(document.querySelectorAll(".ha-reveal"));
    if (!items.length) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      items.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 6. Application Form Validation & Mock Submission */
  function initApplicationForm() {
    var form = document.getElementById("campus-partner-form");
    var statusEl = document.getElementById("form-status");
    if (!form || !statusEl) return;

    function setFieldError(fieldName, message) {
      var input = form.elements[fieldName];
      if (!input) return;
      var wrapper = input.closest(".ha-field");
      var errEl = wrapper ? wrapper.querySelector(".ha-field-error") : null;
      if (wrapper) wrapper.classList.toggle("is-invalid", Boolean(message));
      if (errEl) errEl.textContent = message || "";
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validateField(input) {
      var name = input.name;
      var val = (input.value || "").trim();

      if (input.hasAttribute("required") && !val) {
        setFieldError(name, "This field is required.");
        return false;
      }

      if (name === "email" && val) {
        var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
        if (!emailOk) {
          setFieldError(name, "Enter a valid email address.");
          return false;
        }
      }

      if (name === "phone" && val) {
        var digits = val.replace(/\D/g, "");
        if (digits.length < 10) {
          setFieldError(name, "Enter a valid 10+ digit phone number.");
          return false;
        }
      }

      if (name === "socialUrl" && val) {
        var urlOk = /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(val);
        if (!urlOk) {
          setFieldError(name, "Enter a valid link (e.g. https://...).");
          return false;
        }
      }

      if (name === "memberCount" && val) {
        var num = Number(val);
        if (isNaN(num) || num < 1) {
          setFieldError(name, "Enter a valid member count.");
          return false;
        }
      }

      setFieldError(name, "");
      return true;
    }

    // Live validation on blur
    [].slice.call(form.elements).forEach(function (el) {
      if (el.name && el.type !== "submit") {
        el.addEventListener("blur", function () {
          validateField(el);
        });
        el.addEventListener("input", function () {
          if (el.closest(".ha-field") && el.closest(".ha-field").classList.contains("is-invalid")) {
            validateField(el);
          }
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      statusEl.hidden = true;

      var allValid = true;
      var firstInvalid = null;

      [].slice.call(form.elements).forEach(function (el) {
        if (el.name && el.type !== "submit") {
          var ok = validateField(el);
          if (!ok) {
            allValid = false;
            if (!firstInvalid) firstInvalid = el;
          }
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var payload = {
        orgName: form.elements.orgName.value.trim(),
        college: form.elements.college.value.trim(),
        location: form.elements.location.value.trim(),
        orgType: form.elements.orgType.value,
        memberCount: Number(form.elements.memberCount.value.trim()),
        contactName: form.elements.contactName.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        socialUrl: form.elements.socialUrl.value.trim(),
        builtWork: form.elements.builtWork.value.trim(),
        whyPartner: form.elements.whyPartner.value.trim(),
        submittedAt: new Date().toISOString()
      };

      // TODO: Replace this mock handler with your Google Sheets Web App,
      // Airtable API, or backend POST endpoint (e.g. fetch('/api/campus-apply', ...)).
      console.log("[Human Archive Student Programme Submission]", payload);

      statusEl.innerHTML =
        "<strong>Application received.</strong> Thank you, " +
        payload.contactName.replace(/</g, "&lt;") +
        ". Our Founders Office will review " +
        payload.orgName.replace(/</g, "&lt;") +
        "'s submission and respond within 7 business days.";
      statusEl.hidden = false;
      form.reset();
    });
  }

  /* 7. Host a Workshop Form (/community#host-a-workshop) */
  function initHostWorkshopForm() {
    var form = document.getElementById("host-workshop-form");
    var statusEl = document.getElementById("host-form-status");
    var topicSelect = document.getElementById("host-topic");
    if (!form || !statusEl) return;

    // Populate preferred workshop topic dropdown from /data/openings.json
    if (topicSelect) {
      fetch("/data/openings.json?v=3")
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .then(function (data) {
          if (data && Array.isArray(data.workshops)) {
            data.workshops.forEach(function (w) {
              var opt = document.createElement("option");
              opt.value = w.title;
              opt.textContent = w.title;
              topicSelect.appendChild(opt);
            });
          }
          var other = document.createElement("option");
          other.value = "Other / Custom Workshop";
          other.textContent = "Other / Custom Workshop";
          topicSelect.appendChild(other);
        })
        .catch(function () {});
    }

    function setErr(fieldName, message) {
      var input = form.elements[fieldName];
      if (!input) return;
      var wrapper = input.closest(".ha-field");
      var errEl = wrapper ? wrapper.querySelector(".ha-field-error") : null;
      if (wrapper) wrapper.classList.toggle("is-invalid", Boolean(message));
      if (errEl) errEl.textContent = message || "";
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }

    function validate(input) {
      var name = input.name;
      if (name === "_honey") return true;

      if (input.type === "checkbox") {
        if (input.hasAttribute("required") && !input.checked) {
          setErr(name, "Please confirm consent to continue.");
          return false;
        }
        setErr(name, "");
        return true;
      }

      var val = (input.value || "").trim();
      if (input.hasAttribute("required") && !val) {
        setErr(name, "This field is required.");
        return false;
      }
      if (name === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        setErr(name, "Enter a valid email address.");
        return false;
      }
      if (name === "phone" && val && val.replace(/\D/g, "").length < 10) {
        setErr(name, "Enter a valid 10+ digit phone number.");
        return false;
      }
      if (name === "participants" && val && (isNaN(Number(val)) || Number(val) < 1)) {
        setErr(name, "Enter expected participant count.");
        return false;
      }
      setErr(name, "");
      return true;
    }

    [].slice.call(form.elements).forEach(function (el) {
      if (el.name && el.type !== "submit" && el.name !== "_honey") {
        el.addEventListener("blur", function () {
          validate(el);
        });
        el.addEventListener("change", function () {
          validate(el);
        });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      statusEl.hidden = true;

      // Honeypot check
      if (form.elements._honey && form.elements._honey.value) {
        return;
      }

      var allValid = true;
      var firstInvalid = null;

      [].slice.call(form.elements).forEach(function (el) {
        if (el.name && el.type !== "submit" && el.name !== "_honey") {
          if (!validate(el)) {
            allValid = false;
            if (!firstInvalid) firstInvalid = el;
          }
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var payload = {
        role: form.elements.role.value,
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        phone: form.elements.phone.value.trim(),
        college: form.elements.college.value.trim(),
        location: form.elements.location.value.trim(),
        clubOrDept: form.elements.clubOrDept.value.trim(),
        orgType: form.elements.orgType ? form.elements.orgType.value : "",
        memberCount: form.elements.memberCount && form.elements.memberCount.value ? Number(form.elements.memberCount.value.trim()) : null,
        socialUrl: form.elements.socialUrl ? form.elements.socialUrl.value.trim() : "",
        builtWork: form.elements.builtWork ? form.elements.builtWork.value.trim() : "",
        workshopTopic: form.elements.workshopTopic.value,
        timeframe: form.elements.timeframe.value.trim(),
        participants: Number(form.elements.participants.value.trim()),
        note: form.elements.note.value.trim(),
        consent: form.elements.consent.checked,
        submittedAt: new Date().toISOString()
      };

      // TODO: Connect Google Sheets, Airtable, or backend endpoint for campus workshop requests.
      console.log("[Human Archive Host Workshop Request]", payload);

      statusEl.innerHTML =
        "<strong>Request received.</strong> Thank you, " +
        payload.name.replace(/</g, "&lt;") +
        ". Our team will review your campus workshop request for " +
        payload.college.replace(/</g, "&lt;") +
        " and follow up within 7 business days.";
      statusEl.hidden = false;
      form.reset();
    });
  }

  function initOpeningsAlertBar() {
    var toggle = document.getElementById("ha-alerts-toggle");
    var drawer = document.getElementById("ha-alerts-drawer");
    var form = document.getElementById("ha-alerts-form");
    var emailInput = document.getElementById("ha-alerts-email");
    var statusEl = document.getElementById("ha-alerts-status");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", function () {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      drawer.hidden = isOpen;
      if (!isOpen && emailInput) emailInput.focus();
    });

    if (form && emailInput && statusEl) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var val = emailInput.value.trim();
        if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          statusEl.textContent = "Please enter a valid email address.";
          statusEl.classList.add("is-error");
          statusEl.hidden = false;
          emailInput.focus();
          return;
        }
        statusEl.classList.remove("is-error");
        statusEl.innerHTML =
          "<strong>Alert active.</strong> New workshops, competitions, and internship updates will be noted for " +
          val.replace(/</g, "&lt;") +
          ".";
        statusEl.hidden = false;
        form.reset();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initSiteConfigLinks();
    initCampusChapters();
    initTeamsCarousel();
    initNav();
    initHeroVerbs();
    initRotatingWord();
    initFaqAccordion();
    initScrollReveal();
    initApplicationForm();
    initHostWorkshopForm();
    initOpeningsAlertBar();
  });
})();
