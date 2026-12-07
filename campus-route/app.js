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
function display() {
  const result=route(document.querySelector("#start").value,document.querySelector("#end").value,document.querySelector("#stepfree").checked);
  const output=document.querySelector("#directions");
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
