const programmes = {
  primary: ["09:00", "Reading corner", "Garden activity"],
  middle: ["10:30", "Science lab", "Library tour"],
  secondary: ["13:00", "Design studio", "Capstone Q&A"],
};
const form = document.querySelector("#planner");
const year = document.querySelector("#year");
const output = document.querySelector("#itinerary");
const printPlan = document.querySelector("#print-plan");

function showPlan() {
  const [time, first, second] = programmes[year.value];
  const entrance = document.querySelector("#access-needs").value === "stepfree"
    ? "East entrance (step-free)" : "Main reception";
  const heading = document.createElement("strong");
  heading.textContent = time + " · " + entrance;
  const list = document.createElement("ol");
  for (const activity of [first, second]) {
    const item = document.createElement("li");
    item.textContent = activity;
    list.append(item);
  }
  output.replaceChildren(heading, list);
  printPlan.hidden = false;
}
form.addEventListener("submit", event => {
  event.preventDefault();
  showPlan();
});
form.addEventListener("change", () => {
  if (!printPlan.hidden) showPlan();
});
for (const button of document.querySelectorAll("[data-programme]")) {
  button.addEventListener("click", () => {
    year.value = button.dataset.programme;
    showPlan();
    year.focus();
  });
}
printPlan.addEventListener("click", () => window.print());
