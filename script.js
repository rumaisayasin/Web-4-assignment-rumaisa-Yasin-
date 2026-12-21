// Menu data: each category has [item name, price]
const menu = {
  Burger:   [["Zinger", 450], ["Beef", 550], ["Chicken", 350], ["None", 0]],
  Pizza:    [["Small", 600], ["Medium", 950], ["Large", 1400], ["None", 0]],
  Fries:    [["Regular", 150], ["Loaded", 350], ["Cheese", 300], ["None", 0]],
  Beverage: [["Pepsi", 100], ["Juice", 200], ["Shake", 300], ["None", 0]],
  Dessert:  [["Ice Cream", 250], ["Brownie", 300], ["Cake", 350], ["None", 0]],
  Sauce:    [["Garlic", 50], ["Mayo", 40], ["BBQ", 60], ["None", 0]]
};

const get = id => document.getElementById(id);

// Create radio buttons from the menu object ("None" is selected at start)
function buildMenu() {
  let html = "";
  for (const category in menu) {
    html += `<fieldset><legend>${category}</legend><div class="options">`;
    menu[category].forEach(([name, price], i) => {
      const checked = name === "None" ? "checked" : "";
      html += `<label><input type="radio" name="${category}" value="${i}" ${checked}> ${name} (${price})</label>`;
    });
    html += "</div></fieldset>";
  }
  get("menu").innerHTML = html;
}

function getSelected() {
  const items = [];
  for (const category in menu) {
    const index = document.querySelector(`input[name="${category}"]:checked`).value;
    const [name, price] = menu[category][index];
    if (name !== "None") items.push({ category, name, price });
  }
  return items;
}

function getSubtotal() {
  let sum = 0;
  for (const item of getSelected()) sum += item.price;
  return sum * Number(get("qty").value);
}

// Change the discount rules here
function getDiscountRate(subtotal) {
  if (subtotal >= 4000) return 0.15;
  if (subtotal >= 2000) return 0.10;
  return 0;
}

const money = n => n.toLocaleString("en-PK");

function validQty() {
  const q = Number(get("qty").value);
  return Number.isInteger(q) && q >= 1 && q <= 10;
}

function updateSubtotal() {
  get("liveTotal").textContent = validQty() ? "Rs. " + money(getSubtotal()) : "Enter 1 to 10 meals";
  get("orderError").textContent = "";
}

// Returns an error message, or "" if details are correct
function checkDetails() {
  if (!/^[A-Za-z ]{3,}$/.test(get("custName").value.trim())) return "Enter a name (letters only, at least 3).";
  if (!/^03\d{2}-?\d{7}$/.test(get("contact").value.trim())) return "Enter a number like 0300-1234567.";
  if (get("orderType").value === "") return "Choose an order type.";
  return "";
}

get("customerForm").addEventListener("submit", e => {
  e.preventDefault();
  const error = checkDetails();
  get("formError").textContent = error;
  if (!error) {
    get("menuSection").classList.remove("hidden");
    get("menuSection").scrollIntoView({ behavior: "smooth" });
  }
});

function showSummary() {
  const items = getSelected();
  let error = checkDetails();
  if (!error && items.length === 0) error = "Please select at least one item.";
  if (!error && !validQty()) error = "Number of meals must be from 1 to 10.";
  get("orderError").textContent = error;
  if (error) return;

  const qty = Number(get("qty").value);
  const subtotal = getSubtotal();
  const discount = Math.round(subtotal * getDiscountRate(subtotal));
  const delivery = get("orderType").value === "Home Delivery" ? 200 : 0;
  const total = subtotal - discount + delivery;

  let rows = "";
  items.forEach((item, i) => {
    rows += `<tr><td>${i + 1}</td><td>${item.category}</td><td>${item.name}</td>
      <td class="num">${money(item.price)}</td><td class="num">${money(item.price * qty)}</td></tr>`;
  });

  const line = (label, value) => `<tr><th colspan="4">${label}</th><th class="num">${value}</th></tr>`;

  get("summary").innerHTML = `
    <p><b>Customer:</b> ${get("custName").value.trim()}<br>
    <b>Contact:</b> ${get("contact").value.trim()}<br>
    <b>Order type:</b> ${get("orderType").value}<br>
    <b>Meals:</b> ${qty}</p>
    <table>
      <tr><th>#</th><th>Category</th><th>Item</th><th class="num">Price</th><th class="num">Total</th></tr>
      ${rows}
      ${line("Subtotal", money(subtotal))}
      ${line(`Discount (${getDiscountRate(subtotal) * 100}%)`, "-" + money(discount))}
      ${line("Delivery charges", money(delivery))}
      ${line("Final payable amount", "Rs. " + money(total))}
    </table>`;

  get("thanks").textContent = "";
  get("confirmBtn").disabled = false;
  get("modal").classList.remove("hidden");
}

const closeModal = () => get("modal").classList.add("hidden");

function resetOrder() {
  buildMenu();
  get("qty").value = 1;
  updateSubtotal();
}

get("menu").addEventListener("change", updateSubtotal);
get("qty").addEventListener("input", updateSubtotal);
get("placeBtn").addEventListener("click", showSummary);
get("resetBtn").addEventListener("click", resetOrder);
get("modifyBtn").addEventListener("click", closeModal);
get("closeBtn").addEventListener("click", closeModal);
get("confirmBtn").addEventListener("click", () => {
  get("thanks").textContent = "Order confirmed! Thank you, your food is being prepared.";
  get("confirmBtn").disabled = true;
});

buildMenu();
updateSubtotal();
