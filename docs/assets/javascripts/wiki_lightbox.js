(function () {
  var overlay = null;
  var overlayImg = null;
  var overlayCaption = null;

  function ensureOverlay() {
    if (overlay) return;
    overlay = document.createElement("div");
    overlay.className = "ld-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");

    overlayImg = document.createElement("img");
    overlayImg.alt = "";
    overlayImg.addEventListener("click", function (ev) {
      ev.stopPropagation();
    });

    overlayCaption = document.createElement("div");
    overlayCaption.className = "ld-lightbox-caption";

    overlay.appendChild(overlayImg);
    overlay.appendChild(overlayCaption);
    overlay.addEventListener("click", closeLightbox);
    document.body.appendChild(overlay);

    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeLightbox();
    });
  }

  function closeLightbox() {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    overlayImg.removeAttribute("src");
  }

  function bindCardImages() {
    ensureOverlay();
    var imgs = document.querySelectorAll(".ld-card-media img, .ld-device-hero-media img");
    imgs.forEach(function (img) {
      if (img.dataset.ldLightboxBound === "1") return;
      img.dataset.ldLightboxBound = "1";
      img.addEventListener("click", function () {
        overlayImg.src = img.currentSrc || img.src;
        overlayImg.alt = img.alt || "";
        var card = img.closest(".ld-instrument-card, .ld-category-card");
        var titleEl = card ? card.querySelector(".ld-card-title") : document.querySelector("article h1");
        overlayCaption.textContent = titleEl ? titleEl.textContent : img.alt || "";
        overlay.classList.add("is-open");
      });
    });
  }

  if (typeof document$ !== "undefined" && document$ && typeof document$.subscribe === "function") {
    document$.subscribe(bindCardImages);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindCardImages);
  } else {
    bindCardImages();
  }
})();
