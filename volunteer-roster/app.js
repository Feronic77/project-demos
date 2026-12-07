const shifts = [
  {id:"welcome",label:"Welcome desk · 09:00–10:30",start:540,end:630,capacity:2},
  {id:"lab",label:"Lab helper · 10:00–11:00",start:600,end:660,capacity:1},
  {id:"pack",label:"Pack down · 11:00–12:00",start:660,end:720,capacity:2},
];
const key="workshop-roster-v1";
let assignments=[];
const status=document.querySelector("#status");
try {assignments=JSON.parse(localStorage.getItem(key)||"[]");}
catch {status.textContent="Browser storage unavailable. Assignments last until refresh.";}
function persist() {
  try {localStorage.setItem(key,JSON.stringify(assignments));}
  catch {status.textContent+=" Browser storage unavailable.";}
}
for(const shift of shifts) document.querySelector("#shift").add(new Option(shift.label,shift.id));
function render() {
  const remaining = shifts.reduce((total,shift)=>total+shift.capacity,0)-assignments.length;
  document.querySelector("#capacity").textContent=assignments.length+" assigned · "+remaining+" openings";
  const table=document.querySelector("#roster");
  table.replaceChildren();
  for(const shift of shifts) {
    const row=table.insertRow();
    const assigned=assignments.filter(entry=>entry.id===shift.id);
    row.insertCell().textContent=shift.label;
    row.insertCell().textContent=`${assigned.length}/${shift.capacity}`;
    const cell=row.insertCell();
    for(const entry of assigned) {
      const remove=document.createElement("button");
      remove.textContent="Remove "+entry.name;
      remove.onclick=()=>{
        assignments=assignments.filter(candidate=>candidate!==entry);
        status.textContent="Assignment removed.";
        persist();
        render();
      };
      cell.append(remove," ");
    }
  }
}
document.querySelector("#assign").addEventListener("submit",event=>{
  event.preventDefault();
  const name=document.querySelector("#volunteer").value;
  const shift=shifts.find(item=>item.id===document.querySelector("#shift").value);
  const clash=assignments.some(entry=>{
    const other=shifts.find(item=>item.id===entry.id);
    return entry.name===name && shift.start<other.end && other.start<shift.end;
  });
  if(clash) {status.textContent=name+" already has an overlapping assignment.";return;}
  if(assignments.filter(entry=>entry.id===shift.id).length>=shift.capacity) {
    status.textContent="This shift is full.";return;
  }
  assignments.push({name,id:shift.id});
  status.textContent="Assigned "+name+".";
  persist();
  render();
});
render();
