let pages = [];
let scale = 1;

const viewer = document.getElementById("viewer");
const pageIndicator = document.getElementById("pageIndicator");
const sidebar = document.getElementById("sidebar");
const thumbList = document.getElementById("thumbList");
const gotoInput = document.getElementById("gotoPage");
const searchForm = document.getElementById("searchForm");

const overlay = document.createElement("div");
overlay.id = "overlay";
document.body.appendChild(overlay);

fetch("pages.json")
  .then(r => r.json())
  .then(data => {
    pages = data.pages;
    initViewer();
    initSidebar();
    observePages();
  });

function initViewer() {
  viewer.innerHTML = "";

  pages.forEach(page => {
    const card = document.createElement("div");
    card.className = "page-card";
    card.dataset.start = page.start;
    card.dataset.end = page.end;
    card.dataset.label = page.label.toLowerCase();

    const title = document.createElement("div");
    title.style.fontWeight = "600";
    title.style.marginBottom = "6px";

    if (page.start !== null) {
      title.textContent = `${page.label} · Стр. ${page.start}–${page.end}`;
    } else {
      title.textContent = page.label;
    }

    const img = document.createElement("img");
    img.dataset.src = page.src;

    const link = document.createElement("a");
    link.textContent = "Открыть";
    link.href = page.src;
    link.target = "_blank";

    card.append(title, img, link);
    viewer.append(card);
  });

  lazyLoadImages();
}

function lazyLoadImages() {
  const imgs = document.querySelectorAll("img[data-src]");
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.src = e.target.dataset.src;
        obs.unobserve(e.target);
      }
    });
  });
  imgs.forEach(i => obs.observe(i));
}

function observePages() {
  const cards = document.querySelectorAll(".page-card");

  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      updateIndicator(e.target);
    });
  }, { threshold: 0.6 });

  cards.forEach(c => obs.observe(c));
}

function updateIndicator(card) {
  const start = Number(card.dataset.start);
  const end = Number(card.dataset.end);

  if (!isNaN(start)) {
    pageIndicator.textContent = `Стр. ${start}–${end}`;
  } else {
    pageIndicator.textContent =
      card.dataset.label.charAt(0).toUpperCase() +
      card.dataset.label.slice(1);
  }
}

function initSidebar() {
  thumbList.innerHTML = "";

  pages.forEach(page => {
    const li = document.createElement("li");
    li.textContent =
      page.start !== null
        ? `${page.label} · ${page.start}–${page.end}`
        : page.label;

    li.onclick = () => {
      scrollToPage(page.start ?? page.label);
      closeSidebar();
    };

    thumbList.append(li);
  });
}

function scrollToPage(query) {
  const cards = [...document.querySelectorAll(".page-card")];

  if (!isNaN(query)) {
    const num = Number(query);
    const card = cards.find(c => {
      const s = Number(c.dataset.start);
      const e = Number(c.dataset.end);
      return !isNaN(s) && s <= num && num <= e;
    });
    if (card) {
      card.scrollIntoView({ behavior: "smooth" });
      updateIndicator(card);
      return;
    }
  }

  const text = String(query).toLowerCase();
  const card = cards.find(c => c.dataset.label.includes(text));
  if (card) {
    card.scrollIntoView({ behavior: "smooth" });
    updateIndicator(card);
  }
}

searchForm.addEventListener("submit", e => {
  e.preventDefault();
  const val = gotoInput.value.trim();
  if (val) scrollToPage(val);
});

document.getElementById("menuBtn").onclick = () => {
  sidebar.classList.add("open");
  overlay.classList.add("show");
};

overlay.onclick = closeSidebar;

function closeSidebar() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
}

document.getElementById("zoomIn").onclick = () => setZoom(scale + 0.1);
document.getElementById("zoomOut").onclick = () => setZoom(scale - 0.1);
document.getElementById("fitWidth").onclick = () => {
  scale = 1;
  viewer.style.transform = "";
};

function setZoom(s) {
  scale = Math.min(Math.max(s, 0.6), 2);
  viewer.style.transform = `scale(${scale})`;
  viewer.style.transformOrigin = "top center";
}

document.getElementById("themeToggle").onclick = () => {
  document.body.classList.toggle("dark");
};
