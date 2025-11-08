// Config-driven bits live in config.js
(function(){
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => Array.from(el.querySelectorAll(s));

  // Year
  $("#year").textContent = new Date().getFullYear();

  // Theme
  const root = document.documentElement;
  const saved = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  if(saved === "light") root.classList.add("light");
  $("#themeToggle").addEventListener("click", () => {
    root.classList.toggle("light");
    localStorage.setItem("theme", root.classList.contains("light") ? "light" : "dark");
  });

  // Mobile nav
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");
  const toggleNav = () => {
    const open = navMenu.style.display === "flex";
    navMenu.style.display = open ? "none" : "flex";
    navToggle.setAttribute("aria-expanded", String(!open));
  };
  navToggle?.addEventListener("click", toggleNav);

  // Projects
  const grid = $("#projectGrid");
  const tpl = $("#projectCardTpl");

  function renderProjects(items){
    grid.innerHTML = "";
    items.forEach(p => {
      const node = tpl.content.cloneNode(true);
      const img = node.querySelector(".project-thumb");
      const title = node.querySelector(".project-title");
      const desc = node.querySelector(".project-desc");
      const tags = node.querySelector(".tag-list");
      const demo = node.querySelector("[data-action='demo']");
      const code = node.querySelector("[data-action='code']");
      const more = node.querySelector("[data-action='more']");

      img.src = p.image || "assets/img/placeholder.png";
      img.alt = p.imageAlt || `${p.title} thumbnail`;
      title.textContent = p.title;
      desc.textContent = p.description;
      p.tags.forEach(t => {
        const li = document.createElement("li");
        li.textContent = t;
        tags.appendChild(li);
      });
      demo.href = p.demo || "#";
      code.href = p.code || "#";
      more.addEventListener("click", () => openDialog(p));
      grid.appendChild(node);
    });
  }

  fetch("assets/data/projects.json")
    .then(r => r.json())
    .then(data => {
      window.__ALL_PROJECTS__ = data;
      renderProjects(data);
    });

  // Filters
  $$(".chip").forEach(chip => {
    chip.addEventListener("click", () => {
      $$(".chip").forEach(c => c.classList.remove("is-active"));
      chip.classList.add("is-active");
      const f = chip.dataset.filter;
      const items = window.__ALL_PROJECTS__ || [];
      if(f === "all") return renderProjects(items);
      renderProjects(items.filter(p => p.category === f || (p.tags||[]).includes(f)));
    });
  });

  // Contact form UX
  const form = $("#contactForm");
  const formMsg = $("#formMsg");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    formMsg.textContent = "Sending…";
    try{
      const fd = new FormData(form);
      const res = await fetch(form.action, { method:"POST", body: fd, headers: { "Accept":"application/json" }});
      if(res.ok){
        form.reset();
        formMsg.textContent = "Thanks! Your message was sent.";
      }else{
        formMsg.textContent = "Hmm, something went wrong. Please try again.";
      }
    }catch(err){
      formMsg.textContent = "Network error. Please try later.";
    }
  });

  // Modal
  const dialog = $("#projectDialog");
  const dTitle = $("#dialogTitle");
  const dDesc = $("#dialogDesc");
  const dMeta = $("#dialogMeta");
  $("#dialogClose")?.addEventListener("click", () => dialog.close());

  function openDialog(p){
    dTitle.textContent = p.title;
    dDesc.textContent = p.long || p.description;
    dMeta.innerHTML = "";
    (p.tags||[]).forEach(t => {
      const li = document.createElement("li");
      li.textContent = t;
      dMeta.appendChild(li);
    });
    dialog.showModal();
  }
})();
