function sale_percentage(cost, sale) {
  return Math.round((1 - sale / cost) * 100);
}

function stock_meta(stock_quantity, stock_min) {
  if (stock_quantity > stock_min) {
    return `In stock: ${stock_quantity}`;
  }
  else {
    return `Out of stock`;
  }
}

function assemble_product(json_elemment) {
  const product = document.createElement("article");
  product.classList.add("product");

  const product_image = document.createElement("div");
  product_image.classList.add("product-image");

  if (json_elemment["is_featured"]) {
    product.classList.add("featured");
    
    const feat_tag = document.createElement("span");
    feat_tag.innerText = "Featured";
    feat_tag.classList.add("tag");
    product_image.appendChild(feat_tag);
  }

  if (json_elemment["sale_price"] != null) {
    const sale_tag = document.createElement("span");
    sale_tag.innerText = `${sale_percentage(json_elemment["sale_price"], json_elemment["price"])}%`;
    sale_tag.classList.add("tag");
    sale_tag.classList.add("tag-sale");
    product_image.appendChild(sale_tag);
  }

  if (json_elemment["stock_quantity"] <= json_elemment["min_stock_level"]) {
    product.classList.add("out-of-stock");

    const mute_tag = document.createElement("span");
    mute_tag.innerText = "Sold out";
    mute_tag.classList.add("tag");
    mute_tag.classList.add("tag-muted");
    product_image.appendChild(mute_tag);
  }

  const product_body = document.createElement("div");
  product_body.classList.add("product-body");

  const title = document.createElement("h2");
  title.classList.add("product-title");
  title.innerText = json_elemment["name"];
  product_body.appendChild(title);

  const desc = document.createElement("p");
  desc.classList.add("product-desc");
  desc.innerText = json_elemment["description"];
  product_body.appendChild(desc);

  const meta = document.createElement("p");
  meta.classList.add("product-meta");
  meta.innerText = `★ ${json_elemment["rating_average"]} (${json_elemment["rating_count"]}) · ${stock_meta(json_elemment["stock_quantity"], json_elemment["min_stock_level"])}`;
  product_body.appendChild(meta);

  const product_footer = document.createElement("div");
  product_footer.classList.add("product-footer");

  const product_prices = document.createElement("div");
  product_prices.classList.add("product-prices");

  if (json_elemment["sale_price"] != null) {
    const price_old = document.createElement("p");
    price_old.classList.add("old-price");
    price_old.innerText = `$${json_elemment["price"]}`
    product_prices.appendChild(price_old)

    const price_sale = document.createElement("p");
    price_sale.classList.add("sale");
    price_sale.innerText = `$${json_elemment["sale_price"]}`
    product_prices.appendChild(price_sale)
  }
  else {
    const price = document.createElement("p");
    price.classList.add("price");
    price.innerText = `$${json_elemment["price"]}`;
    product_prices.appendChild(price)
  }

  product_footer.appendChild(product_prices);

  const buy = document.createElement("button")
  buy.classList.add("btn");
  buy.classList.add("btn-primary");
  buy.classList.add("btn-sm");
  if (json_elemment["stock_quantity"] <= json_elemment["min_stock_level"]) {
    buy.setAttribute("disabled", true);
  }
  buy.innerText = "Add to cart"
  product_footer.appendChild(buy);

  product.appendChild(product_image);
  product.appendChild(product_body);
  product.appendChild(product_footer);

  return product;
};

function assemble_pagination(json_pagination) {
  const pagination = document.createElement("nav");
  pagination.classList.add("pagination")

  const prev = document.createElement("button");
  prev.id = "prev"
  prev.setAttribute("type", "button")
  prev.classList.add("btn");
  prev.innerText = "← Prev";
  if (json_pagination["hasPrev"] == false) {
    prev.disabled = true;
  }
  pagination.appendChild(prev);

  const page_info = document.createElement("span");
  page_info.classList.add("page-info");
  page_info.innerText = `Page ${json_pagination["page"]} of ${json_pagination["totalPages"]}`;
  pagination.appendChild(page_info);

  const next = document.createElement("button");
  next.id = "next"
  next.setAttribute("type", "button")
  next.classList.add("btn");
  next.innerText = "Next →";
  if (json_pagination["hasNext"] == false) {
    next.disabled = true;
  }
  pagination.appendChild(next);

  return pagination
}

export async function load_page(page) {
  const page_nav = document.querySelector("#page-nav");
  const products_page = document.querySelector("#products");

  page_nav.replaceChildren();
  products_page.replaceChildren();

  try {
    const load_info = await fetch(`/api/products?page=${page}&limit=10`, {
      headers: {
        'www-authenticate': `Bearer ${localStorage.token}`
      }
    });
    if (load_info.status === 401) {
      show_login();
      return;
    }

    const info_json = await load_info.json();

    const products_info = info_json["data"];
    const pagination_info = info_json["pagination"];

    products_info.forEach(product => {
      products_page.appendChild(assemble_product(product));
    });

    page_nav.appendChild(assemble_pagination(pagination_info));

    const btn_next = document.querySelector("#next");
    btn_next.addEventListener('click', async () => {
      load_page(pagination_info["page"] + 1)
    });

    const btn_prev = document.querySelector("#prev");
    btn_prev.addEventListener('click', async () => {
      load_page(pagination_info["page"] - 1)
    });
  }
  catch {
    alert("Error: API fetch failed")
  }
}

function show_main(login) {
  const login_page = document.querySelector("#login-screen");
  login_page.style = "display: none";
  document.querySelector("#login").innerHTML=login;
  load_page(1);
}

function show_login() {
  localStorage.removeItem('token');

  const login_page = document.querySelector("#login-screen");
  login_page.style = '';
}

async function login(login, password) {
  const res = await fetch('/auth', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ login: login, password: password }),
  });

  if (!res.ok) {
    return { ok: false };
  }

  const res_json = await res.json();
  localStorage.setItem('token', res_json['token']);
  return { ok: true };
  }

export function init() {
  document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const login_value = document.getElementById('login-box').value;
  const password_value = document.getElementById('password-box').value
  const result = await login(login_value, password_value);

  if (result.ok) {
    show_main(login_value);
  } else {
    alert("Wrong login or password.");
    }
  });

  document.getElementById('logout-btn').addEventListener('click', (e) => {
    show_login();
  })

  show_main(getNameFromToken(localStorage.getItem('token')));
}

function getNameFromToken(token) {
  if (token === null) {
    return '';
  }

  const payload = token.split('.')[1];
  const payload_json = fromBase64URL(payload);

  return payload_json['name'];
}

function fromBase64URL(base64URL) {
  const base64 = base64URL.replace(/-/g, '+').replace(/_/g, '/');

  const binaryString = atob(base64);
  const bytes = Uint8Array.from(binaryString, (char) => char.charCodeAt(0));
  const jsonString = new TextDecoder().decode(bytes);

  return JSON.parse(jsonString);
}

if (document.getElementById('login-form')) {
  init();
}
