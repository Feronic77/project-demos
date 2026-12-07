const edges = [
  ["Main Gate","Courtyard",2,false],["Courtyard","Library",2,true],
  ["Courtyard","East Ramp",3,false],["East Ramp","Library",2,false],
  ["Library","Design Lab",4,false],["East Ramp","Design Lab",3,false],
  ["Courtyard","Auditorium Balcony",2,true],
];
const stops = [...new Set(edges.flatMap(([from,to])=>[from,to]))];
for(const id of ["start","end"]) {
  const select=document.getElementById(id);
  for(const stop of stops) select.add(new Option(stop,stop));
}
document.querySelector("#end").value="Library";
function route(start,end,stepfree) {
  const distances=new Map([[start,0]]);
  const paths=new Map([[start,[start]]]);
  const open=new Set(stops);
  while(open.size) {
    const next=[...open].reduce((a,b)=>(distances.get(a)??Infinity)<(distances.get(b)??Infinity)?a:b);
    const current=distances.get(next);
    if(current===undefined) return;
    if(next===end) return {minutes:current,stops:paths.get(next)};
    open.delete(next);
    for(const [a,b,minutes,stairs] of edges) {
      if(stepfree&&stairs) continue;
      const neighbor=a===next?b:b===next?a:null;
      if(!open.has(neighbor)||current+minutes>=(distances.get(neighbor)??Infinity)) continue;
      distances.set(neighbor,current+minutes);
      paths.set(neighbor,[...paths.get(next),neighbor]);
    }
  }
}
const points = {
  "Main Gate": [92,360],
  "Courtyard": [270,280],
  "Library": [538,179],
  "East Ramp": [435,370],
  "Design Lab": [665,318],
  "Auditorium Balcony": [257,106],
};
const context = document.querySelector("#map").getContext("2d");

function drawMap(path = []) {
  context.clearRect(0, 0, 800, 510);
  context.fillStyle = "#f1f6ef";
  context.fillRect(0, 0, 800, 510);
  context.strokeStyle = "#dee9dd";
  context.lineWidth = 1;
  for (let x = 24; x < 800; x += 24) {
    context.beginPath();
    context.moveTo(x, 0);
    context.lineTo(x, 510);
    context.stroke();
  }
  for (let y = 24; y < 510; y += 24) {
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(800, y);
    context.stroke();
  }
  for (const [from, to, , stairs] of edges) {
    context.beginPath();
    context.moveTo(...points[from]);
    context.lineTo(...points[to]);
    context.strokeStyle = stairs ? "#a1704f" : "#a8b8a8";
    context.setLineDash(stairs ? [8,7] : []);
    context.lineWidth = 4;
    context.stroke();
  }
  context.setLineDash([]);
  if (path.length) {
    context.beginPath();
    context.moveTo(...points[path[0]]);
    for (const point of path.slice(1)) context.lineTo(...points[point]);
    context.lineWidth = 8;
    context.strokeStyle = "#377456";
    context.lineCap = "round";
    context.stroke();
  }
  context.font = "600 24px Segoe UI, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  for (const [name,[x,y]] of Object.entries(points)) {
    const active = path.includes(name);
    context.beginPath();
    context.arc(x,y,10,0,2*Math.PI);
    context.fillStyle = active ? "#377456" : "#fff";
    context.fill();
    context.strokeStyle = active ? "#fff" : "#738674";
    context.lineWidth = 3;
    context.stroke();
    const width = context.measureText(name).width + 16;
    context.fillStyle = "#f8fbf5";
    context.fillRect(x-width/2,y-53,width,33);
    context.fillStyle = "#284236";
    context.fillText(name,x,y-36);
  }
}

function display() {
  const result=route(document.querySelector("#start").value,document.querySelector("#end").value,document.querySelector("#stepfree").checked);
  const output=document.querySelector("#directions");
  drawMap(result?.stops);
  if(!result) {output.textContent="No route meets this preference.";return;}
  const title=document.createElement("strong");
  title.textContent=`Estimated walk: ${result.minutes} min`;
  const steps=document.createElement("ol");
  steps.className="route-stops";
  for(const stop of result.stops) {
    const li=document.createElement("li");
    li.textContent=stop;
    steps.append(li);
  }
  output.replaceChildren(title,steps);
}
document.querySelector("#route").addEventListener("submit",event=>{event.preventDefault();display();});
display();

document.querySelector("#swap").addEventListener("click", () => {
  const start = document.querySelector("#start");
  const end = document.querySelector("#end");
  [start.value, end.value] = [end.value, start.value];
  display();
});
