const services = {visit:["General consultation",50000],lab:["Sample lab panel",35000],scan:["Sample imaging",90000]};
const quantities = new Map();
const currency = new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"});
const money = (amount) => currency.format(amount/100);
const subtotal = () => [...quantities].reduce((sum,[id,qty]) => sum + services[id][1]*qty,0);
let paid = 0;
const note = document.querySelector("#totals");
function render() {
  const tbody = document.querySelector("#items");
  tbody.replaceChildren();
  document.querySelector("#subtotal").textContent=money(subtotal());
  document.querySelector("#amount-paid").textContent=money(paid);
  document.querySelector("#balance").textContent=money(subtotal()-paid);
  document.querySelector("#export").disabled=!quantities.size;
  document.querySelector("#clear-payment").disabled=paid===0;
  for(const [id,qty] of quantities) {
    const row = tbody.insertRow();
    for(const text of [services[id][0],qty,money(services[id][1]*qty)]) row.insertCell().textContent=text;
    const del = document.createElement("button");
    del.textContent="Remove";
    del.setAttribute("aria-label","Remove "+services[id][0]);
    del.addEventListener("click", () => {
      if(subtotal()-services[id][1]*qty<paid) {
        note.textContent="Reduce the recorded payment before removing that service.";
        return;
      }
      quantities.delete(id);
      render();
    });
    row.insertCell().append(del);
  }
  note.textContent=`Subtotal ${money(subtotal())} · Paid ${money(paid)} · Due ${money(subtotal()-paid)}`;
}
document.querySelector("#line").addEventListener("submit", event => {
  event.preventDefault();
  const id=document.querySelector("#service").value;
  const qty=document.querySelector("#qty").valueAsNumber;
  if(!Number.isInteger(qty) || qty<1 || qty>99) return;
  quantities.set(id,(quantities.get(id)??0)+qty);
  render();
});
document.querySelector("#payment").addEventListener("submit", event => {
  event.preventDefault();
  const value=document.querySelector("#paid").value;
  if(!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return;
  const [whole,fraction=""]=value.split(".");
  const requested=Number(whole)*100+Number(fraction.padEnd(2,"0"));
  if(requested>subtotal()) {note.textContent="Payment cannot exceed the invoice subtotal.";return;}
  paid=requested;
  render();
});
document.querySelector("#export").addEventListener("click", () => {
  if(!quantities.size) {note.textContent="Add a service before exporting.";return;}
  const lines=[...quantities].map(([id,qty])=>`${services[id][0]} × ${qty}: ${money(services[id][1]*qty)}`);
  const url=URL.createObjectURL(new Blob(["Harbor Clinic · Demo invoice HC-DEMO-001\n"+lines.join("\n")+"\n\n"+`Subtotal ${money(subtotal())} · Paid ${money(paid)} · Due ${money(subtotal()-paid)}`],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");
  a.href=url;
  a.download="HC-DEMO-001.txt";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
});
render();

document.querySelector("#clear-payment").addEventListener("click", () => {
  paid = 0;
  document.querySelector("#paid").value = "0";
  render();
});
