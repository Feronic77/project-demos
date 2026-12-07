const services = {
  visit: {name: "General consultation", rate: 50000},
  lab: {name: "Sample lab panel", rate: 35000},
  scan: {name: "Sample imaging", rate: 90000},
};
const byId = id => document.getElementById(id);
const quantities = new Map();
const currency = new Intl.NumberFormat("en-IN", {style:"currency", currency:"INR"});
const money = amount => currency.format(amount / 100);
const subtotal = () => [...quantities].reduce((sum,[id,qty]) => sum + services[id].rate * qty, 0);
let paid = 0;

function feedback(message, state = "success") {
  const status = byId("totals");
  status.textContent = message;
  status.dataset.state = state;
}

function setQuantity(id, quantity, control) {
  const current = quantities.get(id) ?? 0;
  if (quantity < 0 || quantity > 99) {
    feedback("A service can have up to 99 units.", "error");
    return;
  }
  if (subtotal() + services[id].rate * (quantity - current) < paid) {
    feedback("Clear or reduce the recorded payment before removing this amount.", "error");
    return;
  }
  if (quantity) quantities.set(id, quantity);
  else quantities.delete(id);
  render();
  if (control) {
    const next = document.querySelector('[data-control="' + id + "-" + control + '"]');
    const catalog = document.querySelector('[data-service="' + id + '"]');
    (next && !next.disabled ? next : catalog).focus();
  }
  const change = quantity ? "Quantity updated to " + quantity + "." : "Removed from invoice.";
  feedback(services[id].name + ": " + change);
}

function action(text, id, label, key, quantity) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "quiet";
  button.textContent = text;
  button.dataset.control = id + "-" + key;
  button.setAttribute("aria-label", label + " " + services[id].name);
  button.addEventListener("click", () => setQuantity(id, quantity, key));
  return button;
}

function render() {
  const tbody = byId("items");
  tbody.replaceChildren();
  for (const [id, qty] of quantities) {
    const row = tbody.insertRow();
    row.insertCell().textContent = services[id].name;
    const stepper = document.createElement("div");
    stepper.className = "qty-stepper";
    const add = action("+", id, "Increase quantity of", "plus", qty + 1);
    add.disabled = qty >= 99;
    stepper.append(action("−", id, "Decrease quantity of", "minus", qty - 1), String(qty), add);
    row.insertCell().append(stepper);
    row.insertCell().textContent = money(services[id].rate * qty);
    const remove = action("Remove", id, "Remove", "remove", 0);
    remove.classList.add("remove-line");
    row.insertCell().append(remove);
  }
  const total = subtotal();
  const empty = !quantities.size;
  byId("empty-invoice").hidden = !empty;
  byId("invoice-table").hidden = empty;
  byId("subtotal").textContent = money(total);
  byId("amount-paid").textContent = money(paid);
  byId("balance").textContent = money(total - paid);
  byId("invoice-state").textContent = empty ? "Draft" : paid === total ? "Paid" : paid ? "Partially paid" : "Unpaid";
  byId("export").disabled = empty;
  byId("paid").disabled = empty;
  byId("record").disabled = empty;
  byId("clear-payment").disabled = paid === 0;
}

for (const button of document.querySelectorAll("[data-service]")) {
  const id = button.dataset.service;
  button.addEventListener("click", () => setQuantity(id, (quantities.get(id) ?? 0) + 1));
}

byId("payment").addEventListener("submit", event => {
  event.preventDefault();
  const value = byId("paid").value;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) return;
  const [whole, fraction = ""] = value.split(".");
  const requested = Number(whole) * 100 + Number(fraction.padEnd(2,"0"));
  if (requested > subtotal()) {
    feedback("Payment cannot exceed the invoice subtotal.", "error");
    return;
  }
  paid = requested;
  render();
  feedback("Payment recorded. Balance due " + money(subtotal() - paid) + ".");
});

byId("clear-payment").addEventListener("click", () => {
  paid = 0;
  byId("paid").value = "0";
  render();
  byId("paid").focus();
  feedback("Payment cleared.");
});

byId("export").addEventListener("click", () => {
  if (!quantities.size) return;
  const lines = [...quantities].map(([id,qty]) => services[id].name + " × " + qty + ": " + money(services[id].rate * qty));
  const totals = ["", "Subtotal: " + money(subtotal()), "Paid: " + money(paid), "Balance due: " + money(subtotal()-paid)];
  const url = URL.createObjectURL(new Blob([["Harbor Clinic · Demo invoice HC-DEMO-001", ...lines, ...totals].join("\n")],{type:"text/plain;charset=utf-8"}));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "HC-DEMO-001.txt";
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  feedback("Invoice downloaded.");
});
render();
