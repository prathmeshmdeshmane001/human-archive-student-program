/* Human Archive — Openings Portal & Detail Page Renderer
   Reads /data/openings.json and renders:
   1. /openings/index.html (TabBar counts, OpeningCard grids, empty states, hash sync)
   2. /openings/detail.html?slug=... (DetailHeader, OutlineTimeline, Details, Internship sections, JSON-LD) */

(function () {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatCount(n) {
    return String(n).padStart(2, "0");
  }

  // Supports optional ?mockDate=YYYY-MM-DD for deterministic QA testing of deadlines
  function getCurrentDate() {
    var params = new URLSearchParams(window.location.search);
    var mock = params.get("mockDate");
    if (mock) {
      var parsed = new Date(mock);
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }

  function getDeadlineStatus(item) {
    // Supports optional ?mockDeadline=YYYY-MM-DD for QA testing when registrationDeadline is empty
    var params = new URLSearchParams(window.location.search);
    var isoDeadline = params.get("mockDeadline") || item.registrationDeadline || item.expiryDate;
    if (!isoDeadline) return null;
    var deadline = new Date(isoDeadline);
    if (isNaN(deadline.getTime())) return null;

    var now = getCurrentDate();
    var diffMs = deadline.getTime() - now.getTime();
    var diffDays = diffMs / (1000 * 60 * 60 * 24);

    if (diffMs < 0) {
      var closedLabel = item.type === "Internship" ? "Applications closed" : "Round 1 closed";
      return { closed: true, label: closedLabel, tone: "closed" };
    }
    if (diffDays <= 3) {
      return { closed: false, label: "Closing soon", tone: "urgent" };
    }
    return { closed: false, label: "Open", tone: "open" };
  }

  function renderOpeningCard(item, config) {
    var chips = (item.metaChips || [])
      .slice(0, 3)
      .map(function (c) {
        return '<span class="ha-meta-chip">' + escapeHtml(c) + "</span>";
      })
      .join("");

    var status = getDeadlineStatus(item);
    var badges = [
      '<span class="ha-opening-tag">' + escapeHtml(item.type) + "</span>"
    ];

    if (item.isExternal) {
      badges.push('<span class="ha-badge ha-badge--external">External event</span>');
    }
    if (status) {
      badges.push(
        '<span class="ha-badge ha-badge--' + status.tone + '">' + escapeHtml(status.label) + "</span>"
      );
    }

    var creditHtml = "";
    if (item.type === "Workshop" && config && config.curriculumCredit) {
      creditHtml =
        '<p class="ha-card-credit">' + escapeHtml(config.curriculumCredit) + "</p>";
    }

    var organizerHtml = "";
    if (item.isExternal && item.organizer) {
      organizerHtml =
        '<p class="ha-card-organizer">Presented by ' + escapeHtml(item.organizer) + "</p>";
    }

    var detailHref = "/openings/detail.html?slug=" + encodeURIComponent(item.slug);
    var tbaHtml =
      item.type === "Hackathon" && !status
        ? '<p class="ha-card-dates">Dates to be announced</p>'
        : "";
    var ctaHtml;
    if (status && status.closed) {
      ctaHtml = item.type === "Internship"
        ? '<button type="button" class="ha-btn ha-btn--secondary ha-btn--sm" disabled aria-disabled="true">Applications closed</button>'
        : '<a class="ha-btn ha-btn--secondary ha-btn--sm" href="' + detailHref + '">View event details <span class="ha-btn-arrow" aria-hidden="true">↗</span></a>';
    } else {
      var btnText = item.type === "Internship" ? "View details" : "View details";
      ctaHtml =
        '<a class="ha-btn ha-btn--primary ha-btn--sm" href="' + detailHref + '">' +
          btnText + ' <span class="ha-btn-arrow" aria-hidden="true">↗</span>' +
        "</a>";
    }

    return (
      '<article class="ha-opening-card">' +
        '<div class="ha-opening-card-top">' + badges.join("") + "</div>" +
        '<h3 class="ha-opening-title">' + escapeHtml(item.title) + "</h3>" +
        organizerHtml +
        '<p class="ha-opening-summary">' + escapeHtml(item.summary) + "</p>" +
        '<div class="ha-meta-chips">' + chips + "</div>" +
        tbaHtml +
        creditHtml +
        '<div class="ha-opening-card-footer">' + ctaHtml + "</div>" +
      "</article>"
    );
  }

  function renderEmptyState() {
    return (
      '<div class="ha-empty-state">' +
        '<p class="ha-empty-label">STATUS · EMPTY</p>' +
        "<p>New openings coming soon</p>" +
      "</div>"
    );
  }

  function initTabs() {
    var tabbar = document.getElementById("openings-tabbar");
    if (!tabbar) return;

    var tabs = [].slice.call(tabbar.querySelectorAll(".ha-tab"));

    function setActiveTab(name) {
      tabs.forEach(function (t) {
        var match = t.getAttribute("data-tab") === name;
        t.classList.toggle("is-active", match);
        if (match) t.setAttribute("aria-current", "true");
        else t.removeAttribute("aria-current");
      });
    }

    function syncFromHash() {
      var hash = (window.location.hash || "#workshops-competitions").replace("#", "");
      if (hash === "workshops" || hash === "hackathons") hash = "workshops-competitions";
      if (["workshops-competitions", "internships"].indexOf(hash) !== -1) {
        setActiveTab(hash);
      }
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        setActiveTab(tab.getAttribute("data-tab"));
      });
      tab.addEventListener("keydown", function (e) {
        var nextIdx = null;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          tabs[nextIdx].focus();
          tabs[nextIdx].click();
        }
      });
    });

    window.addEventListener("hashchange", syncFromHash);
    syncFromHash();
  }

  function renderTrackStepper(title, tag, steps) {
    if (!Array.isArray(steps) || !steps.length) return "";
    return (
      '<div class="ha-track-panel">' +
        '<div class="ha-opening-card-top">' +
          '<span class="ha-opening-tag">' + escapeHtml(tag) + "</span>" +
        "</div>" +
        '<h3 class="ha-track-title">' + escapeHtml(title) + "</h3>" +
        '<ol class="ha-outline-timeline">' +
          steps
            .map(function (s, idx) {
              return (
                '<li class="ha-outline-item">' +
                  '<div class="ha-outline-meta">STAGE ' + formatCount(idx + 1) + "</div>" +
                  '<div class="ha-outline-body">' +
                    "<h4>" + escapeHtml(s.title) + "</h4>" +
                    "<p>" + escapeHtml(s.description) + "</p>" +
                  "</div>" +
                "</li>"
              );
            })
            .join("") +
        "</ol>" +
      "</div>"
    );
  }

  function renderHowWeHire(pipeline) {
    var root = document.getElementById("how-we-hire-root");
    if (!root || !pipeline) return;

    function renderCompactSteps(steps) {
      if (!Array.isArray(steps) || !steps.length) return "";
      return (
        '<ol class="ha-route-compact-list">' +
          steps
            .map(function (s) {
              return (
                '<li class="ha-route-compact-item">' +
                  "<strong>" + escapeHtml(s.title) + "</strong>" +
                  "<span>" + escapeHtml(s.description) + "</span>" +
                "</li>"
              );
            })
            .join("") +
        "</ol>"
      );
    }

    var workshopsCol =
      '<div class="ha-track-panel ha-track-panel--compact">' +
        '<div class="ha-opening-card-top"><span class="ha-opening-tag">ROUTE 01 · WORKSHOPS</span></div>' +
        '<h3 class="ha-track-title">Workshops</h3>' +
        renderCompactSteps(pipeline.workshopTrack) +
      "</div>";

    var competitionsCol =
      '<div class="ha-track-panel ha-track-panel--compact">' +
        '<div class="ha-opening-card-top"><span class="ha-opening-tag">ROUTE 02 · COMPETITIONS</span></div>' +
        '<h3 class="ha-track-title">Competitions &amp; Hackathons</h3>' +
        renderCompactSteps(pipeline.competitionTrack) +
      "</div>";

    var directCol =
      '<div class="ha-track-panel ha-track-panel--compact">' +
        '<div class="ha-opening-card-top"><span class="ha-opening-tag">ROUTE 03 · JOB PORTAL</span></div>' +
        '<h3 class="ha-track-title">Apply via Job Portal</h3>' +
        renderCompactSteps(pipeline.directInternshipTrack) +
        '<a class="ha-route-inline-link" href="#internships" id="how-we-hire-view-internships">View open internships →</a>' +
      "</div>";

    root.innerHTML =
      '<div class="ha-tracks-grid ha-tracks-grid--three">' +
        workshopsCol +
        competitionsCol +
        directCol +
      "</div>";

    var jumpBtn = document.getElementById("how-we-hire-view-internships");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", function () {
        var internTab = document.querySelector('#openings-tabbar [data-tab="internships"]');
        if (internTab) internTab.click();
      });
    }
  }

  function initListingPage(data, pipeline) {
    renderHowWeHire(pipeline);

    var categories = ["workshops", "hackathons", "internships"];
    var config = data.config || {};

    var combinedCount =
      (Array.isArray(data.workshops) ? data.workshops.length : 0) +
      (Array.isArray(data.hackathons) ? data.hackathons.length : 0);
    var combinedTabCountEl = document.getElementById("count-workshops-competitions");
    if (combinedTabCountEl) combinedTabCountEl.textContent = formatCount(combinedCount);

    categories.forEach(function (cat) {
      var items = Array.isArray(data[cat]) ? data[cat] : [];
      var tabCountEl = document.getElementById("count-" + cat);
      var secCountEl = document.getElementById("section-count-" + cat);
      var gridEl = document.getElementById("grid-" + cat);

      if (tabCountEl) tabCountEl.textContent = formatCount(items.length);
      if (secCountEl) {
        secCountEl.textContent =
          formatCount(items.length) + (items.length === 1 ? " entry" : " entries");
      }
      if (gridEl) {
        gridEl.innerHTML = items.length
          ? items
              .map(function (item) {
                return renderOpeningCard(item, config);
              })
              .join("")
          : renderEmptyState();
      }
    });

    initTabs();
  }

  function renderTimelineSection(title, items) {
    if (!Array.isArray(items) || !items.length) return "";
    return (
      '<section class="ha-detail-section">' +
        "<h3>" + escapeHtml(title) + "</h3>" +
        '<ol class="ha-outline-timeline">' +
          items
            .map(function (step) {
              return (
                '<li class="ha-outline-item">' +
                  '<div class="ha-outline-meta">' + escapeHtml(step.duration) + "</div>" +
                  '<div class="ha-outline-body">' +
                    "<h4>" + escapeHtml(step.title) + "</h4>" +
                    "<p>" + escapeHtml(step.description) + "</p>" +
                  "</div>" +
                "</li>"
              );
            })
            .join("") +
        "</ol>" +
      "</section>"
    );
  }

  function renderBulletSection(title, items) {
    if (!Array.isArray(items) || !items.length) return "";
    return (
      '<section class="ha-detail-section">' +
        "<h3>" + escapeHtml(title) + "</h3>" +
        '<ul class="bulleted">' +
          items
            .map(function (obj) {
              return "<li>" + escapeHtml(obj) + "</li>";
            })
            .join("") +
        "</ul>" +
      "</section>"
    );
  }

  function injectJobPostingJsonLd(item) {
    if (item.type !== "Internship") return;
    var existing = document.getElementById("ha-jobposting-jsonld");
    if (existing) existing.remove();

    var ld = {
      "@context": "https://schema.org",
      "@type": "JobPosting",
      "title": item.title,
      "description": item.opportunitySummary || item.summary,
      "datePosted": item.postedDate || undefined,
      "validThrough": item.expiryDate || undefined,
      "employmentType": item.employmentTypes && item.employmentTypes.length ? item.employmentTypes : ["INTERN"],
      "hiringOrganization": {
        "@type": "Organization",
        "name": "Human Archive",
        "sameAs": "https://www.humanarchive.ai"
      },
      "jobLocation": {
        "@type": "Place",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": item.location || "Bengaluru",
          "addressCountry": "IN"
        }
      }
    };

    // Leave salary out when compensation is empty
    if (item.compensation && item.compensation.trim()) {
      ld.baseSalary = {
        "@type": "MonetaryAmount",
        "currency": "INR",
        "value": {
          "@type": "QuantitativeValue",
          "value": item.compensation.trim()
        }
      };
    }

    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ha-jobposting-jsonld";
    script.textContent = JSON.stringify(ld);
    document.head.appendChild(script);
  }

  function initDetailPage(data, pipeline) {
    var root = document.getElementById("detail-root");
    if (!root) return;

    var config = data.config || {};
    var params = new URLSearchParams(window.location.search);
    var slug = params.get("slug");
    var all = []
      .concat(data.workshops || [], data.hackathons || [], data.internships || []);
    var item = all.find(function (entry) {
      return entry.slug === slug;
    });

    if (!item) {
      root.innerHTML =
        '<nav class="ha-breadcrumbs" aria-label="Breadcrumb">' +
          '<a href="/index.html">Student Program</a> / <a href="/openings/">Openings</a> / <span>Not Found</span>' +
        "</nav>" +
        '<h1 class="page-title">Opening not found</h1>' +
        '<p class="lede">The requested opening could not be found in the current catalog.</p>' +
        '<a class="ha-btn ha-btn--secondary" href="/openings/">← Back to all openings</a>';
      return;
    }

    document.title = item.title + " — Human Archive";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && item.summary) metaDesc.setAttribute("content", item.summary);

    injectJobPostingJsonLd(item);

    var d = item.detail || {};
    var status = getDeadlineStatus(item);

    // Header meta chips: for internships include location, workMode, durationRange, employmentTypes
    var headerChipsList =
      item.type === "Internship"
        ? [].concat(
            item.location ? [item.location] : [],
            item.workMode ? [item.workMode] : [],
            item.durationRange ? [item.durationRange] : [],
            item.employmentTypes || []
          )
        : item.metaChips || [];

    var chips = headerChipsList
      .map(function (c) {
        return '<span class="ha-meta-chip">' + escapeHtml(c) + "</span>";
      })
      .join("");

    var headerBadges = [
      '<span class="ha-opening-tag">' + escapeHtml(item.type) + "</span>"
    ];
    if (item.isExternal) {
      headerBadges.push('<span class="ha-badge ha-badge--external">External event</span>');
    }
    if (status) {
      headerBadges.push(
        '<span class="ha-badge ha-badge--' + status.tone + '">' + escapeHtml(status.label) + "</span>"
      );
    }

    var applyHref = item.isExternal ? (item.externalUrl || "#") : "#register-form";
    var applyLabel = d.registerLabel || (item.type === "Internship" ? "Apply now" : "Apply / Register");

    var ctaHtml = "";
    if (status && status.closed) {
      ctaHtml =
        '<button type="button" class="ha-btn ha-btn--secondary" disabled aria-disabled="true">' +
          escapeHtml(status.label) +
        "</button>";
    } else if (item.isExternal) {
      var extUrl = item.externalUrl || applyHref || "#";
      ctaHtml =
        '<a class="ha-btn ha-btn--primary" href="' + escapeHtml(extUrl) + '" target="_blank" rel="noopener noreferrer">' +
          escapeHtml(applyLabel) +
          ' <span class="ha-btn-arrow" aria-hidden="true">↗</span>' +
        "</a>";
    } else {
      ctaHtml =
        // TODO: Connect real registration / application form URL once live
        '<a class="ha-btn ha-btn--primary" href="' + escapeHtml(applyHref) + '">' +
          escapeHtml(applyLabel) +
          ' <span class="ha-btn-arrow" aria-hidden="true">↗</span>' +
        "</a>";
    }

    var datesLine = "";
    if (item.postedDateLabel || item.expiryDateLabel) {
      datesLine =
        '<p class="ha-detail-dates">' +
          (item.postedDateLabel ? "Posted: " + escapeHtml(item.postedDateLabel) : "") +
          (item.postedDateLabel && item.expiryDateLabel ? " &middot; " : "") +
          (item.expiryDateLabel ? "Listing expires: " + escapeHtml(item.expiryDateLabel) : "") +
        "</p>";
    } else if (item.type === "Hackathon" && !status) {
      datesLine = '<p class="ha-detail-dates">Dates to be announced</p>';
    }

    var html = [];

    // Breadcrumbs
    html.push(
      '<nav class="ha-breadcrumbs" aria-label="Breadcrumb">' +
        '<a href="/index.html">Student Program</a>' +
        ' <span aria-hidden="true">/</span> ' +
        '<a href="/openings/">Openings</a>' +
        ' <span aria-hidden="true">/</span> ' +
        "<span>" + escapeHtml(item.title) + "</span>" +
      "</nav>"
    );

    // DetailHeader
    html.push(
      '<header class="ha-detail-header">' +
        '<div class="ha-opening-card-top">' + headerBadges.join("") + "</div>" +
        '<h1 class="page-title">' + escapeHtml(item.title) + "</h1>" +
        (item.organizer ? '<p class="ha-card-organizer">Presented by ' + escapeHtml(item.organizer) + "</p>" : "") +
        '<p class="lede">' + escapeHtml(item.summary) + "</p>" +
        '<div class="ha-meta-chips">' + chips + "</div>" +
        datesLine +
        '<div class="ha-detail-actions">' +
          ctaHtml +
          '<a class="ha-btn ha-btn--secondary" href="/openings/">← Back to all openings</a>' +
        "</div>" +
      "</header>"
    );

    // External Event Notice (Hackathons)
    if (item.isExternal && item.externalNotice) {
      html.push(
        '<aside class="ha-note ha-external-notice" aria-label="External event notice">' +
          '<p class="ha-note-label">External Event</p>' +
          "<p>" + escapeHtml(item.externalNotice) + "</p>" +
        "</aside>"
      );
    }

    // Internship Section 1: The Opportunity
    if (item.opportunitySummary) {
      var oppParas = item.opportunitySummary
        .split(/\n\n+/)
        .map(function (p) {
          return "<p>" + escapeHtml(p) + "</p>";
        })
        .join("");
      var compLine =
        item.compensation && item.compensation.trim()
          ? '<p class="ha-compensation-line"><strong>Compensation:</strong> ' + escapeHtml(item.compensation) + "</p>"
          : "";
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>The Opportunity</h3>" +
          oppParas +
          compLine +
        "</section>"
      );
    }

    // Internship Section 2: About Human Archive
    if (item.aboutCompany) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>About Human Archive</h3>" +
          "<p>" + escapeHtml(item.aboutCompany) + "</p>" +
        "</section>"
      );
    }

    // Internship Section 3: Potential Internship Projects
    if (Array.isArray(item.projectAreas) && item.projectAreas.length) {
      html.push(
        '<section class="ha-detail-section ha-detail-section--wide">' +
          "<h3>Potential Internship Projects</h3>" +
          '<div class="ha-project-grid">' +
            item.projectAreas
              .map(function (proj, i) {
                return (
                  '<article class="ha-benefit-card">' +
                    '<span class="ha-benefit-num">AREA ' + formatCount(i + 1) + "</span>" +
                    '<h4 class="ha-benefit-title">' + escapeHtml(proj.title) + "</h4>" +
                    '<p class="ha-benefit-desc">' + escapeHtml(proj.description) + "</p>" +
                  "</article>"
                );
              })
              .join("") +
          "</div>" +
          (item.projectAreasNote
            ? '<p class="ha-project-note">' + escapeHtml(item.projectAreasNote) + "</p>"
            : "") +
        "</section>"
      );
    }

    // Internship Section 4: Candidate Profile
    if (item.candidateProfile) {
      var cp = item.candidateProfile;
      var cpRows = [
        ["Eligible years", Array.isArray(cp.eligibleYears) ? cp.eligibleYears.join(", ") : cp.eligibleYears],
        ["Preferred backgrounds", Array.isArray(cp.preferredBackgrounds) ? cp.preferredBackgrounds.join(", ") : cp.preferredBackgrounds],
        ["Preferred skills", cp.preferredSkills]
      ].filter(function (r) {
        return Boolean(r[1]);
      });

      if (cpRows.length) {
        html.push(
          '<section class="ha-detail-section">' +
            "<h3>Candidate Profile</h3>" +
            '<dl class="ha-details-table">' +
              cpRows
                .map(function (r) {
                  return (
                    '<div class="ha-details-row">' +
                      "<dt>" + escapeHtml(r[0]) + "</dt>" +
                      "<dd>" + escapeHtml(r[1]) + "</dd>" +
                    "</div>"
                  );
                })
                .join("") +
            "</dl>" +
          "</section>"
        );
      }
    }

    // Internship Section 5: Requirements
    html.push(renderBulletSection("Requirements", item.requirements));

    // Internship Perks (hidden when empty)
    html.push(renderBulletSection("Perks", item.perks));

    // Workshop / Hackathon About
    if (d.about) {
      var aboutTitle = item.type === "Workshop" ? "About this Workshop" : item.type === "Hackathon" ? "About the Hackathon" : "About";
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>" + aboutTitle + "</h3>" +
          "<p>" + escapeHtml(d.about) + "</p>" +
        "</section>"
      );
    }

    // Prize Pool (Hackathons)
    if (d.prizePool) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Prize Pool</h3>" +
          "<p>" + escapeHtml(d.prizePool) + "</p>" +
        "</section>"
      );
    }

    // Learning Objectives
    html.push(renderBulletSection("What You Will Learn", d.learningObjectives));

    // Topics Covered
    if (d.topicsCovered) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Topics Covered</h3>" +
          "<p>" + escapeHtml(d.topicsCovered) + "</p>" +
        "</section>"
      );
    }

    // Workshop Outline, Competition Timeline, or Internship How to Apply
    html.push(renderTimelineSection("Workshop Outline", d.outline));
    html.push(renderTimelineSection("Timeline", d.timeline));
    if (item.howToApply && Array.isArray(item.howToApply.steps)) {
      html.push(renderTimelineSection("How to Apply", item.howToApply.steps));
      if (item.howToApply.deadlineNote) {
        html.push(
          '<p class="ha-deadline-note">' + escapeHtml(item.howToApply.deadlineNote) + "</p>"
        );
      }
    }

    // Tracks (Hackathons)
    if (Array.isArray(d.tracks) && d.tracks.length) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Problem Tracks (" + d.tracks.length + ")</h3>" +
          '<div class="ha-meta-chips">' +
            d.tracks
              .map(function (t) {
                return '<span class="ha-meta-chip">' + escapeHtml(t) + "</span>";
              })
              .join("") +
          "</div>" +
        "</section>"
      );
    }

    // Submission Requirements & Eligibility (Hackathons)
    html.push(renderBulletSection("Round 1 Submission Requirements", d.submissionRequirements));
    html.push(renderBulletSection("Who Can Participate", d.eligibility));

    // Details Table (Workshops & Hackathons)
    if (d.courseDetails) {
      var cd = d.courseDetails;
      var rows = [
        ["Duration", cd.duration],
        ["Team size", cd.teamSize],
        ["Eligibility", cd.eligibilitySummary],
        ["Mode", cd.mode],
        ["Registration deadline", cd.deadlineLabel],
        ["Level", cd.level],
        ["Subject", cd.subject],
        ["Language", cd.language],
        ["Format", cd.format],
        ["Date and venue", cd.dateVenue],
        ["Price", cd.price, cd.priceHref],
        ["Contact", cd.contact],
        ["Certificate", d.certificate]
      ].filter(function (r) {
        return Boolean(r[1]);
      });

      var detailsTitle = item.type === "Workshop" ? "Workshop Details" : "Details";
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>" + detailsTitle + "</h3>" +
          '<dl class="ha-details-table">' +
            rows
              .map(function (r) {
                var val = r[2]
                  ? '<a href="' + escapeHtml(r[2]) + '">' + escapeHtml(r[1]) + "</a>"
                  : escapeHtml(r[1]);
                return (
                  '<div class="ha-details-row">' +
                    "<dt>" + escapeHtml(r[0]) + "</dt>" +
                    "<dd>" + val + "</dd>" +
                  "</div>"
                );
              })
              .join("") +
          "</dl>" +
        "</section>"
      );
    }

    // Prerequisites & Tools
    if (d.prerequisites) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Prerequisites</h3>" +
          "<p>" + escapeHtml(d.prerequisites) + "</p>" +
        "</section>"
      );
    }

    if (d.tools) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Tools and libraries</h3>" +
          "<p>" + escapeHtml(d.tools) + "</p>" +
        "</section>"
      );
    }

    // Optional Workshop Milestones, Graduation Project & Certificate Note
    if (Array.isArray(d.milestones) && d.milestones.length) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Post-Workshop Milestones</h3>" +
          '<ol class="ha-outline-timeline">' +
            d.milestones
              .map(function (m, idx) {
                return (
                  '<li class="ha-outline-item">' +
                    '<div class="ha-outline-meta">TASK ' + formatCount(idx + 1) + "</div>" +
                    '<div class="ha-outline-body">' +
                      "<h4>" + escapeHtml(m.title) + "</h4>" +
                      "<p>" + escapeHtml(m.description) + "</p>" +
                    "</div>" +
                  "</li>"
                );
              })
              .join("") +
          "</ol>" +
        "</section>"
      );
    }

    if (d.graduationProject) {
      var gp = d.graduationProject;
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Graduation Project</h3>" +
          "<h4>" + escapeHtml(gp.title) + "</h4>" +
          "<p>" + escapeHtml(gp.description) + "</p>" +
          (Array.isArray(gp.evaluationCriteria) && gp.evaluationCriteria.length
            ? '<ul class="bulleted">' +
                gp.evaluationCriteria
                  .map(function (c) {
                    return "<li>" + escapeHtml(c) + "</li>";
                  })
                  .join("") +
              "</ul>"
            : "") +
        "</section>"
      );
    }

    if (d.certificateNote) {
      html.push(
        '<section class="ha-detail-section">' +
          "<h3>Certificate</h3>" +
          "<p>" + escapeHtml(d.certificateNote) + "</p>" +
        "</section>"
      );
    }

    // Cross-link: "Where this can lead" (Workshops -> Workshop Track; HA-run Hackathons -> Competition Track; NEVER on external events)
    if (pipeline) {
      if (item.type === "Workshop" && Array.isArray(pipeline.workshopTrack)) {
        html.push(
          '<section class="ha-detail-section">' +
            "<h3>Where this can lead</h3>" +
            renderTrackStepper("The Workshop Track", "PIPELINE · WORKSHOPS", pipeline.workshopTrack) +
          "</section>"
        );
      } else if (item.type === "Hackathon" && !item.isExternal && Array.isArray(pipeline.competitionTrack)) {
        html.push(
          '<section class="ha-detail-section">' +
            "<h3>Where this can lead</h3>" +
            renderTrackStepper("The Competition Track", "PIPELINE · COMPETITIONS", pipeline.competitionTrack) +
          "</section>"
        );
      }
    }

    // Optional Curriculum Contributors (hidden when empty)
    if (Array.isArray(item.contributors) && item.contributors.length) {
      html.push(renderBulletSection("Curriculum contributors", item.contributors));
    }

    // Curriculum Attribution (Workshops only)
    if (item.type === "Workshop" && config.curriculumCredit) {
      html.push(
        '<aside class="ha-note ha-attribution-note" aria-label="Curriculum attribution">' +
          '<p class="ha-note-label">Curriculum Attribution</p>' +
          "<p>" + escapeHtml(config.curriculumCredit) + "</p>" +
        "</aside>"
      );
    }

    // Closing CTABanner for Internships
    if (item.type === "Internship") {
      html.push(
        '<section class="ha-cta-banner" aria-label="Apply for internship">' +
          '<div class="ha-cta-banner-copy">' +
            '<p class="eyebrow">Human Archive · Bengaluru</p>' +
            "<h2>Ready to build with the team?</h2>" +
            '<p class="ha-cta-sub">' + escapeHtml(item.durationRange || "Flexible duration") + "</p>" +
          "</div>" +
          ctaHtml +
        "</section>"
      );

      // Sticky mobile Apply bar
      html.push(
        '<div class="ha-mobile-sticky-cta">' + ctaHtml + "</div>"
      );
    }

    // Program-specific Registration / Application Form (#register-form)
    if (!item.isExternal && !(status && status.closed)) {
      html.push(renderProgramForm(item, data));
    }

    root.innerHTML = html.join("");

    if (!item.isExternal && !(status && status.closed)) {
      bindProgramForm(item);
    }
  }

  function renderProgramForm(item, data) {
    var isWorkshop = item.type === "Workshop";
    var isInternship = item.type === "Internship";
    var isHackathon = item.type === "Hackathon";

    var heading = isWorkshop
      ? "Register for a Workshop"
      : isInternship
      ? "Apply for an Internship"
      : "Register for Hackathon";
    var subtext = isWorkshop
      ? "Choose your workshop below and submit your details to reserve a seat."
      : isInternship
      ? "Select the internship role you are applying for and share your background."
      : "Submit your team details and preferred problem track.";
    var submitLabel = isWorkshop
      ? "Register for Workshop"
      : isInternship
      ? "Submit Application"
      : "Register Team";

    var programOptions = [];
    if (isWorkshop) {
      programOptions = (data.workshops || []).map(function (w) {
        return '<option value="' + escapeHtml(w.slug) + '"' + (w.slug === item.slug ? " selected" : "") + ">" + escapeHtml(w.title) + "</option>";
      });
    } else if (isInternship) {
      programOptions = (data.internships || []).map(function (i) {
        return '<option value="' + escapeHtml(i.slug) + '"' + (i.slug === item.slug ? " selected" : "") + ">" + escapeHtml(i.title) + "</option>";
      });
    } else if (isHackathon) {
      programOptions = (data.hackathons || []).map(function (h) {
        return '<option value="' + escapeHtml(h.slug) + '"' + (h.slug === item.slug ? " selected" : "") + ">" + escapeHtml(h.title) + "</option>";
      });
    }

    var selectLabel = isWorkshop
      ? "Select Workshop *"
      : isInternship
      ? "Select Internship Role *"
      : "Select Competition *";

    var extraFields = "";
    if (isWorkshop) {
      extraFields =
        '<div class="ha-field">' +
          '<label for="reg-year">Year &amp; Branch *</label>' +
          '<input id="reg-year" name="yearBranch" type="text" required placeholder="e.g. 3rd Year CSE">' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field">' +
          '<label for="reg-mode">Preferred Format *</label>' +
          '<select id="reg-mode" name="format" required>' +
            '<option value="">Select format</option>' +
            '<option value="In-person">In-person</option>' +
            '<option value="Online">Online</option>' +
            '<option value="Either">Either</option>' +
          "</select>" +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field ha-field--full">' +
          '<label for="reg-notes">Relevant experience (PyTorch, Python, ROS 2) *</label>' +
          '<textarea id="reg-notes" name="notes" required placeholder="Briefly share your familiarity with the prerequisites."></textarea>' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>";
    } else if (isInternship) {
      extraFields =
        '<div class="ha-field">' +
          '<label for="reg-grad">Degree &amp; Graduation Year *</label>' +
          '<input id="reg-grad" name="gradYear" type="text" required placeholder="e.g. B.Tech 2027">' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field">' +
          '<label for="reg-duration">Preferred Duration *</label>' +
          '<select id="reg-duration" name="duration" required>' +
            '<option value="">Select duration</option>' +
            '<option value="3 months">3 months</option>' +
            '<option value="6 months">6 months</option>' +
            '<option value="6-12 months">6–12 months</option>' +
          "</select>" +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field ha-field--full">' +
          '<label for="reg-portfolio">GitHub / LinkedIn / Portfolio URL *</label>' +
          '<input id="reg-portfolio" name="portfolioUrl" type="url" required placeholder="https://">' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field ha-field--full">' +
          '<label for="reg-notes">Projects &amp; why Human Archive *</label>' +
          '<textarea id="reg-notes" name="notes" required placeholder="Share 1–2 projects you have built and which internship area interests you most."></textarea>' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>";
    } else if (isHackathon) {
      var tracks = (item.detail && Array.isArray(item.detail.tracks)) ? item.detail.tracks : [];
      var trackOpts = tracks.map(function (t) {
        return '<option value="' + escapeHtml(t) + '">' + escapeHtml(t) + "</option>";
      }).join("");
      extraFields =
        '<div class="ha-field">' +
          '<label for="reg-team">Team Name *</label>' +
          '<input id="reg-team" name="teamName" type="text" required placeholder="Your team name">' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field">' +
          '<label for="reg-track">Problem Track *</label>' +
          '<select id="reg-track" name="track" required>' +
            '<option value="">Select track</option>' +
            trackOpts +
          "</select>" +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>" +
        '<div class="ha-field ha-field--full">' +
          '<label for="reg-notes">Simulation &amp; build pitch *</label>' +
          '<textarea id="reg-notes" name="notes" required placeholder="Briefly describe what your team plans to simulate and build."></textarea>' +
          '<span class="ha-field-error" aria-live="polite"></span>' +
        "</div>";
    }

    return (
      '<section id="register-form" class="ha-detail-section ha-register-section" aria-labelledby="reg-form-heading">' +
        '<div class="section-head">' +
          '<h2 id="reg-form-heading">' + escapeHtml(item.type) + " Registration</h2>" +
          '<span class="index-count">direct form</span>' +
        "</div>" +
        '<div class="ha-form-wrap">' +
          '<h3 class="section-heading">' + escapeHtml(heading) + "</h3>" +
          '<p class="section-lede">' + escapeHtml(subtext) + "</p>" +
          '<form class="ha-form" id="program-registration-form" novalidate>' +
            '<div class="honeypot" aria-hidden="true">' +
              '<input type="text" name="_honey" tabindex="-1" autocomplete="off">' +
            "</div>" +
            '<div class="ha-form-grid">' +
              '<div class="ha-field ha-field--full">' +
                '<label for="reg-program">' + selectLabel + "</label>" +
                '<select id="reg-program" name="programSlug" required>' +
                  programOptions.join("") +
                "</select>" +
                '<span class="ha-field-error" aria-live="polite"></span>' +
              "</div>" +
              '<div class="ha-field">' +
                '<label for="reg-name">Full Name *</label>' +
                '<input id="reg-name" name="name" type="text" required autocomplete="name" placeholder="Your full name">' +
                '<span class="ha-field-error" aria-live="polite"></span>' +
              "</div>" +
              '<div class="ha-field">' +
                '<label for="reg-email">Email *</label>' +
                '<input id="reg-email" name="email" type="email" required autocomplete="email" placeholder="you@college.edu.in">' +
                '<span class="ha-field-error" aria-live="polite"></span>' +
              "</div>" +
              '<div class="ha-field">' +
                '<label for="reg-phone">Phone *</label>' +
                '<input id="reg-phone" name="phone" type="tel" required autocomplete="tel" placeholder="+91 98XXXXXXXX">' +
                '<span class="ha-field-error" aria-live="polite"></span>' +
              "</div>" +
              '<div class="ha-field">' +
                '<label for="reg-college">College / University *</label>' +
                '<input id="reg-college" name="college" type="text" required placeholder="Full institution name">' +
                '<span class="ha-field-error" aria-live="polite"></span>' +
              "</div>" +
              extraFields +
            "</div>" +
            '<button type="submit" class="ha-btn ha-btn--primary">' + escapeHtml(submitLabel) + "</button>" +
            '<div class="ha-form-status" id="reg-form-status" role="status" aria-live="polite" hidden></div>' +
          "</form>" +
        "</div>" +
      "</section>"
    );
  }

  function bindProgramForm(item) {
    var form = document.getElementById("program-registration-form");
    var statusEl = document.getElementById("reg-form-status");
    if (!form || !statusEl) return;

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
      if (name === "portfolioUrl" && val && !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(val)) {
        setErr(name, "Enter a valid URL (e.g. https://...).");
        return false;
      }
      setErr(name, "");
      return true;
    }

    [].slice.call(form.elements).forEach(function (el) {
      if (el.name && el.type !== "submit" && el.name !== "_honey") {
        el.addEventListener("blur", function () { validate(el); });
        el.addEventListener("change", function () { validate(el); });
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      statusEl.hidden = true;
      if (form.elements._honey && form.elements._honey.value) return;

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

      var payload = { type: item.type, submittedAt: new Date().toISOString() };
      [].slice.call(form.elements).forEach(function (el) {
        if (el.name && el.type !== "submit" && el.name !== "_honey") {
          payload[el.name] = el.value.trim();
        }
      });

      // TODO: Connect Google Sheets, Airtable, or backend endpoint for program registrations.
      console.log("[Human Archive Program Registration]", payload);

      var selectedOpt = form.elements.programSlug.options[form.elements.programSlug.selectedIndex];
      var progTitle = selectedOpt ? selectedOpt.textContent : item.title;
      statusEl.innerHTML =
        "<strong>Submission received.</strong> Thank you, " +
        escapeHtml(payload.name) +
        ". Your " + escapeHtml(item.type.toLowerCase()) + " registration for <em>" +
        escapeHtml(progTitle) +
        "</em> has been recorded.";
      statusEl.hidden = false;
      form.reset();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    Promise.all([
      fetch("/data/openings.json?v=3").then(function (res) {
        if (!res.ok) throw new Error("Failed to load /data/openings.json");
        return res.json();
      }),
      fetch("/data/pipeline.json?v=5")
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .catch(function () {
          return null;
        })
    ])
      .then(function (results) {
        var data = results[0];
        var pipeline = results[1];
        if (document.getElementById("openings-tabbar")) {
          initListingPage(data, pipeline);
        }
        if (document.getElementById("detail-root")) {
          initDetailPage(data, pipeline);
        }
      })
      .catch(function (err) {
        console.error(err);
      });
  });
})();
