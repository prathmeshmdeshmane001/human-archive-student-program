/* Human Archive — Data-Driven FAQ Renderer, Category Pills & FAQPage JSON-LD
   Reads /data/faqs.json and renders into #faq-root based on:
   - data-faq-mode="landing" (renders items with isLanding: true)
   - data-faq-mode="categories" + data-faq-categories="Cat A|Cat B|..." */

(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function injectFaqJsonLd(items) {
    if (!items.length) return;
    var existing = document.getElementById("ha-faqpage-jsonld");
    if (existing) existing.remove();

    var ld = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": items.map(function (item) {
        return {
          "@type": "Question",
          "name": item.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.answer
          }
        };
      })
    };

    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ha-faqpage-jsonld";
    script.textContent = JSON.stringify(ld);
    document.head.appendChild(script);
  }

  function bindAccordion(listEl) {
    var triggers = [].slice.call(listEl.querySelectorAll(".ha-faq-trigger"));
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var expanded = btn.getAttribute("aria-expanded") === "true";
        var targetId = btn.getAttribute("aria-controls");
        var panel = document.getElementById(targetId);

        triggers.forEach(function (other) {
          if (other !== btn) {
            other.setAttribute("aria-expanded", "false");
            var otherIcon = other.querySelector(".ha-faq-icon");
            if (otherIcon) otherIcon.textContent = "+";
            var otherPanel = document.getElementById(other.getAttribute("aria-controls"));
            if (otherPanel) otherPanel.hidden = true;
          }
        });

        var nextState = !expanded;
        btn.setAttribute("aria-expanded", String(nextState));
        var icon = btn.querySelector(".ha-faq-icon");
        if (icon) icon.textContent = nextState ? "−" : "+";
        if (panel) panel.hidden = !nextState;
      });
    });
  }

  function renderFaqList(listEl, items) {
    listEl.innerHTML = items
      .map(function (item, i) {
        var panelId = "faq-panel-dyn-" + i;
        return (
          '<div class="ha-faq-item">' +
            '<button class="ha-faq-trigger" type="button" aria-expanded="false" aria-controls="' + panelId + '">' +
              "<span>" + escapeHtml(item.question) + "</span>" +
              '<span class="ha-faq-icon" aria-hidden="true">+</span>' +
            "</button>" +
            '<div class="ha-faq-panel" id="' + panelId + '" hidden>' +
              "<p>" + escapeHtml(item.answer) + "</p>" +
            "</div>" +
          "</div>"
        );
      })
      .join("");
    bindAccordion(listEl);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.getElementById("faq-root");
    if (!root) return;

    fetch("/data/faqs.json?v=2")
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load /data/faqs.json");
        return res.json();
      })
      .then(function (data) {
        var all = Array.isArray(data.faqs) ? data.faqs : [];
        var mode = root.getAttribute("data-faq-mode") || "landing";
        var catsAttr = root.getAttribute("data-faq-categories") || "";
        var allowedCats = catsAttr
          ? catsAttr.split("|").map(function (c) { return c.trim(); })
          : [];

        var visibleItems =
          mode === "landing"
            ? all.filter(function (f) { return Boolean(f.isLanding); })
            : allowedCats.length
            ? all.filter(function (f) { return allowedCats.indexOf(f.category) !== -1; })
            : all;

        var countEl = document.getElementById("faq-count");
        if (countEl) {
          countEl.textContent =
            String(visibleItems.length).padStart(2, "0") +
            (visibleItems.length === 1 ? " entry" : " entries");
        }

        injectFaqJsonLd(visibleItems);

        // Render category filter pills if more than 1 category in categories mode
        var pillsHtml = "";
        if (mode !== "landing" && allowedCats.length > 1) {
          var tabs = ["All"].concat(allowedCats);
          pillsHtml =
            '<div class="ha-faq-pills" role="tablist" aria-label="FAQ categories">' +
              tabs
                .map(function (cat, idx) {
                  var active = idx === 0;
                  return (
                    '<button type="button" role="tab" class="ha-tab' +
                    (active ? " is-active" : "") +
                    '" aria-selected="' +
                    String(active) +
                    '" data-faq-cat="' +
                    escapeHtml(cat) +
                    '">' +
                      escapeHtml(cat) +
                    "</button>"
                  );
                })
                .join("") +
            "</div>";
        }

        root.innerHTML =
          pillsHtml + '<div class="ha-faq-list" id="ha-faq-list"></div>';

        var listEl = document.getElementById("ha-faq-list");
        renderFaqList(listEl, visibleItems);

        // Bind category pill clicks + keyboard navigation
        var pillBtns = [].slice.call(root.querySelectorAll(".ha-faq-pills [role='tab']"));
        if (pillBtns.length) {
          pillBtns.forEach(function (btn, idx) {
            btn.addEventListener("click", function () {
              var selected = btn.getAttribute("data-faq-cat");
              pillBtns.forEach(function (b) {
                var isMatch = b === btn;
                b.classList.toggle("is-active", isMatch);
                b.setAttribute("aria-selected", String(isMatch));
              });
              var filtered =
                selected === "All"
                  ? visibleItems
                  : visibleItems.filter(function (f) { return f.category === selected; });
              renderFaqList(listEl, filtered);
              if (countEl) {
                countEl.textContent =
                  String(filtered.length).padStart(2, "0") +
                  (filtered.length === 1 ? " entry" : " entries");
              }
            });

            btn.addEventListener("keydown", function (e) {
              var nextIdx = null;
              if (e.key === "ArrowRight") nextIdx = (idx + 1) % pillBtns.length;
              else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + pillBtns.length) % pillBtns.length;
              else if (e.key === "Home") nextIdx = 0;
              else if (e.key === "End") nextIdx = pillBtns.length - 1;
              if (nextIdx !== null) {
                e.preventDefault();
                pillBtns[nextIdx].focus();
                pillBtns[nextIdx].click();
              }
            });
          });
        }
      })
      .catch(function (err) {
        console.error(err);
      });
  });
})();
