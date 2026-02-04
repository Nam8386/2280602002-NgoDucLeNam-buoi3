const API = "https://api.escuelajs.co/api/v1/products";

/* ===== DOM ELEMENTS ===== */
const detailId = document.getElementById("detailId");
const detailTitle = document.getElementById("detailTitle");
const detailPrice = document.getElementById("detailPrice");
const detailDesc = document.getElementById("detailDesc");

const createTitle = document.getElementById("createTitle");
const createPrice = document.getElementById("createPrice");
const createDesc = document.getElementById("createDesc");
const createImage = document.getElementById("createImage");

const searchInput = document.getElementById("searchInput");

/* ===== STATE ===== */
let products = [];
let filtered = [];
let page = 1;
let pageSize = 5;
let sortField = "";
let sortAsc = true;

/* ===== LOAD DATA ===== */
async function loadData() {
  const res = await fetch(API);
  products = await res.json();
  filtered = [...products];
  render();
}

/* ===== RENDER TABLE ===== */
function render() {
  let start = (page - 1) * pageSize;
  let data = filtered.slice(start, start + pageSize);

  const tbody = document.getElementById("tableBody");
  tbody.innerHTML = "";

  data.forEach(p => {
    const tr = document.createElement("tr");
    tr.title = p.description;
    tr.onclick = () => openDetail(p);

    tr.innerHTML = `
      <td>${p.id}</td>
      <td>${p.title}</td>
      <td>$${p.price}</td>
      <td>${p.category?.name || ""}</td>
      <td>
        <img src="${p.images?.[0] || ""}" class="img-thumb">
      </td>
    `;
    tbody.appendChild(tr);
  });

  renderPagination();
}

/* ===== PAGINATION ===== */
function renderPagination() {
  const total = Math.ceil(filtered.length / pageSize);
  const ul = document.getElementById("pagination");
  ul.innerHTML = "";

  for (let i = 1; i <= total; i++) {
    ul.innerHTML += `
      <li class="page-item ${i === page ? "active" : ""}">
        <a class="page-link" onclick="page=${i};render()">${i}</a>
      </li>
    `;
  }
}

/* ===== SEARCH ===== */
searchInput.oninput = e => {
  const v = e.target.value.toLowerCase();
  filtered = products.filter(p =>
    p.title.toLowerCase().includes(v)
  );
  page = 1;
  render();
};

/* ===== PAGE SIZE ===== */
function changePageSize() {
  pageSize = Number(document.getElementById("pageSize").value);
  page = 1;
  render();
}

/* ===== SORT ===== */
function sortBy(field) {
  sortAsc = sortField === field ? !sortAsc : true;
  sortField = field;

  filtered.sort((a, b) => {
    if (a[field] > b[field]) return sortAsc ? 1 : -1;
    if (a[field] < b[field]) return sortAsc ? -1 : 1;
    return 0;
  });

  render();
}

/* ===== EXPORT CSV ===== */
function exportCSV() {
  let csv = "id,title,price\n";
  filtered.forEach(p => {
    csv += `${p.id},"${p.title}",${p.price}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "products.csv";
  a.click();
}

/* ===== DETAIL MODAL ===== */
function openDetail(p) {
  detailId.value = p.id;
  detailTitle.value = p.title;
  detailPrice.value = p.price;
  detailDesc.value = p.description;

  new bootstrap.Modal(document.getElementById("detailModal")).show();
}

/* ===== UPDATE PRODUCT (FIXED) ===== */
async function updateProduct() {
  const id = Number(detailId.value);

  const payload = {
    title: detailTitle.value.trim(),
    price: Number(detailPrice.value),
    description: detailDesc.value.trim()
  };

  if (!payload.title || !payload.description || isNaN(payload.price)) {
    alert("Invalid input");
    return;
  }

  try {
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    /* ✅ FIX: merge bằng payload, KHÔNG dùng response */
    const index = products.findIndex(p => p.id === id);
    if (index !== -1) {
      products[index] = {
        ...products[index],
        ...payload
      };
    }

    /* ✅ GIỮ search hiện tại */
    const keyword = searchInput.value.toLowerCase();
    if (keyword) {
      filtered = products.filter(p =>
        p.title.toLowerCase().includes(keyword)
      );
    } else {
      filtered = [...products];
    }

    render();

    bootstrap.Modal
      .getInstance(document.getElementById("detailModal"))
      .hide();

    alert("Update success (Fake API)");
  } catch (err) {
    console.error(err);
    alert("Update error");
  }
}

/* ===== CREATE MODAL ===== */
function openCreateModal() {
  new bootstrap.Modal(document.getElementById("createModal")).show();
}

/* ===== CREATE PRODUCT ===== */
async function createProduct() {
  const payload = {
    title: createTitle.value.trim(),
    price: Number(createPrice.value),
    description: createDesc.value.trim(),
    categoryId: 1,
    images: [createImage.value.trim()]
  };

  if (!payload.title || !payload.description || isNaN(payload.price)) {
    alert("Invalid input");
    return;
  }

  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const newProduct = await res.json();

    products.unshift(newProduct);
    filtered = [...products];
    page = 1;
    render();

    bootstrap.Modal
      .getInstance(document.getElementById("createModal"))
      .hide();

    alert("Create success (Fake API)");
  } catch (err) {
    console.error(err);
    alert("Create error");
  }
}

/* ===== INIT ===== */
loadData();
