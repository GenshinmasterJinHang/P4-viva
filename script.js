(function () {

  function createMod(total) {
    return function (value) {
      return ((value % total) + total) % total;
    };
  }

  function renderCoverflow(cards, activeIndex, classNames, mod) {
    cards.forEach(function (card, index) {
      classNames.forEach(function (name) { card.classList.remove(name); });
      if (index === activeIndex) { card.classList.add("active"); return; }
      var leftDistance = mod(activeIndex - index);
      var rightDistance = mod(index - activeIndex);
      if (rightDistance === 1) card.classList.add("next");
      else if (leftDistance === 1) card.classList.add("prev");
      else if (leftDistance < rightDistance) card.classList.add("hidden-left");
      else card.classList.add("hidden-right");
    });
  }

  function bindArrowNavigation(target, onPrev, onNext, preventDefault) {
    target.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { if (preventDefault) event.preventDefault(); onPrev(); }
      if (event.key === "ArrowRight") { if (preventDefault) event.preventDefault(); onNext(); }
    });
  }

  function bindHalfAreaClick(frame, onPrev, onNext, ignoreSelectorList, shouldIgnoreEvent) {
    frame.addEventListener("click", function (event) {
      if (typeof shouldIgnoreEvent === "function" && shouldIgnoreEvent(event)) return;
      if (ignoreSelectorList) {
        for (var i = 0; i < ignoreSelectorList.length; i++) {
          if (event.target.closest(ignoreSelectorList[i])) return;
        }
      }
      var rect = frame.getBoundingClientRect();
      if (event.clientX - rect.left < rect.width / 2) onPrev(); else onNext();
    });
  }

  function createAutoAdvance(root, onAdvance, delay) {
    var timerId = null;
    var hoverPaused = false;
    var manualPaused = false;

    function sync(forceReset) {
      if (forceReset && timerId !== null) { window.clearInterval(timerId); timerId = null; }
      if (hoverPaused || manualPaused) {
        if (timerId !== null) { window.clearInterval(timerId); timerId = null; }
        return;
      }
      if (timerId === null) timerId = window.setInterval(onAdvance, delay);
    }

    root.addEventListener("mouseover", function (event) {
      if (event.relatedTarget && root.contains(event.relatedTarget)) return;
      hoverPaused = true;
      sync();
    });
    root.addEventListener("mouseout", function (event) {
      if (event.relatedTarget && root.contains(event.relatedTarget)) return;
      hoverPaused = false;
      sync();
    });

    return {
      start: function () { manualPaused = false; sync(); },
      stop: function () { manualPaused = true; sync(); },
      restart: function () { manualPaused = false; sync(true); }
    };
  }


  function initScrollProgress() {
    var bar = document.querySelector(".scroll-progress");
    if (!bar) return;
    function update() {
      var doc = document.documentElement;
      var height = doc.scrollHeight - doc.clientHeight;
      var ratio = height > 0 ? (doc.scrollTop || document.body.scrollTop) / height : 0;
      bar.style.transform = "scaleX(" + ratio + ")";
    }
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    update();
  }

  function initScrollSpy() {
    var links = document.querySelectorAll(".side-nav-list a, .top-nav a");
    if (links.length === 0) return;

    var lookup = {};
    var entries = [];
    links.forEach(function (link) {
      var href = link.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      if (!lookup[href]) {
        var section = document.querySelector(href);
        if (!section) return;
        lookup[href] = { href: href, section: section, links: [] };
        entries.push(lookup[href]);
      }
      lookup[href].links.push(link);
    });
    if (entries.length === 0) return;

    function update() {
      var trigger = window.innerHeight * 0.35;
      var activeHref = entries[0].href;
      entries.forEach(function (entry) {
        if (entry.section.getBoundingClientRect().top <= trigger) activeHref = entry.href;
      });
      entries.forEach(function (entry) {
        entry.links.forEach(function (link) {
          link.classList.toggle("is-active", entry.href === activeHref);
        });
      });
    }
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    update();
  }

  function initSideNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var closeBtn = document.querySelector("[data-nav-close]");
    var backdrop = document.querySelector("[data-nav-backdrop]");
    var panel = document.getElementById("sideNav");
    var topNav = document.querySelector(".top-nav");
    if (!toggle || !panel || !backdrop) return;

    function setOpen(open) {
      panel.classList.toggle("open", open);
      backdrop.classList.toggle("open", open);
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      panel.setAttribute("aria-hidden", open ? "false" : "true");
      if (topNav) topNav.classList.toggle("nav-hidden", open && window.innerWidth > 1024);
    }

    if (window.bootstrap && window.bootstrap.Collapse) {
      var collapse = window.bootstrap.Collapse.getOrCreateInstance(panel, { toggle: false });

      function closePanel() {
        collapse.hide();
      }

      panel.addEventListener("show.bs.collapse", function () { setOpen(true); });
      panel.addEventListener("shown.bs.collapse", function () { setOpen(true); });
      panel.addEventListener("hide.bs.collapse", function () { setOpen(false); });
      panel.addEventListener("hidden.bs.collapse", function () { setOpen(false); });

      if (closeBtn) closeBtn.addEventListener("click", closePanel);
      backdrop.addEventListener("click", closePanel);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") closePanel(); });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 1024) closePanel();
      });
      panel.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", closePanel);
      });

      setOpen(panel.classList.contains("show"));
      return;
    }

    toggle.addEventListener("click", function () { setOpen(!panel.classList.contains("open")); });
    if (closeBtn) closeBtn.addEventListener("click", function () { setOpen(false); });
    backdrop.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) setOpen(false);
    });
    panel.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setOpen(false); });
    });
  }


  function initArticleSlider() {
    var slider = document.getElementById("articleSlider");
    if (!slider) return null;
    var track = slider.querySelector("[data-article-track]");
    var slides = track ? track.querySelectorAll(".article-slide") : [];
    if (!track || slides.length === 0) return null;

    var total = slides.length;
    var currentIndex = total > 1 ? 1 : 0;
    var isAnimating = false;
    var autoAdvance = null;

    if (total > 1) {
      var firstClone = slides[0].cloneNode(true);
      var lastClone = slides[total - 1].cloneNode(true);
      firstClone.setAttribute("aria-hidden", "true");
      lastClone.setAttribute("aria-hidden", "true");
      track.appendChild(firstClone);
      track.insertBefore(lastClone, track.firstElementChild);
    }

    function setIndex(index, smooth) {
      currentIndex = index;
      track.style.transition = smooth === false ? "none" : "transform 460ms cubic-bezier(0.2, 0.7, 0.2, 1)";
      track.style.transform = "translateX(-" + (currentIndex * 100) + "%)";
    }

    function go(dir, fromAuto) {
      if (total <= 1 || isAnimating) return;
      isAnimating = true;
      setIndex(currentIndex + dir, true);
      if (!fromAuto && autoAdvance) autoAdvance.restart();
    }

    var prevBtn = slider.querySelector(".article-prev");
    var nextBtn = slider.querySelector(".article-next");
    if (prevBtn) prevBtn.addEventListener("click", function () { go(-1, false); });
    if (nextBtn) nextBtn.addEventListener("click", function () { go(1, false); });

    track.addEventListener("transitionend", function (event) {
      if (event.target !== track || event.propertyName !== "transform") return;
      if (total > 1) {
        if (currentIndex === 0) setIndex(total, false);
        else if (currentIndex === total + 1) setIndex(1, false);
      }
      isAnimating = false;
    });

    slider.setAttribute("tabindex", "0");
    bindArrowNavigation(slider, function () { go(-1, false); }, function () { go(1, false); }, true);

    setIndex(currentIndex, false);
    if (total > 1) {
      autoAdvance = createAutoAdvance(slider, function () { go(1, true); }, 4800);
      autoAdvance.start();
    }

    return {
      reset: function () {
        isAnimating = false;
        setIndex(total > 1 ? 1 : 0, false);
        if (autoAdvance) autoAdvance.restart();
      }
    };
  }


  function initCoverflow(frame, opts) {
    var cards = frame.querySelectorAll(opts.cardSelector);
    if (cards.length < 4) return null;

    var classNames = ["active", "prev", "next", "hidden-left", "hidden-right"];
    var mod = createMod(cards.length);
    var activeIndex = 0;
    var autoAdvance = null;

    function paint(changeMeta) {
      renderCoverflow(cards, activeIndex, classNames, mod);
      if (opts.onChange) {
        opts.onChange(activeIndex, changeMeta || { previousIndex: activeIndex, reason: "init" });
      }
    }

    function go(step, fromAuto) {
      var previousIndex = activeIndex;
      activeIndex = mod(activeIndex + step);
      paint({ previousIndex: previousIndex, reason: fromAuto ? "auto" : "manual" });
      if (!fromAuto && autoAdvance) autoAdvance.restart();
    }

    var api = {
      getActiveIndex: function () { return activeIndex; },
      go: function (step) { go(step, false); },
      pauseAuto: function () { if (autoAdvance) autoAdvance.stop(); },
      resumeAuto: function () { if (autoAdvance) autoAdvance.start(); },
      reset: function () {
        if (opts.onReset) opts.onReset();
        activeIndex = 0;
        paint({ previousIndex: 0, reason: "reset" });
        if (autoAdvance) autoAdvance.restart();
      }
    };

    cards.forEach(function (card, index) {
      var img = card.querySelector("img");
      if (img) img.setAttribute("draggable", "false");
      if (opts.onInitCard) opts.onInitCard(card, index, api);
    });

    bindHalfAreaClick(
      frame,
      function () { go(-1, false); },
      function () { go(1, false); },
      opts.ignoreSelectors,
      opts.shouldIgnoreHalfAreaClick
    );

    frame.setAttribute("tabindex", "0");
    bindArrowNavigation(
      frame,
      function () { go(-1, false); },
      function () { go(1, false); },
      Boolean(opts.preventDefaultOnArrow)
    );

    paint({ previousIndex: 0, reason: "init" });
    autoAdvance = createAutoAdvance(frame, function () { go(1, true); }, opts.autoDelay || 5200);
    autoAdvance.start();

    return api;
  }

  function initFeaturedSlider() {
    var frame = document.getElementById("sliderFrame");
    if (!frame) return null;
    return initCoverflow(frame, {
      cardSelector: ".slide-card",
      autoDelay: 5200,
      preventDefaultOnArrow: false
    });
  }


  function initVideoTrailerShowcase() {
    var frame = document.getElementById("videoSliderFrame");
    if (!frame) return null;

    var sliderApi = null;
    var playingIndex = -1;
    var activeMediaIndex = -1;
    var fullscreenIndex = -1;
    var pseudoFullscreenIndex = -1;
    var allCards = frame.querySelectorAll(".video-card");

    function q(card, sel) { return card ? card.querySelector(sel) : null; }

    function indexOfCard(card) {
      for (var i = 0; i < allCards.length; i++) { if (allCards[i] === card) return i; }
      return -1;
    }

    function getFullscreenElement() {
      return document.fullscreenElement || document.webkitFullscreenElement || null;
    }

    function updateFullscreenButton(card, isOpen) {
      var button = q(card, ".video-fullscreen-button");
      if (!button) return;
      var label = q(button, ".video-fullscreen-label");
      var titleEl = q(card, ".video-card-meta h3");
      var title = titleEl ? titleEl.innerText.trim() : "trailer";
      button.setAttribute("aria-label", (isOpen ? "Exit fullscreen for " : "Enter fullscreen for ") + title);
      if (label) label.innerText = isOpen ? "EXIT" : "FULL";
    }

    function markCardFullscreen(card, on) {
      if (!card) return;
      card.classList.toggle("is-fullscreen", on);
      updateFullscreenButton(card, on);
    }

    function syncAutoAdvanceState() {
      if (!sliderApi) return;
      var fullscreenCard = fullscreenIndex !== -1 ? allCards[fullscreenIndex] : null;
      var mediaCard = activeMediaIndex !== -1 ? allCards[activeMediaIndex] : null;
      if (fullscreenCard || (mediaCard && mediaCard.classList.contains("is-playing"))) sliderApi.pauseAuto();
      else sliderApi.resumeAuto();
    }

    function clearFullscreenState(index) {
      var explicit = typeof index === "number";
      var targetIndex = explicit ? index : fullscreenIndex;
      var card = targetIndex !== -1 ? allCards[targetIndex] : null;
      var media = q(card, ".video-card-media");

      markCardFullscreen(card, false);
      if (media) media.classList.remove("is-pseudo-fullscreen");

      if (!explicit || targetIndex === fullscreenIndex) fullscreenIndex = -1;
      if (!explicit || targetIndex === pseudoFullscreenIndex) pseudoFullscreenIndex = -1;
      if (!getFullscreenElement() && pseudoFullscreenIndex === -1) {
        document.body.classList.remove("video-fullscreen-open");
      }
    }

    function enterPseudoFullscreen(card, index) {
      clearFullscreenState();
      var media = q(card, ".video-card-media");
      if (!media) return;
      markCardFullscreen(card, true);
      media.classList.add("is-pseudo-fullscreen");
      fullscreenIndex = index;
      pseudoFullscreenIndex = index;
      document.body.classList.add("video-fullscreen-open");
      syncAutoAdvanceState();
    }

    function exitDocumentFullscreen() {
      if (document.exitFullscreen) return document.exitFullscreen();
      if (document.webkitExitFullscreen) { document.webkitExitFullscreen(); return Promise.resolve(); }
      return Promise.resolve();
    }

    function requestCardFullscreen(card, index) {
      var media = q(card, ".video-card-media");
      var video = q(card, ".video-player");
      if (!media) return;

      if (fullscreenIndex === index) {
        if (pseudoFullscreenIndex === index) {
          clearFullscreenState(index);
          syncAutoAdvanceState();
        } else {
          exitDocumentFullscreen();
        }
        return;
      }

      clearFullscreenState();
      document.body.classList.add("video-fullscreen-open");
      sliderApi.pauseAuto();

      var candidates = [media, video];
      function tryAt(i) {
        if (i >= candidates.length) { enterPseudoFullscreen(card, index); return; }
        var el = candidates[i];
        if (!el) { tryAt(i + 1); return; }
        var result = null;
        try {
          if (el.requestFullscreen) result = el.requestFullscreen();
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
          else { tryAt(i + 1); return; }
        } catch (error) {
          console.error(error);
          tryAt(i + 1);
          return;
        }
        if (result && typeof result.catch === "function") {
          result.catch(function () { tryAt(i + 1); });
        } else {
          fullscreenIndex = index;
          markCardFullscreen(card, true);
        }
      }
      tryAt(0);
    }

    function handleFullscreenChange() {
      var element = getFullscreenElement();
      if (element) {
        var media = element.classList && element.classList.contains("video-card-media")
          ? element
          : element.closest(".video-card-media");
        var card = media ? media.closest(".video-card") : null;
        var index = card ? indexOfCard(card) : -1;
        if (index !== -1) {
          clearFullscreenState();
          fullscreenIndex = index;
          markCardFullscreen(card, true);
          document.body.classList.add("video-fullscreen-open");
          syncAutoAdvanceState();
        }
        return;
      }
      if (fullscreenIndex !== -1 && pseudoFullscreenIndex === -1) {
        var current = allCards[fullscreenIndex];
        var shouldResume = !(current && current.classList.contains("is-playing"));
        clearFullscreenState(fullscreenIndex);
        if (shouldResume) syncAutoAdvanceState();
        return;
      }
      if (pseudoFullscreenIndex === -1) document.body.classList.remove("video-fullscreen-open");
    }

    function stopCard(card, index, shouldReset) {
      if (!card) return;
      var video = q(card, ".video-player");
      if (fullscreenIndex === index) {
        if (pseudoFullscreenIndex === index) clearFullscreenState(index);
        else exitDocumentFullscreen();
      }
      if (video && !video.paused) video.pause();
      if (video && shouldReset) video.currentTime = 0;
      card.classList.remove("is-active-media", "is-playing");
      markCardFullscreen(card, false);
      if (playingIndex === index) playingIndex = -1;
      if (activeMediaIndex === index) activeMediaIndex = -1;
      if (pseudoFullscreenIndex === index) pseudoFullscreenIndex = -1;
      if (fullscreenIndex === index && !getFullscreenElement()) fullscreenIndex = -1;
      if (fullscreenIndex === -1 && pseudoFullscreenIndex === -1) {
        document.body.classList.remove("video-fullscreen-open");
      }
    }

    function stopAll(shouldReset) {
      allCards.forEach(function (card, index) { stopCard(card, index, shouldReset); });
    }

    function activateCard(card, index) {
      allCards.forEach(function (otherCard, otherIndex) {
        if (otherIndex !== index) stopCard(otherCard, otherIndex, false);
      });
      card.classList.add("is-active-media");
      activeMediaIndex = index;
    }

    sliderApi = initCoverflow(frame, {
      cardSelector: ".video-card",
      autoDelay: 5600,
      preventDefaultOnArrow: true,
      shouldIgnoreHalfAreaClick: function (event) {
        if (fullscreenIndex !== -1) return true;
        var activeCard = allCards[sliderApi ? sliderApi.getActiveIndex() : 0];
        if (activeCard && activeCard.classList.contains("is-playing")) return true;
        return Boolean(event.target.closest(".video-card-media"));
      },
      onChange: function (activeIndex, changeMeta) {
        if (changeMeta.previousIndex !== activeIndex && activeMediaIndex !== -1 && activeMediaIndex !== activeIndex) {
          stopCard(allCards[activeMediaIndex], activeMediaIndex, true);
        }
      },
      onInitCard: function (card, index, api) {
        var video = q(card, ".video-player");
        var playButton = q(card, ".video-play-button");
        var fullscreenButton = q(card, ".video-fullscreen-button");
        var media = q(card, ".video-card-media");

        updateFullscreenButton(card, false);

        if (video) {
          if (media) {
            media.addEventListener("click", function (event) { event.stopPropagation(); });
          }
          video.addEventListener("play", function () {
            if (index !== api.getActiveIndex()) return;
            activateCard(card, index);
            card.classList.add("is-playing");
            playingIndex = index;
            syncAutoAdvanceState();
          });
          video.addEventListener("pause", function () {
            if (video.ended || index !== api.getActiveIndex()) return;
            activateCard(card, index);
            card.classList.remove("is-playing");
            if (playingIndex === index) playingIndex = -1;
            syncAutoAdvanceState();
          });
          video.addEventListener("ended", function () {
            activateCard(card, index);
            card.classList.remove("is-playing");
            if (playingIndex === index) playingIndex = -1;
            syncAutoAdvanceState();
          });
        }

        if (playButton) {
          playButton.addEventListener("click", function (event) {
            event.stopPropagation();
            if (index !== api.getActiveIndex() || !video) return;
            activateCard(card, index);
            var p = video.play();
            if (p && typeof p.catch === "function") {
              p.catch(function () {
                stopCard(card, index, false);
                syncAutoAdvanceState();
              });
            }
          });
        }

        if (fullscreenButton) {
          fullscreenButton.addEventListener("click", function (event) {
            event.stopPropagation();
            if (index !== api.getActiveIndex()) return;
            activateCard(card, index);
            requestCardFullscreen(card, index);
          });
        }
      },
      onReset: function () { stopAll(true); }
    });

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && pseudoFullscreenIndex !== -1) {
        clearFullscreenState(pseudoFullscreenIndex);
        syncAutoAdvanceState();
      }
    });

    return sliderApi;
  }


  function initCarousel(root) {
    var track = root.querySelector("[data-carousel-track]");
    var slides = track ? track.querySelectorAll(".carousel-slide") : [];
    if (!track || slides.length === 0) return null;

    var prevBtn = root.querySelector("[data-carousel-prev]");
    var nextBtn = root.querySelector("[data-carousel-next]");
    var dotsWrap = root.querySelector("[data-carousel-dots]");
    var total = slides.length;
    var repeatBands = total > 1 ? 5 : 1;
    var centerBand = Math.floor(repeatBands / 2);
    var mod = createMod(total);
    var dots = [];
    var currentIndex = total > 1 ? total * centerBand : 0;
    var dragging = false;
    var moved = false;
    var startX = 0;
    var startScroll = 0;
    var autoAdvance = null;

    if (total > 1) {
      var fragment = document.createDocumentFragment();
      for (var band = 0; band < repeatBands; band += 1) {
        slides.forEach(function (slide) {
          var node = band === centerBand ? slide : slide.cloneNode(true);
          if (band !== centerBand) node.setAttribute("aria-hidden", "true");
          fragment.appendChild(node);
        });
      }
      track.innerHTML = "";
      track.appendChild(fragment);
    }

    function getStep() {
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.columnGap || style.gap || "0");
      return slides[0].getBoundingClientRect().width + gap;
    }

    function clampIndex(index) {
      if (total <= 1) return 0;
      if (!Number.isFinite(index)) return total * centerBand;
      return index;
    }

    function renderDots() {
      if (!dotsWrap) return;
      var logicalIndex = total <= 1 ? 0 : mod(currentIndex);
      dots.forEach(function (dot, index) {
        dot.classList.toggle("active", index === logicalIndex);
        dot.setAttribute("aria-current", index === logicalIndex ? "true" : "false");
      });
    }

    function goToVirtual(index, smooth) {
      currentIndex = clampIndex(index);
      var targetLeft = currentIndex * getStep();
      if (smooth === false) {
        var prevBehavior = track.style.scrollBehavior;
        track.style.scrollBehavior = "auto";
        track.scrollLeft = targetLeft;
        window.setTimeout(function () { track.style.scrollBehavior = prevBehavior; }, 0);
      } else {
        track.scrollTo({ left: targetLeft, behavior: "smooth" });
      }
      renderDots();
    }

    function goToLogical(index, smooth) {
      if (total <= 1) { goToVirtual(0, smooth); return; }
      goToVirtual(total * centerBand + mod(index), smooth);
    }

    function normalize() {
      if (total <= 1) return;
      var minSafe = total;
      var maxSafe = total * (repeatBands - 1) - 1;
      if (currentIndex < minSafe) goToVirtual(currentIndex + total * 2, false);
      else if (currentIndex > maxSafe) goToVirtual(currentIndex - total * 2, false);
    }

    function step(dir, fromAuto) {
      if (total <= 1) return;
      goToVirtual(currentIndex + dir, true);
      if (!fromAuto && autoAdvance) autoAdvance.restart();
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = "";
      slides.forEach(function (_, index) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Go to slide " + (index + 1));
        dot.addEventListener("click", function () {
          goToLogical(index, true);
          if (autoAdvance) autoAdvance.restart();
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }
    renderDots();

    if (prevBtn) prevBtn.addEventListener("click", function () { step(-1, false); });
    if (nextBtn) nextBtn.addEventListener("click", function () { step(1, false); });

    track.addEventListener("mousedown", function (event) {
      if (event.button !== 0) return;
      dragging = true;
      moved = false;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add("is-dragging");
      if (autoAdvance) autoAdvance.stop();
    });

    window.addEventListener("mousemove", function (event) {
      if (!dragging) return;
      var dx = event.clientX - startX;
      if (Math.abs(dx) > 3) moved = true;
      track.scrollLeft = startScroll - dx;
    });

    window.addEventListener("mouseup", function () {
      if (!dragging) return;
      dragging = false;
      track.classList.remove("is-dragging");
      if (moved) {
        var s = getStep();
        if (s > 0) {
          currentIndex = clampIndex(Math.round(track.scrollLeft / s));
          goToVirtual(currentIndex, true);
          normalize();
        }
      }
      if (autoAdvance) autoAdvance.start();
    });

    track.addEventListener("scroll", function () {
      if (dragging) return;
      window.clearTimeout(track._scrollTimer);
      track._scrollTimer = window.setTimeout(function () {
        var s = getStep();
        if (s <= 0) return;
        currentIndex = clampIndex(Math.round(track.scrollLeft / s));
        renderDots();
        normalize();
      }, 80);
    });

    window.addEventListener("resize", function () {
      normalize();
      goToVirtual(currentIndex, false);
    });
    track.addEventListener("dragstart", function (event) { event.preventDefault(); });

    goToVirtual(currentIndex, false);
    if (total > 1) {
      autoAdvance = createAutoAdvance(root, function () { step(1, true); }, 4200);
      autoAdvance.start();
    }

    return {
      goTo: function (logicalIndex, smooth) {
        goToLogical(logicalIndex, smooth);
        if (autoAdvance) autoAdvance.restart();
      }
    };
  }


  function initReviewVueApp() {
    var root = document.getElementById("reviewApp");
    if (!root || !window.Vue || !window.Vue.createApp) return false;

    function createEmptyReviewForm() {
      return {
        gamerTag: "",
        email: "",
        gameTitle: "",
        rating: null,
        reviewText: "",
        hasSpoilers: false
      };
    }

    window.Vue.createApp({
      data: function () {
        return {
          reviewSteps: [
            "Select the title you completed.",
            "Choose an overall score from 1 to 5.",
            "Write a detailed spoiler-safe review."
          ],
          games: [
            { key: "death-stranding", title: "Death Stranding", genre: "Action / Delivery Adventure", platform: "PC / PlayStation", score: 9.1 },
            { key: "gta5", title: "Grand Theft Auto V", genre: "Open World Action", platform: "PC / PlayStation / Xbox", score: 9.5 },
            { key: "senren-banka", title: "Senren Banka", genre: "Visual Novel / Romance", platform: "PC", score: 8.7 },
            { key: "resident-evil-7", title: "Resident Evil 7", genre: "Survival Horror", platform: "PC / PlayStation / Xbox", score: 9.0 },
            { key: "nier-automata", title: "NieR:Automata", genre: "Action RPG", platform: "PC / PlayStation / Xbox / Switch", score: 9.3 },
            { key: "cyberpunk-2077", title: "Cyberpunk 2077", genre: "Sci-Fi Open World RPG", platform: "PC / PlayStation / Xbox", score: 9.4 },
            { key: "elden-ring", title: "Elden Ring", genre: "Action RPG", platform: "PC / PlayStation / Xbox", score: 10.0 },
            { key: "stellar-blade", title: "Stellar Blade", genre: "Action Adventure", platform: "PlayStation", score: 8.9 },
            { key: "terraria", title: "Terraria", genre: "Sandbox Survival Adventure", platform: "PC / Console / Mobile", score: 9.0 },
            { key: "apex-legends", title: "Apex Legends", genre: "Hero Battle Royale FPS", platform: "PC / PlayStation / Xbox / Switch", score: 8.8 }
          ],
          ratings: [1, 2, 3, 4, 5],
          limits: {
            tagMin: 3,
            tagMax: 20,
            reviewMin: 30,
            reviewMax: 900
          },
          form: createEmptyReviewForm(),
          touched: {},
          submitted: false,
          successMessage: "",
          recentReviews: []
        };
      },
      computed: {
        selectedGame: function () {
          for (var i = 0; i < this.games.length; i += 1) {
            if (this.games[i].key === this.form.gameTitle) return this.games[i];
          }
          return null;
        },
        fieldMessages: function () {
          var messages = {};
          var tag = this.form.gamerTag.trim();
          var review = this.form.reviewText.trim();

          if (!tag) messages.gamerTag = "Gamer Tag is required.";
          else if (tag.length < this.limits.tagMin || tag.length > this.limits.tagMax) messages.gamerTag = "Gamer Tag must be between 3 and 20 characters.";
          else if (!/^[A-Za-z0-9_]+$/.test(tag)) messages.gamerTag = "Gamer Tag can only use letters, numbers, and underscore.";

          if (!this.form.email) messages.email = "Email is required.";
          else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email)) messages.email = "Please enter a valid email address.";

          if (!this.form.gameTitle) messages.gameTitle = "Please choose a game title to review.";
          if (!this.form.rating) messages.rating = "Please select an overall rating.";

          if (!review) messages.reviewText = "Review text is required.";
          else if (review.length < this.limits.reviewMin) messages.reviewText = "Review text must be at least 30 characters.";
          else if (review.length > this.limits.reviewMax) messages.reviewText = "Review text must be 900 characters or fewer.";

          return messages;
        },
        errorList: function () {
          var order = ["gamerTag", "email", "gameTitle", "rating", "reviewText"];
          var list = [];
          for (var i = 0; i < order.length; i += 1) {
            if (this.fieldMessages[order[i]]) list.push(this.fieldMessages[order[i]]);
          }
          return list;
        },
        hasErrors: function () {
          return this.errorList.length > 0;
        },
        hasStarted: function () {
          return Boolean(
            this.form.gamerTag ||
            this.form.email ||
            this.form.gameTitle ||
            this.form.rating ||
            this.form.reviewText ||
            this.form.hasSpoilers
          );
        },
        canPublish: function () {
          return this.hasStarted && !this.hasErrors;
        },
        reviewProgress: function () {
          return Math.min((this.form.reviewText.length / this.limits.reviewMax) * 100, 100);
        },
        reviewCounterClass: function () {
          return {
            "is-short": this.form.reviewText.length > 0 && this.form.reviewText.trim().length < this.limits.reviewMin,
            "is-full": this.form.reviewText.length >= this.limits.reviewMax
          };
        }
      },
      methods: {
        markTouched: function (field) {
          this.touched[field] = true;
          if (this.successMessage) this.successMessage = "";
        },
        shouldShowError: function (field) {
          return Boolean(this.fieldMessages[field] && (this.touched[field] || this.submitted));
        },
        fieldClass: function (field) {
          return { "is-invalid": this.shouldShowError(field) };
        },
        submitReview: function () {
          this.submitted = true;
          this.touched = { gamerTag: true, email: true, gameTitle: true, rating: true, reviewText: true };
          this.successMessage = "";

          if (this.hasErrors) {
            this.focusFirstInvalid();
            return;
          }

          this.recentReviews.unshift({
            id: Date.now(),
            gamerTag: this.form.gamerTag,
            gameTitle: this.selectedGame ? this.selectedGame.title : "Unknown Game",
            rating: this.form.rating,
            text: this.form.reviewText,
            hasSpoilers: this.form.hasSpoilers
          });
          if (this.recentReviews.length > 3) this.recentReviews.pop();
          this.successMessage = "Review published for this session.";
        },
        resetForm: function () {
          this.form = createEmptyReviewForm();
          this.touched = {};
          this.submitted = false;
          this.successMessage = "";
        },
        reviewExcerpt: function (text) {
          var clean = text.trim();
          return clean.length > 118 ? clean.slice(0, 115) + "..." : clean;
        },
        focusFirstInvalid: function () {
          this.$nextTick(function () {
            var first = root.querySelector(".is-invalid input, input.is-invalid, select.is-invalid, textarea.is-invalid");
            if (first && typeof first.focus === "function") first.focus();
          });
        }
      }
    }).mount(root);

    return true;
  }


  function initReviewFormValidation() {
    var form = document.querySelector(".review-form");
    if (!form) return null;
    if (form.hasAttribute("data-vue-managed")) return null;
    var summary = form.querySelector(".form-error-summary");
    if (!summary) return null;

    function isAllowedTagChar(code) {
      var isUpper = code >= 65 && code <= 90;
      var isLower = code >= 97 && code <= 122;
      var isDigit = code >= 48 && code <= 57;
      var isUnderscore = code === 95;
      return isUpper || isLower || isDigit || isUnderscore;
    }

    function validGamerTag(v) {
      for (var i = 0; i < v.length; i++) {
        if (!isAllowedTagChar(v.charCodeAt(i))) return false;
      }
      return true;
    }

    var fields = [
      {
        key: "gamerTag", evt: "input",
        el: form.querySelector("#gamer-tag"),
        validate: function (f) {
          var v = f.el.value.trim();
          if (!v) return "Gamer Tag is required.";
          if (v.length < 3 || v.length > 20) return "Gamer Tag must be between 3 and 20 characters.";
          if (!validGamerTag(v)) return "Gamer Tag can only use letters, numbers, and underscore.";
          return "";
        }
      },
      {
        key: "email", evt: "input",
        el: form.querySelector("#email"),
        validate: function (f) {
          var v = f.el.value.trim();
          if (!v) return "Email is required.";
          if (!f.el.checkValidity()) return "Please enter a valid email address.";
          return "";
        }
      },
      {
        key: "gameTitle", evt: "change",
        el: form.querySelector("#game-title"),
        validate: function (f) { return f.el.value ? "" : "Please choose a game title to review."; }
      },
      {
        key: "rating", evt: "change",
        el: form.querySelector(".rating-group"),
        inputs: form.querySelectorAll('input[name="rating"]'),
        validate: function (f) {
          for (var i = 0; i < f.inputs.length; i++) { if (f.inputs[i].checked) return ""; }
          return "Please select an overall rating.";
        }
      },
      {
        key: "reviewText", evt: "input",
        el: form.querySelector("#review-text"),
        validate: function (f) {
          var v = f.el.value.trim();
          var min = parseInt(f.el.getAttribute("minlength") || "0", 10);
          var max = parseInt(f.el.getAttribute("maxlength") || "900", 10);
          if (!v) return "Review text is required.";
          if (v.length < min) return "Review text must be at least " + min + " characters.";
          if (v.length > max) return "Review text must be " + max + " characters or fewer.";
          return "";
        }
      }
    ];

    for (var fi = 0; fi < fields.length; fi++) { if (!fields[fi].el) return null; }

    function validateField(f) {
      var message = f.validate(f);
      f.el.classList.toggle("is-invalid", Boolean(message));
      f.errorNode.innerText = message || "";
      f.errorNode.hidden = !message;
      f.lastMessage = message;
      return message;
    }

    function validateAll(shouldFocus) {
      fields.forEach(validateField);

      var errors = [];
      fields.forEach(function (f) { if (f.lastMessage) errors.push(f.lastMessage); });

      if (errors.length === 0) {
        summary.hidden = true;
        summary.innerHTML = "";
      } else {
        var html = "<p>Please fix the following fields before submitting:</p><ul>";
        for (var k = 0; k < errors.length; k++) html += "<li>" + errors[k] + "</li>";
        html += "</ul>";
        summary.hidden = false;
        summary.innerHTML = html;
      }

      if (errors.length > 0 && shouldFocus) {
        for (var j = 0; j < fields.length; j++) {
          if (fields[j].lastMessage) {
            var focusEl = fields[j].inputs ? fields[j].inputs[0] : fields[j].el;
            focusEl.focus();
            break;
          }
        }
      }
      return errors.length === 0;
    }

    fields.forEach(function (f) {
      var container = f.key === "rating" ? f.el : f.el.closest(".field-group");
      var msg = document.createElement("p");
      msg.className = "field-error-message";
      msg.setAttribute("data-error-for", f.key);
      msg.hidden = true;
      container.appendChild(msg);
      f.errorNode = msg;
      f.lastMessage = "";

      var targets = f.inputs || [f.el];
      for (var t = 0; t < targets.length; t++) {
        targets[t].addEventListener(f.evt, function () {
          validateField(f);
          if (!summary.hidden) validateAll(false);
        });
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      validateAll(true);
    });

    return { validateAll: validateAll };
  }


  async function initTableGameTooltip() {
    var rows = document.querySelectorAll(".table-wrap tbody tr[data-game-key]");
    if (rows.length === 0) return;

    var gameData;
    try {
      var response = await fetch("games.json");
      if (!response.ok) throw new Error("Could not load game tooltip data.");
      gameData = await response.json();
    } catch (error) {
      console.error(error);
      return;
    }

    var tooltip = document.createElement("div");
    tooltip.className = "game-tooltip";
    tooltip.setAttribute("aria-hidden", "true");
    tooltip.innerHTML =
      '<img alt="">' +
      '<h3></h3>' +
      '<div class="tt-meta">' +
        '<span class="tt-genre"></span>' +
        '<span class="tt-platform"></span>' +
        '<span class="tt-year"></span>' +
        '<span class="tt-score"></span>' +
      '</div>' +
      '<p class="tt-blurb"></p>';
    document.body.appendChild(tooltip);

    var refs = {
      img: tooltip.querySelector("img"),
      title: tooltip.querySelector("h3"),
      genre: tooltip.querySelector(".tt-genre"),
      platform: tooltip.querySelector(".tt-platform"),
      year: tooltip.querySelector(".tt-year"),
      score: tooltip.querySelector(".tt-score"),
      blurb: tooltip.querySelector(".tt-blurb")
    };

    var showTimer = null;
    var pendingX = 0;
    var pendingY = 0;
    var activeRow = null;

    function hide() {
      window.clearTimeout(showTimer);
      showTimer = null;
      activeRow = null;
      tooltip.classList.remove("is-visible");
    }

    function positionTooltip(x, y) {
      var pad = 16;
      var rect = tooltip.getBoundingClientRect();
      var left = x + 18;
      var top = y + 18;
      if (left + rect.width > window.innerWidth - pad) left = x - rect.width - 18;
      if (top + rect.height > window.innerHeight - pad) top = y - rect.height - 18;
      if (left < pad) left = pad;
      if (top < pad) top = pad;
      tooltip.style.left = left + "px";
      tooltip.style.top = top + "px";
    }

    function showFor(row) {
      var data = gameData[row.getAttribute("data-game-key")];
      if (!data) return;
      refs.img.src = data.image;
      refs.img.alt = data.title + " cover";
      refs.title.innerText = data.title;
      refs.genre.innerText = data.genre;
      refs.platform.innerText = data.platform;
      refs.year.innerText = data.year;
      refs.score.innerText = data.score + " / 10";
      refs.blurb.innerText = data.blurb;
      tooltip.classList.add("is-visible");
      positionTooltip(pendingX, pendingY);
    }

    rows.forEach(function (row) {
      row.addEventListener("mouseover", function (event) {
        if (activeRow === row && tooltip.classList.contains("is-visible")) return;
        pendingX = event.clientX;
        pendingY = event.clientY;
        window.clearTimeout(showTimer);
        tooltip.classList.remove("is-visible");
        activeRow = row;
        showTimer = window.setTimeout(function () { showFor(row); }, 800);
      });
      row.addEventListener("mouseout", function (event) {
        if (event.relatedTarget && row.contains(event.relatedTarget)) return;
        hide();
      });
    });
    window.addEventListener("scroll", hide);
    window.addEventListener("comparison-table:collapse", hide);
  }


  function initTableScrollbar() {
    var wrap = document.querySelector(".table-wrap");
    var shell = document.querySelector("[data-table-scrollbar]");
    if (!wrap || !shell) return null;

    var track = shell.querySelector(".table-scrollbar-track");
    var thumb = shell.querySelector(".table-scrollbar-thumb");
    if (!track || !thumb) return null;

    var dragging = false;
    var dragOffset = 0;

    function getMetrics() {
      var trackWidth = track.clientWidth;
      var overflow = Math.max(wrap.scrollWidth - wrap.clientWidth, 0);
      var thumbWidth = overflow > 0
        ? Math.max((trackWidth * wrap.clientWidth) / wrap.scrollWidth, 72)
        : trackWidth;
      var maxThumbOffset = Math.max(trackWidth - thumbWidth, 0);
      return { overflow: overflow, thumbWidth: thumbWidth, maxThumbOffset: maxThumbOffset };
    }

    function syncThumb() {
      var m = getMetrics();
      var offset = m.overflow > 0 ? (m.maxThumbOffset * wrap.scrollLeft) / m.overflow : 0;
      thumb.style.width = m.thumbWidth + "px";
      thumb.style.transform = "translateX(" + offset + "px)";
      shell.classList.toggle("is-disabled", m.overflow <= 0);
    }

    function scrollFromThumbOffset(offset) {
      var m = getMetrics();
      if (m.overflow <= 0) return;
      var clampedOffset = Math.min(Math.max(offset, 0), m.maxThumbOffset);
      var ratio = m.maxThumbOffset > 0 ? clampedOffset / m.maxThumbOffset : 0;
      wrap.scrollLeft = ratio * m.overflow;
    }

    thumb.addEventListener("mousedown", function (event) {
      if (event.button !== 0) return;
      if (shell.classList.contains("is-disabled")) return;
      dragging = true;
      dragOffset = event.clientX - thumb.getBoundingClientRect().left;
      shell.classList.add("is-dragging");
      event.preventDefault();
    });

    window.addEventListener("mousemove", function (event) {
      if (!dragging) return;
      var trackRect = track.getBoundingClientRect();
      scrollFromThumbOffset(event.clientX - trackRect.left - dragOffset);
    });

    window.addEventListener("mouseup", function () {
      if (!dragging) return;
      dragging = false;
      shell.classList.remove("is-dragging");
    });

    track.addEventListener("mousedown", function (event) {
      if (event.target === thumb || shell.classList.contains("is-disabled")) return;
      var trackRect = track.getBoundingClientRect();
      scrollFromThumbOffset(event.clientX - trackRect.left - thumb.offsetWidth / 2);
    });

    wrap.addEventListener("scroll", syncThumb);
    window.addEventListener("resize", syncThumb);
    if (window.ResizeObserver) {
      var resizeObserver = new ResizeObserver(syncThumb);
      resizeObserver.observe(wrap);
      resizeObserver.observe(track);
    }

    syncThumb();
    return { sync: syncThumb };
  }

  function initComparisonTableCollapse(tableScrollbar) {
    var section = document.getElementById("comparison");
    if (!section) return null;

    var toggle = section.querySelector("[data-table-toggle]");
    var panel = section.querySelector("[data-table-collapse]");
    var label = toggle ? toggle.querySelector(".table-toggle-label") : null;
    var tableWrap = section.querySelector(".table-wrap");
    if (!toggle || !panel) return null;

    var originalTabIndex = tableWrap ? tableWrap.getAttribute("tabindex") : null;

    function syncScrollbarAfterOpen() {
      if (!tableScrollbar || typeof tableScrollbar.sync !== "function") return;
      window.requestAnimationFrame(function () {
        tableScrollbar.sync();
        window.setTimeout(function () { tableScrollbar.sync(); }, 430);
      });
    }

    function setOpen(open) {
      section.classList.toggle("is-table-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      panel.setAttribute("aria-hidden", open ? "false" : "true");
      if (label) label.innerText = open ? "Hide Table" : "Show Table";

      if (tableWrap) {
        if (open) {
          if (originalTabIndex === null) tableWrap.removeAttribute("tabindex");
          else tableWrap.setAttribute("tabindex", originalTabIndex);
        } else {
          tableWrap.setAttribute("tabindex", "-1");
        }
      }

      if ("inert" in panel) panel.inert = !open;
      if (open) syncScrollbarAfterOpen();
      else window.dispatchEvent(new Event("comparison-table:collapse"));
    }

    setOpen(section.classList.contains("is-table-open"));
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    return { setOpen: setOpen };
  }


  initSideNav();
  initScrollProgress();
  initScrollSpy();
  initTableGameTooltip();
  var tableScrollbar = initTableScrollbar();
  initComparisonTableCollapse(tableScrollbar);

  var carouselInstances = [];
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var inst = initCarousel(root);
    if (inst) carouselInstances.push(inst);
  });

  var sliderList = [initArticleSlider(), initFeaturedSlider(), initVideoTrailerShowcase()];
  var sliders = [];
  for (var si = 0; si < sliderList.length; si++) {
    if (sliderList[si]) sliders.push(sliderList[si]);
  }

  var reviewVueMounted = initReviewVueApp();
  if (!reviewVueMounted) initReviewFormValidation();

  document.querySelectorAll("[data-home-link]").forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      carouselInstances.forEach(function (c) { c.goTo(0, false); });
      sliders.forEach(function (s) { s.reset(); });
    });
  });
})();
