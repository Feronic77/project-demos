const programmes = {
  primary: ["09:00", "Reading corner", "Garden activity"],
  middle: ["10:30", "Science lab", "Library tour"],
  secondary: ["13:00", "Design studio", "Capstone Q&A"],
};
document.querySelector("#planner").addEventListener("submit", (event) => {
  event.preventDefault();
  const [time, first, second] = programmes[document.querySelector("#year").value];
  const entrance = document.querySelector("#access-needs").value === "stepfree"
    ? "East entrance (step-free)" : "Main reception";
  document.querySelector("#itinerary").textContent = `${time} · ${entrance} · ${first} · ${second}`;
});
