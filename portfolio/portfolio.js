const timeline = {
  original: {
    caption: "The logs record the account change at 10:01 and the login at 10:02 UTC.",
    alt: "Recorded timeline showing the account change before the login",
  },
  adjusted: {
    caption: "The adjusted timeline puts the login at 10:02 and the account change at 10:04 UTC.",
    alt: "Adjusted timeline showing the login before the account change",
  },
};
const viewButtons = document.querySelectorAll("[data-mode]");
for (const button of viewButtons) {
  button.addEventListener("click", () => {
    const mode = button.dataset.mode;
    const image = document.querySelector("#timeline-image");
    image.src = mode + ".webp";
    image.alt = timeline[mode].alt;
    document.querySelector("#timeline-link").href = image.src;
    document.querySelector("#timeline-caption").textContent = timeline[mode].caption;
    for (const view of viewButtons) view.setAttribute("aria-pressed", String(view === button));
  });
}

let checkedOutBy = null;
const status = document.querySelector("#checkout-status");
for (const button of document.querySelectorAll("[data-tab]")) {
  button.addEventListener("click", () => {
    const tab = button.dataset.tab;
    if (checkedOutBy) {
      status.textContent = "Tab " + tab + " rejected: kit already checked out in Tab " + checkedOutBy + ".";
      status.dataset.state = "rejected";
      return;
    }
    checkedOutBy = tab;
    status.textContent = "Tab " + tab + ": checkout recorded.";
    status.dataset.state = "success";
  });
}
document.querySelector("#reset").addEventListener("click", () => {
  checkedOutBy = null;
  status.textContent = "Kit available.";
  delete status.dataset.state;
});

const filters = document.querySelectorAll("[data-filter]");
const projects = document.querySelectorAll("[data-kind]");
for (const filter of filters) {
  filter.addEventListener("click", () => {
    for (const button of filters) button.setAttribute("aria-pressed", String(button === filter));
    let visible = 0;
    for (const project of projects) {
      project.hidden = filter.dataset.filter !== "all" && filter.dataset.filter !== project.dataset.kind;
      if (!project.hidden) visible += 1;
    }
    document.querySelector("#filter-status").textContent = visible + " projects shown.";
  });
}
