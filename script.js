(() => {
  "use strict";

  const chordSets = {
    C: {
      label: "C major",
      chords: ["C", "Dm", "Em", "F", "G", "Am", "Bdim"],
      degrees: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
      quality: ["Мажор", "Минор", "Минор", "Мажор", "Мажор", "Минор", "Уменьш."],
      examples: {
        soft: ["Am", "F", "C", "G"],
        dreamy: ["C", "Em", "Am", "F"],
        energetic: ["C", "F", "G", "C"]
      }
    },
    G: {
      label: "G major",
      chords: ["G", "Am", "Bm", "C", "D", "Em", "F#dim"],
      degrees: ["I", "ii", "iii", "IV", "V", "vi", "vii°"],
      quality: ["Мажор", "Минор", "Минор", "Мажор", "Мажор", "Минор", "Уменьш."],
      examples: {
        soft: ["Em", "C", "G", "D"],
        dreamy: ["G", "Bm", "Em", "C"],
        energetic: ["G", "C", "D", "G"]
      }
    },
    Am: {
      label: "A minor",
      chords: ["Am", "Bdim", "C", "Dm", "Em", "F", "G"],
      degrees: ["i", "ii°", "III", "iv", "v", "VI", "VII"],
      quality: ["Минор", "Уменьш.", "Мажор", "Минор", "Минор", "Мажор", "Мажор"],
      examples: {
        soft: ["Am", "G", "F", "Em"],
        dreamy: ["Am", "F", "C", "G"],
        energetic: ["C", "G", "F", "G"]
      }
    }
  };

  const presets = {
    warm: { key: "C", chords: ["C", "G", "Am", "F"], mood: "dreamy" },
    nostalgia: { key: "Am", chords: ["Am", "F", "C", "G"], mood: "soft" },
    road: { key: "G", chords: ["G", "D", "Em", "C"], mood: "energetic" },
    quiet: { key: "Am", chords: ["Am", "G", "F", "Em"], mood: "soft" }
  };

  const moodNames = {
    soft: "Мягкое",
    dreamy: "Мечтательное",
    energetic: "Энергичное"
  };

  const state = {
    key: "C",
    chords: ["C", "G", "Am", "F"],
    selected: 0,
    mood: "soft"
  };

  const $ = selector => document.querySelector(selector);
  const sequenceGrid = $("#sequenceGrid");
  const chordPalette = $("#chordPalette");
  const keySelect = $("#keySelect");
  const activeKeyLabel = $("#activeKeyLabel");
  const paletteLabel = $("#paletteLabel");
  const builderHint = $("#builderHint");
  const toast = $("#toast");
  const toastText = $("#toastText");
  const moveBtn = $("#moveBtn");
  let toastTimer = null;

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function chordIndex(chord) {
    return chordSets[state.key].chords.indexOf(chord);
  }

  function getDegree(chord) {
    const index = chordIndex(chord);
    return index >= 0 ? chordSets[state.key].degrees[index] : "—";
  }

  function getQuality(chord) {
    const index = chordIndex(chord);
    return index >= 0 ? chordSets[state.key].quality[index] : "Аккорд";
  }

  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2700);
  }

  function renderSequence() {
    sequenceGrid.innerHTML = state.chords.map((chord, index) => {
      const selected = state.selected === index;
      return `
        <div>
          <button type="button"
            class="sequence-slot${selected ? " selected" : ""}"
            data-position="${index}"
            aria-pressed="${selected}"
            aria-label="Позиция ${index + 1}, аккорд ${escapeHTML(chord)}${selected ? ", выбрана" : ", выбрать"}">
            <span class="slot-top">
              <span class="slot-number">ПОЗИЦИЯ ${String(index + 1).padStart(2, "0")}</span>
              <span class="slot-indicator">${selected ? "● ВЫБРАНО" : "○"}</span>
            </span>
            <span class="slot-chord">${escapeHTML(chord)}</span>
            <span class="slot-quality">${escapeHTML(getQuality(chord))}</span>
            <span class="slot-bottom">
              <span>Ступень ${escapeHTML(getDegree(chord))}</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
            </span>
          </button>
          <div class="slot-actions" aria-label="Перемещение аккорда ${index + 1}">
            <button type="button" data-move="${index}" data-dir="-1" ${index === 0 ? "disabled" : ""} aria-label="Переместить аккорд ${index + 1} влево">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <button type="button" data-move="${index}" data-dir="1" ${index === 3 ? "disabled" : ""} aria-label="Переместить аккорд ${index + 1} вправо">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </div>
        </div>`;
    }).join("");

    activeKeyLabel.textContent = `${chordSets[state.key].label.toUpperCase()} · 4 ПОЗИЦИИ`;
    paletteLabel.textContent = chordSets[state.key].label;
    moveBtn.disabled = state.selected === 3;
  }

  function renderPalette() {
    const set = chordSets[state.key];
    chordPalette.innerHTML = set.chords.map((chord, index) => {
      const isMajor = set.quality[index] === "Мажор";
      const isCurrent = state.chords[state.selected] === chord;
      return `<button type="button" class="palette-chord${isMajor ? " in-key" : ""}"
        data-chord="${escapeHTML(chord)}"
        aria-label="Установить ${escapeHTML(chord)}, ${escapeHTML(set.quality[index])}, ступень ${escapeHTML(set.degrees[index])}"
        aria-pressed="${isCurrent}">${escapeHTML(chord)}</button>`;
    }).join("");
  }

  function renderMoods() {
    document.querySelectorAll(".mood-option").forEach(button => {
      const active = button.dataset.mood === state.mood;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function renderAll() {
    keySelect.value = state.key;
    renderSequence();
    renderPalette();
    renderMoods();
  }

  function setSequence(key, chords, mood, notify = false) {
    if (!chordSets[key]) return;
    const validChords = chords.filter(chord => chordSets[key].chords.includes(chord));
    state.key = key;
    state.chords = (validChords.length === 4 ? validChords : chordSets[key].examples[mood || "soft"]).slice(0, 4);
    state.selected = 0;
    if (mood && moodNames[mood]) state.mood = mood;
    renderAll();
    if (notify) showToast("Последовательность обновлена");
  }

  function setMood(mood) {
    if (!moodNames[mood]) return;
    state.mood = mood;
    state.chords = chordSets[state.key].examples[mood].slice();
    state.selected = 0;
    renderAll();
    const descriptions = {
      soft: "Спокойные сочетания с плавным движением и минорными оттенками.",
      dreamy: "Мягкие мажорные и минорные сочетания для атмосферной идеи.",
      energetic: "Выразительные мажорные сочетания с ощущением движения."
    };
    builderHint.textContent = descriptions[mood];
    showToast("Настроение: " + moodNames[mood].toLowerCase());
  }

  function resetBuilder(notify = true) {
    state.key = "C";
    state.chords = ["C", "G", "Am", "F"];
    state.selected = 0;
    state.mood = "soft";
    builderHint.textContent = "Попробуй заменить один аккорд и посмотри, как меняется характер последовательности.";
    renderAll();
    if (notify) showToast("Настройки сброшены");
  }

  function chooseChord(chord) {
    if (!chordSets[state.key].chords.includes(chord)) return;
    state.chords[state.selected] = chord;
    renderAll();
    showToast(`Позиция ${state.selected + 1}: установлен аккорд ${chord}`);
  }

  function moveChord(index, direction) {
    const destination = index + direction;
    if (destination < 0 || destination > 3) return;
    [state.chords[index], state.chords[destination]] = [state.chords[destination], state.chords[index]];
    state.selected = destination;
    renderAll();
    showToast("Порядок аккордов изменён");
  }

  function randomSequence() {
    const candidates = chordSets[state.key].examples[state.mood].slice();
    const set = chordSets[state.key].chords;
    const first = candidates[0];
    const last = candidates[3];
    const middle = set.filter(chord => chord !== first && chord !== last);
    for (let i = middle.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [middle[i], middle[j]] = [middle[j], middle[i]];
    }
    state.chords = [first, middle[0], middle[1], last];
    state.selected = 0;
    renderAll();
    showToast("Новая последовательность готова");
  }

  async function copySequence() {
    const text = `${state.chords.join(" – ")}\nТональность: ${chordSets[state.key].label}`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        await navigator.clipboard.writeText(text);
        showToast("Аккорды скопированы в буфер обмена");
        return;
      }
    } catch (error) {
      // Попробуем запасной способ копирования ниже.
    }

    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      textarea.style.pointerEvents = "none";
      document.body.appendChild(textarea);
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      const copied = document.execCommand("copy");
      textarea.remove();
      if (copied) {
        showToast("Аккорды скопированы в буфер обмена");
      } else {
        showToast("Не удалось скопировать. Последовательность: " + state.chords.join(" – "));
      }
    } catch (error) {
      showToast("Копирование недоступно. Аккорды: " + state.chords.join(" – "));
    }
  }

  function scrollToBuilder() {
    document.querySelector("#builder").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  sequenceGrid.addEventListener("click", event => {
    const moveButton = event.target.closest("button[data-move]");
    if (moveButton) {
      moveChord(Number(moveButton.dataset.move), Number(moveButton.dataset.dir));
      return;
    }
    const slot = event.target.closest("button[data-position]");
    if (slot) {
      state.selected = Number(slot.dataset.position);
      renderAll();
    }
  });

  chordPalette.addEventListener("click", event => {
    const button = event.target.closest("button[data-chord]");
    if (button) chooseChord(button.dataset.chord);
  });

  keySelect.addEventListener("change", () => {
    const key = keySelect.value;
    setSequence(key, chordSets[key].examples[state.mood], state.mood, true);
    builderHint.textContent = `Тональность изменена на ${chordSets[key].label}. Выбери аккорд из доступного набора.`;
  });

  $("#moodOptions").addEventListener("click", event => {
    const button = event.target.closest("button[data-mood]");
    if (button) setMood(button.dataset.mood);
  });

  $("#resetBtn").addEventListener("click", () => resetBuilder());
  $("#randomBtn").addEventListener("click", randomSequence);
  $("#moveBtn").addEventListener("click", () => moveChord(state.selected, 1));
  $("#copyBtn").addEventListener("click", copySequence);

  document.querySelectorAll(".try-example").forEach(button => {
    button.addEventListener("click", () => {
      const preset = presets[button.dataset.sequence];
      if (!preset) return;
      setSequence(preset.key, preset.chords, preset.mood);
      builderHint.textContent = `Загружен пример «${button.closest(".example-card").querySelector("h3").textContent}». Попробуй изменить один из аккордов.`;
      scrollToBuilder();
      showToast("Пример загружен в конструктор");
    });
  });

  $("#ctaBuilderBtn").addEventListener("click", () => {
    resetBuilder(false);
    scrollToBuilder();
    showToast("Новая последовательность готова");
  });

  // Mobile navigation
  const menuToggle = $("#menuToggle");
  const navLinks = $("#navLinks");

  function setMenuOpen(open) {
    navLinks.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    // Lock page scroll while the mobile menu is open.
    document.documentElement.classList.toggle("no-scroll", open);
    document.body.classList.toggle("no-scroll", open);
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!navLinks.classList.contains("open"));
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", event => {
    if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });

  // Close the menu when leaving the mobile breakpoint.
  const desktopNav = window.matchMedia("(min-width: 901px)");
  const closeMenuOnBreakpoint = () => { if (desktopNav.matches) closeMenu(); };
  if (desktopNav.addEventListener) desktopNav.addEventListener("change", closeMenuOnBreakpoint);

  // Reveal animations respect reduced-motion preferences.
  const revealElements = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  $("#currentYear").textContent = new Date().getFullYear();

  renderAll();
})();
