// === Builder Pattern Implementation ===
class Laptop {
  constructor(builder) {
    this.basePrice = 59990;
    this.ram = builder.ram || null;
    this.storage = builder.storage || null;
    this.gpu = builder.gpu || null;
    this.warranty = builder.warranty || null;
    this.os = builder.os || null;
    this.addons = builder.addons || [];
  }

  getTotal() {
    let total = this.basePrice;
    if (this.ram) total += this.ram.price;
    if (this.storage) total += this.storage.price;
    if (this.gpu) total += this.gpu.price;
    if (this.warranty) total += this.warranty.price;
    if (this.os) total += this.os.price;
    this.addons.forEach(a => total += a.price);
    return total;
  }
}

class LaptopBuilder {
  setRAM(ram) { this.ram = ram; return this; }
  setStorage(storage) { this.storage = storage; return this; }
  setGPU(gpu) { this.gpu = gpu; return this; }
  setWarranty(warranty) { this.warranty = warranty; return this; }
  setOS(os) { this.os = os; return this; }
  addAddon(addon) {
    if (!this.addons) this.addons = [];
    this.addons.push(addon);
    return this;
  }
  build() { return new Laptop(this); }
}

// === Options Data ===
const OPTIONS = {
  RAM: [
    {label:"8 GB", price:0},
    {label:"16 GB", price:4000},
    {label:"32 GB", price:9000},
  ],
  Storage: [
    {label:"512 GB SSD", price:0},
    {label:"1 TB SSD", price:6000},
  ],
  GPU: [
    {label:"Integrated", price:0},
    {label:"NVIDIA RTX 3050", price:12000},
    {label:"NVIDIA RTX 4060", price:20000},
  ],
  Warranty: [
    {label:"Standard 1 Year", price:0},
    {label:"2 Years Extended", price:3000},
  ],
  OS: [
    {label:"Windows 11 Home", price:0},
    {label:"Windows 11 Pro", price:2500},
  ],
  Addons: [
    {label:"Office 365", price:3500},
    {label:"Gaming Mouse", price:1500},
    {label:"Laptop Bag", price:1200},
  ]
};

// === State ===
let builder = new LaptopBuilder();

// === UI Rendering ===
function renderOptions() {
  const container = document.getElementById("options");
  container.innerHTML = "";

  for (let [category, items] of Object.entries(OPTIONS)) {
    const div = document.createElement("div");
    div.className = "option";
    div.innerHTML = `<h4>${category}</h4>`;
    items.forEach(item => {
      const btn = document.createElement("button");
      btn.className = "choice";
      btn.textContent = `${item.label} (+₹${item.price})`;

      btn.onclick = () => {
        // Toggle logic for Addons
        if (category === "Addons") {
          btn.classList.toggle("active");
          if (btn.classList.contains("active")) {
            builder.addAddon(item);
          } else {
            builder.addons = builder.addons.filter(a => a.label !== item.label);
          }
        } else {
          // Clear active from siblings
          [...div.querySelectorAll(".choice")].forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          switch (category) {
            case "RAM": builder.setRAM(item); break;
            case "Storage": builder.setStorage(item); break;
            case "GPU": builder.setGPU(item); break;
            case "Warranty": builder.setWarranty(item); break;
            case "OS": builder.setOS(item); break;
          }
        }
        updateSummary();
      };

      div.appendChild(btn);
    });
    container.appendChild(div);
  }
}

function updateSummary() {
  const laptop = builder.build();

  document.getElementById("price-ram").textContent = laptop.ram ? `+₹${laptop.ram.price}` : "—";
  document.getElementById("price-storage").textContent = laptop.storage ? `+₹${laptop.storage.price}` : "—";
  document.getElementById("price-gpu").textContent = laptop.gpu ? `+₹${laptop.gpu.price}` : "—";
  document.getElementById("price-warranty").textContent = laptop.warranty ? `+₹${laptop.warranty.price}` : "—";
  document.getElementById("price-os").textContent = laptop.os ? `+₹${laptop.os.price}` : "—";
  document.getElementById("price-addons").textContent = laptop.addons.length ? 
    laptop.addons.map(a => a.label).join(", ") + ` (+₹${laptop.addons.reduce((s,a)=>s+a.price,0)})`
    : "—";

  document.getElementById("grand").textContent = "₹ " + laptop.getTotal();
}

// === Presets ===
document.getElementById("preset-student").onclick = () => {
  builder = new LaptopBuilder()
    .setRAM(OPTIONS.RAM[0])
    .setStorage(OPTIONS.Storage[0])
    .setGPU(OPTIONS.GPU[0])
    .setWarranty(OPTIONS.Warranty[0])
    .setOS(OPTIONS.OS[0])
    .addAddon(OPTIONS.Addons[2]); // Laptop Bag
  renderOptions();
  updateSummary();
};

document.getElementById("preset-gaming").onclick = () => {
  builder = new LaptopBuilder()
    .setRAM(OPTIONS.RAM[2])
    .setStorage(OPTIONS.Storage[1])
    .setGPU(OPTIONS.GPU[2])
    .setWarranty(OPTIONS.Warranty[1])
    .setOS(OPTIONS.OS[1])
    .addAddon(OPTIONS.Addons[0])
    .addAddon(OPTIONS.Addons[1]);
  renderOptions();
  updateSummary();
};

document.getElementById("reset").onclick = () => {
  builder = new LaptopBuilder();
  renderOptions();
  updateSummary();
};

// === Cart + Debug ===
document.getElementById("addCart").onclick = () => {
  const laptop = builder.build();
  document.getElementById("miniCart").textContent =
    "Added to cart: " + JSON.stringify(laptop, null, 2);
};
document.getElementById("debugBtn").onclick = () => {
  alert(JSON.stringify(builder.build(), null, 2));
};

// === Add Feature Help ===
document.getElementById("add-feature").onclick = e => {
  e.preventDefault();
  alert("To add a new optional feature, just add a new chain method in LaptopBuilder (e.g., setColor) and update OPTIONS.");
};

// Init
renderOptions();
updateSummary();
// === Cart Drawer and Actions ===
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");

// Cart state
let cart = [];

document.getElementById("cartBtn").onclick = () => {
  cartDrawer.classList.add("open");
  renderCart();
};
document.getElementById("closeCart").onclick = () => {
  cartDrawer.classList.remove("open");
};

// Override Add to Cart to push into cart array
document.getElementById("addCart").onclick = () => {
  const laptop = builder.build();
  cart.push(laptop);
  renderCart();
  alert("Item added to cart!");
};

// Render Cart Items
function renderCart() {
  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
    return;
  }
  cartItems.innerHTML = cart.map((item, idx) => `
    <div style="border-bottom:1px solid #eee;padding:6px 0">
      <strong>Laptop ${idx+1}</strong><br>
      RAM: ${item.ram?.label || "-"}, 
      Storage: ${item.storage?.label || "-"}, 
      GPU: ${item.gpu?.label || "-"}<br>
      Total: ₹${item.getTotal()}
    </div>
  `).join("");
}

// Sign In / Orders buttons
document.getElementById("signinBtn").onclick = () => {
  alert("Redirecting to Sign In page (demo).");
};
document.getElementById("ordersBtn").onclick = () => {
  alert("My Orders (demo): \n- Order #1: Gaming Laptop\n- Order #2: Student Laptop");
};
