/**
 * Human Archive — Blog Post Metadata & Archive Ledger Renderer
 * Ported directly from the Human Archive site index.
 */
(function () {
  "use strict";

  var BLOG_POSTS = [
    {
      date: "November 2026",
      title: "HAPTIC: Human Archive Pose Transformer for Interaction Capture",
      description: "We built HAPTIC, our own stereo hand pose model, trained on our own motion capture and real-world video. It reaches 9.0 mm absolute MPJPE and outperforms every other model we evaluated in hand placement and stability.",
      url: "https://www.humanarchive.ai/haptic.html"
    },
    {
      date: "November 2026",
      title: "HARD-3: What Is the Best Data for VLAs?",
      description: "We pretrained one vision-language-action model on different combinations of head camera, wrist cameras, depth, and 3D hand tracking, using up to 240 hours of Human Archive data, and ran 800 real-robot trials to see which ones matter.",
      url: "https://www.humanarchive.ai/hard3.html"
    },
    {
      date: "October 2026",
      title: "HARD-2: 100 Hours of Human Archive Data vs. EgoVerse Pretraining on a Real Robot",
      description: "Human Archive data had the highest task success on objects the robot saw during fine-tuning, and we saw our largest win on objects it had never seen during fine-tuning.",
      url: "https://www.humanarchive.ai/hard2.html"
    },
    {
      date: "September 2026",
      title: "HARD-1: 7 Hours of Human Archive Data Outperforms 17 Hours of Public Baselines",
      description: "A controlled ablation isolating only the pre-training data mixture: Human Archive data alone reaches 85.0% task success versus 50.0% for four public manipulation datasets combined, with the model, fine-tuning, and evaluation held identical across every condition.",
      url: "https://www.humanarchive.ai/hard1.html"
    },
    {
      date: "August 2026",
      title: "Ego500: Densely Annotated Egocentric Video of Real-World Work",
      description: "A 500-hour release spanning diverse real-world work environments, with more than 310,000 densely annotated action steps and our end-to-end annotation and quality-control pipeline.",
      url: "https://www.humanarchive.ai/ego500.html"
    },
    {
      date: "August 2026",
      title: "HA-SLAM: State-of-the-Art Egocentric Visual-Inertial SLAM",
      description: "Our stereo-inertial SLAM system designed specifically for fast, difficult egocentric human motion, achieving state-of-the-art tracking completeness and trajectory accuracy in our evaluation.",
      url: "https://www.humanarchive.ai/ha-slam.html"
    }
  ];

  function renderBlogList(container) {
    if (!container) return;
    var MON = {
      January: "01", February: "02", March: "03", April: "04", May: "05", June: "06",
      July: "07", August: "08", September: "09", October: "10", November: "11", December: "12"
    };
    var n = BLOG_POSTS.length;
    container.innerHTML = BLOG_POSTS.map(function (post, i) {
      var parts = post.date.split(" ");
      var date = MON[parts[0]] ? parts[1] + "." + MON[parts[0]] : post.date;
      var id = "HA-" + String(n - i).padStart(3, "0");
      return (
        '<a class="blog-entry" href="' + post.url + '" target="_blank" rel="noopener noreferrer">' +
          '<span class="blog-id">' + id + "</span>" +
          '<div class="blog-body">' +
            '<h3 class="blog-title">' + post.title + "</h3>" +
            '<p class="blog-desc">' + post.description + "</p>" +
          "</div>" +
          '<span class="blog-date">' + date + "</span>" +
        "</a>"
      );
    }).join("");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var listEl = document.getElementById("blog-list");
    var countEl = document.getElementById("blog-count");
    if (listEl) renderBlogList(listEl);
    if (countEl) countEl.textContent = String(BLOG_POSTS.length).padStart(2, "0") + " entries";
  });
})();
