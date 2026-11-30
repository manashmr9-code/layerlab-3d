/* LAYERLAB 3D — site behaviour, no libraries or build tools.
   1. Edit STORE to set real contact, shipping and UPI details.
   2. Edit products.js for products. 3. Open index.html to preview. */
(async () => {
  'use strict';
  const STORE = {
    whatsapp: '919282625821', // Country code + number, digits only.
    email: 'manashmr999@gmail.com',
    upiId: 'raydebashish8@okicici', // Confirm ownership and business-use eligibility before going live.
    qrImage: 'images/upi-qr.png', // Amount-free QR; enter the confirmed amount in the UPI app.
    freeAbove: 999, // Strictly above ₹999; change to match your final policy.
    shippingFee: null // Set an actual rupee charge here; null = quote on WhatsApp.
  };
  // The public browser key is intentionally public. Never use a secret key here.
  // Local file preview retains the original sample catalogue; hosted pages read Supabase.
  const CONFIG = {url:'https://wgpcitvixczgfwotncwu.supabase.co',key:'sb_publishable_vL3fOUGf-0Y5tPwKZC4Rwg_3NYUmjj5'};
  let PRODUCTS = (window.PRODUCTS || []).map(p=>({...p,id:String(p.id)}));
  let catalogueError = false;
  if (location.protocol !== 'file:') {
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(),8000);
    try {
      const fields='id,storefront_id,name,category,price,old,description,material,colour,dimensions,print_time,image_url,images,image_alt,featured,personalised,tag';
      const res=await fetch(CONFIG.url+'/rest/v1/products?select='+fields+'&active=eq.true&order=storefront_id.asc.nullslast,id.asc&limit=1000',{headers:{apikey:CONFIG.key},signal:controller.signal,cache:'no-store'});
      if(!res.ok)throw Error('Catalogue request failed: '+res.status);
      const rows=await res.json();
      if(!Array.isArray(rows))throw Error('Unexpected catalogue response');
      PRODUCTS=rows.filter(p=>Number.isInteger(p.price)&&p.price>0).map(p=>({
        id:String(p.storefront_id??p.id),name:p.name||'Product',category:p.category||'Other',price:p.price,
        oldPrice:p.old>p.price?p.old:0,description:p.description||'',material:p.material||'Confirm with store',
        dimensions:p.dimensions||'Confirm with store',printTime:p.print_time||'Confirm with store',
        image:/^images\/[\w.-]+$/.test(p.image_url||'')||/^https:\/\//i.test(p.image_url||'')?p.image_url:'images/studio.svg',
        images: Array.isArray(p.images) ? p.images : [],
         alt:p.image_alt||p.name||'Product concept',featured:!!p.featured,personalised:!!p.personalised,tag:p.tag||'',
        colors:String(p.colour||'').split(/[,/]/).map(c=>c.trim()).filter(Boolean).filter((c,i,a)=>a.indexOf(c)===i)
      })).map(p=>({...p,colors:p.colors.length?p.colors:['Confirm colour']}));
    } catch(e){
      // Do not silently sell stale sample products if the real database is unavailable.
      console.warn('LayerLab catalogue unavailable',e);PRODUCTS=[];catalogueError=true;
    } finally {clearTimeout(timeout);}
  }
  if(catalogueError){const msg=document.createElement('div');msg.className='announcement';msg.setAttribute('role','alert');msg.textContent='Catalogue temporarily unavailable. Refresh or contact us on WhatsApp. Your saved bag will remain on this device.';document.querySelector('main')?.prepend(msg);}

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const money = n => '₹' + Number(n).toLocaleString('en-IN', {maximumFractionDigits:2});
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const productById = id => PRODUCTS.find(p => p.id === String(id));
  const whatsapp = message => `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(message)}`;
  const colourHex = {Ivory:'#f0eadd',Sand:'#c6aa8e',Charcoal:'#353638',Sage:'#879781'};
  const CART_KEY = 'layerlab3d.cart.v1';
  let storageOK = true;
  function load(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (_) { storageOK = false; return fallback; }
  }
  function save(key, data) {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch (_) { storageOK = false; toast('Browser storage unavailable. Cart may not persist.'); }
  }
  // Ignore stale or malformed cart records and always use the catalogue price.
  // Some browsers isolate localStorage for each file:// page. In local preview
  // only, carry the non-personal cart/wishlist through internal navigation.
  // On a hosted site, ordinary same-origin localStorage handles everything.
  if (location.protocol === 'file:' && location.hash.startsWith('#llstate=')) {
    try {
      const data = JSON.parse(decodeURIComponent(location.hash.slice(9)));
      if (Array.isArray(data.cart)) save(CART_KEY, data.cart);
      if (Array.isArray(data.saved)) save('layerlab3d.wishlist.v1', data.saved);
      const anchor = typeof data.anchor === 'string' && /^#[a-zA-Z0-9_-]*$/.test(data.anchor) ? data.anchor : '';
      try { history.replaceState(null, '', location.pathname + location.search + anchor); }
      catch (_) { location.hash = anchor; }
      if (anchor) requestAnimationFrame(() => document.getElementById(anchor.slice(1))?.scrollIntoView());
    } catch (_) { /* A malformed preview fragment is harmless. */ }
  }
  const stored = load(CART_KEY, []);
  let cart = (Array.isArray(stored) ? stored : []).filter(x => x && productById(x.id) && Number.isInteger(x.qty) && x.qty > 0 && x.qty <= 99 && productById(x.id).colors.includes(x.color)).map(x => ({id:String(x.id),qty:x.qty,color:x.color}));
  let saved = load('layerlab3d.wishlist.v1', []);
  if (!Array.isArray(saved)) saved = []; else saved=saved.map(String);
  const count = () => cart.reduce((n, item) => n + item.qty, 0);
  const subtotal = () => cart.reduce((n,item) => n + productById(item.id).price * item.qty,0);
  function toast(message) {
    const el = $('#toast'); if (!el) return;
    el.textContent = message; el.classList.add('visible');
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('visible'), 3200);
  }
  function updateCount() {
    $$('.cart-count').forEach(el => el.textContent = count());
    const link = $('.bag-link'); if(link) link.setAttribute('aria-label', `Bag, ${count()} items`);
  }
  function persist() { if(!catalogueError) save(CART_KEY, cart); updateCount(); }
  function add(id, color, quantity = 1) {
    const p = productById(id); if (!p || !p.colors.includes(color)) return;
    const qty = Math.max(1, Math.min(99, Math.floor(Number(quantity) || 1)));
    const line = cart.find(x => x.id === p.id && x.color === color);
    if (line) line.qty = Math.min(99, line.qty + qty);
    else cart.push({id:p.id,color,qty});
    persist(); toast(`${p.name} added to your bag.`);
  }
  if (location.protocol === 'file:') {
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const raw = a.getAttribute('href');
      if (!raw || raw.startsWith('#')) return;
      try {
        const url = new URL(a.href, location.href);
        if (url.protocol !== 'file:' || !/\/(index|shop|product|cart|about|contact)\.html$/.test(url.pathname) || url.pathname.slice(0,url.pathname.lastIndexOf('/')) !== location.pathname.slice(0,location.pathname.lastIndexOf('/'))) return;
        url.hash = 'llstate=' + encodeURIComponent(JSON.stringify({cart, saved, anchor:url.hash}));
        e.preventDefault(); location.href = url.href;
      } catch (_) { /* Use normal navigation if URL parsing is unavailable. */ }
    });
  }
  // Shared navigation, links and site footer are defined in each HTML file for SEO.
  const menuButton = $('#menu-toggle'), nav = $('#site-nav');
  if (menuButton && nav) {
    function closeMenu(){ menuButton.setAttribute('aria-expanded','false'); nav.classList.remove('open'); }
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') === 'true';
      if (open) closeMenu(); else {menuButton.setAttribute('aria-expanded','true'); nav.classList.add('open');}
    });
    nav.addEventListener('click', e => {if(e.target.closest('a')) closeMenu();});
    document.addEventListener('keydown', e => {if(e.key==='Escape') closeMenu();});
  }
  $$('[data-whatsapp]').forEach(a => a.href = whatsapp(a.dataset.whatsapp || 'Hi LayerLab 3D! I would like to know more.'));
  $$('[data-email]').forEach(a => {a.href = 'mailto:' + STORE.email; a.textContent = STORE.email;});
  $$('[data-phone]').forEach(a => {a.href = 'tel:+' + STORE.whatsapp; a.textContent = '+91 ' + STORE.whatsapp.slice(2);});
  updateCount();
  if (!storageOK) toast('Browser storage is unavailable. Try a normal browser window.');

  // Product cards and catalogue search/filter/sort.
  function card(p) {
    const liked = saved.includes(p.id);
    return `<article class="product-card"><div class="product-visual"><a href="product.html?id=${p.id}" aria-label="View ${escape(p.name)}"><img src="${escape(p.image)}" alt="${escape(p.alt)}" loading="lazy" width="600" height="600"></a>${p.tag ? `<span class="product-tag">${escape(p.tag)}</span>` : ''}<button class="heart ${liked?'liked':''}" data-save="${p.id}" aria-label="${liked?'Remove from':'Add to'} wishlist: ${escape(p.name)}" aria-pressed="${liked}">${liked?'♥':'♡'}</button></div><div class="product-info"><p class="eyebrow">${escape(p.category)}</p><h3><a href="product.html?id=${p.id}">${escape(p.name)}</a></h3><div class="product-bottom"><span class="price">${money(p.price)} ${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}</span><button class="quick-add" data-add="${p.id}" aria-label="Add ${escape(p.name)} to bag">+</button></div></div></article>`;
  }
  const featured = $('#featured-products');
  if (featured) {const picks=PRODUCTS.filter(p=>p.featured); featured.innerHTML=(picks.length?picks:PRODUCTS).slice(0,4).map(card).join('');}
  const grid = $('#shop-grid');
  let showSaved = false;
  function renderShop() {
    if (!grid) return;
    const search = ($('#search')?.value || '').trim().toLowerCase(), category = $('#category')?.value || 'all', sort = $('#sort')?.value || 'featured';
    let list = PRODUCTS.filter(p => (category==='all'||p.category===category) && (!showSaved||saved.includes(p.id)) && `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(search));
    if (sort==='low') list.sort((a,b)=>a.price-b.price);
    if (sort==='high') list.sort((a,b)=>b.price-a.price);
    if (sort==='name') list.sort((a,b)=>a.name.localeCompare(b.name));
    $('#result-count').textContent = `${list.length} ${list.length===1?'product':'products'}`;
    grid.innerHTML = list.length ? list.map(card).join('') : '<div class="empty-state"><h2>No products found.</h2><p>Try a different search or clear the filters.</p><button class="btn secondary" id="reset-filters">Clear filters</button></div>';
  }
  if (grid) {
    const category = $('#category');
    [...new Set(PRODUCTS.map(p=>p.category))].forEach(c => category.add(new Option(c,c)));
    const params = new URLSearchParams(location.search);
    if ([...category.options].some(o=>o.value===params.get('category'))) category.value=params.get('category');
    if(params.get('saved')==='1') {showSaved=true; $('#saved-filter').setAttribute('aria-pressed','true');}
    $('#search').addEventListener('input',renderShop); category.addEventListener('change',renderShop); $('#sort').addEventListener('change',renderShop);
    $('#saved-filter').addEventListener('click',()=>{showSaved=!showSaved;$('#saved-filter').setAttribute('aria-pressed',String(showSaved));renderShop();});
    renderShop();
  }
  document.addEventListener('click', e => {
    const addBtn = e.target.closest('[data-add]');
    if(addBtn) {const p=productById(addBtn.dataset.add); if(p) add(p.id,p.colors[0]);}
    const heart=e.target.closest('[data-save]');
    if(heart) {const id=String(heart.dataset.save); if(!productById(id))return; saved=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];save('layerlab3d.wishlist.v1',saved);const liked=saved.includes(id);heart.classList.toggle('liked',liked);heart.textContent=liked?'♥':'♡';heart.setAttribute('aria-pressed',String(liked));heart.setAttribute('aria-label',`${liked?'Remove from':'Add to'} wishlist: ${productById(id).name}`);if(showSaved)renderShop();}
    if(e.target.closest('#reset-filters')) {$('#search').value='';$('#category').value='all';$('#sort').value='featured';showSaved=false;$('#saved-filter').setAttribute('aria-pressed','false');renderShop();}
  });

  // One product template uses the ID in product.html?id=1.
  const detail = $('#product-detail');
  if(detail) {
    const p = productById(new URLSearchParams(location.search).get('id'));
    if(!p) detail.innerHTML='<div class="empty-state"><h1>Product not found.</h1><p>Explore our collection to find something you love.</p><a class="btn primary" href="shop.html">Browse the shop</a></div>';
    else {
      document.title=`${p.name} | LayerLab 3D`;
      [['meta[name="description"]',p.description],['meta[property="og:title"]',document.title],['meta[property="og:description"]',p.description]].forEach(([s,v])=>$(s)?.setAttribute('content',v));
       // Dynamic product SEO
const seoUrl = new URL(
  'https://layerlab3d.dpdns.org/product'
);

seoUrl.searchParams.set('id', p.id);

const seoDescription = p.description ||
  `Discover ${p.name} at LayerLab 3D.`;

function setProductMeta(attribute, name, value) {
  let tag = document.head.querySelector(
    `meta[${attribute}="${name}"]`
  );

  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attribute, name);
    document.head.appendChild(tag);
  }

  tag.setAttribute('content', value);
}

setProductMeta('name', 'description', seoDescription);
setProductMeta('property', 'og:title', document.title);
setProductMeta('property', 'og:description', seoDescription);
setProductMeta('property', 'og:url', seoUrl.href);
setProductMeta('property', 'og:type', 'product');

if (p.image) {
  try {
    setProductMeta(
      'property',
      'og:image',
      new URL(p.image, seoUrl.href).href
    );
  } catch (error) {
    console.warn('Invalid product image URL');
  }
}

setProductMeta('property', 'og:image:alt', p.name);
setProductMeta('name', 'twitter:card', 'summary_large_image');

let canonical = document.querySelector('link[rel="canonical"]');

if (!canonical) {
  canonical = document.createElement('link');
  canonical.rel = 'canonical';
  document.head.appendChild(canonical);
}

canonical.href = seoUrl.href;
// Product structured data
const productSchema = {
  "@context": "https://schema.org",
  "@type": "Product",
  "name": p.name,
  "description": seoDescription,
  "sku": String(p.id),
  "url": seoUrl.href,
  "category": p.category,
  "offers": {
    "@type": "Offer",
    "url": seoUrl.href,
    "priceCurrency": "INR",
    "price": Number(p.price),
    "seller": {
      "@type": "Organization",
      "name": "LayerLab 3D"
    }
  }
};
// LayerLab 3D merchant information

// Add only verified own-brand product IDs here.
// Keep '2' only if Lunar Glow Lamp is your own-brand product.
const ownBrandIds = new Set(['2']);

if (ownBrandIds.has(String(p.id))) {
  productSchema.brand = {
    "@type": "Brand",
    "name": "LayerLab 3D"
  };
}

// Made-to-order products currently available to purchase
productSchema.offers.availability =
  "https://schema.org/InStock";

productSchema.offers.itemCondition =
  "https://schema.org/NewCondition";

// Shipping cost for a single-item order
productSchema.offers.shippingDetails = {
  "@type": "OfferShippingDetails",

  "shippingRate": {
    "@type": "MonetaryAmount",
    "value": Number(p.price) > 999 ? 0 : 99,
    "currency": "INR"
  },

  "shippingDestination": {
    "@type": "DefinedRegion",
    "addressCountry": "IN"
  },

  "deliveryTime": {
    "@type": "ShippingDeliveryTime",

    "handlingTime": {
      "@type": "QuantitativeValue",
      "minValue": 2,
      "maxValue": 4,
      "unitCode": "DAY"
    },

    "transitTime": {
      "@type": "QuantitativeValue",
      "minValue": 5,
      "maxValue": 10,
      "unitCode": "DAY"
    }
  }
};

// End merchant information
const schemaImages = [...new Set(
  [p.image, ...(Array.isArray(p.images) ? p.images : [])]
)]
.filter(img => typeof img === 'string' && img.trim())
.map(img => {
  try {
    const url = new URL(img, seoUrl.href);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
})
.filter(Boolean);

if (schemaImages.length) {
  productSchema.image = schemaImages;
}

let schemaTag = document.getElementById('product-schema');

if (!schemaTag) {
  schemaTag = document.createElement('script');
  schemaTag.id = 'product-schema';
  schemaTag.type = 'application/ld+json';
  document.head.appendChild(schemaTag);
}

schemaTag.textContent = JSON.stringify(productSchema);

// End product structured data
// End dynamic product SEO
       detail.innerHTML=`<nav class="breadcrumb" aria-label="Breadcrumb"><a href="index.html">Home</a> / <a href="shop.html">Shop</a> / <span>${escape(p.name)}</span></nav><div class="detail-layout"><div class="detail-image"><img src="${escape(p.image)}" alt="${escape(p.alt)}" width="600" height="600"><span class="image-note">Illustrative product concept</span></div><div class="detail-copy"><p class="eyebrow">${escape(p.category)} · Made to order</p><h1>${escape(p.name)}</h1><p class="detail-price">${money(p.price)} ${p.oldPrice?`<del>${money(p.oldPrice)}</del>`:''}</p><p class="lead">${escape(p.description)}</p><form id="product-form"><fieldset><legend>Colour</legend><div class="swatches">${p.colors.map((c,i)=>`<label class="swatch"><input type="radio" name="color" value="${escape(c)}" ${i===0?'checked':''}><span><i style="background:${colourHex[c]||'#ccc'}"></i>${escape(c)}</span></label>`).join('')}</div></fieldset><div class="quantity-label"><label for="product-qty">Quantity</label><div class="quantity"><button type="button" data-step="-1" aria-label="Decrease quantity">−</button><input id="product-qty" type="number" min="1" max="99" value="1" required><button type="button" data-step="1" aria-label="Increase quantity">+</button></div></div><button class="btn primary wide" type="submit">Add to bag <span>↗</span></button><a class="btn secondary wide" href="cart.html">View bag & checkout</a></form><dl class="specs"><div><dt>Material</dt><dd>${escape(p.material)}</dd></div><div><dt>Dimensions</dt><dd>${escape(p.dimensions)}</dd></div><div><dt>Estimated print time</dt><dd>${escape(p.printTime)}</dd></div></dl><p class="small muted">Concept image and sample specifications. Confirm final finish, dimensions, accessories and availability on WhatsApp before paying.${p.personalised?' Add your custom text in the checkout notes.':''}</p><a class="text-link" href="${escape(whatsapp('Hi LayerLab 3D! I have a question about '+p.name+'.'))}" target="_blank" rel="noopener">Ask about this product ↗</a></div></div>`;

const galleryImages = [...new Set(
  [p.image, ...(p.images || [])]
)].filter(url =>
  typeof url === 'string' &&
  (/^https:\/\//i.test(url) ||
   /^images\/[\w.-]+$/.test(url))
);

const mainImage = $('.detail-image img', detail);

if (mainImage && galleryImages.length > 1) {
  const gallery = document.createElement('div');

  gallery.style.cssText =
    'display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;';

  galleryImages.forEach((url, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `View image ${i + 1}`);
    button.style.cssText =
      'padding:3px;border:1px solid #ddd;border-radius:10px;background:white;cursor:pointer;';

    const img = document.createElement('img');
    img.src = url;
    img.alt = p.name + ' - Image ' + (i + 1);
    img.style.cssText =
      'width:80px;height:80px;object-fit:cover;border-radius:7px;display:block;';

    button.appendChild(img);

    button.onclick = () => {
      mainImage.src = url;
      [...gallery.children].forEach(b =>
        b.style.borderColor = '#ddd'
      );
      button.style.borderColor = '#222';
    };

    gallery.appendChild(button);
  });

  const imageBox = $('.detail-image', detail);
  const wrapper = document.createElement('div');
  wrapper.style.minWidth = '0';
  imageBox.before(wrapper);
  wrapper.append(imageBox, gallery);
}

       $('#product-form').addEventListener('submit',e=>{e.preventDefault();add(p.id,new FormData(e.target).get('color'),$('#product-qty').value);});
      $$('[data-step]',detail).forEach(b=>b.addEventListener('click',()=>{const input=$('#product-qty');input.value=Math.max(1,Math.min(99,(Number(input.value)||1)+Number(b.dataset.step)));}));
      $('#related-products').innerHTML=PRODUCTS.filter(x=>x.id!==p.id&&x.category===p.category).slice(0,4).map(card).join('');
      if(!$('#related-products').children.length) $('#related-section').hidden=true;
    }
    if(!p) $('#related-section').hidden=true;
  }

  // Cart and checkout. No server, no payment confirmation, no automatic orders.
  const cartItems = $('#cart-items');
  function shipping(method) {return method==='pickup'||subtotal()>STORE.freeAbove?0:STORE.shippingFee;}
  function renderCart() {
    if(!cartItems)return;
    const empty=cart.length===0;
    $('#checkout-panel').hidden=empty; $('#cart-summary').hidden=empty;
    $('#cart-heading-count').textContent=`${count()} ${count()===1?'item':'items'}`;
    cartItems.innerHTML=empty?'<div class="empty-state"><div class="empty-icon">◇</div><h2>Your bag is empty.</h2><p>Find a piece that feels like you.</p><a class="btn primary" href="shop.html">Explore the shop</a></div>':cart.map((item,i)=>{const p=productById(item.id);return `<article class="cart-line"><a href="product.html?id=${p.id}"><img src="${escape(p.image)}" alt="${escape(p.alt)}" width="120" height="120"></a><div class="cart-line-info"><a class="cart-name" href="product.html?id=${p.id}">${escape(p.name)}</a><p class="small muted">${escape(item.color)} · ${escape(p.material)}</p><span>${money(p.price)} each</span><div class="quantity"><button data-cart-step="-1" data-line="${i}" aria-label="Decrease ${escape(p.name)} quantity" ${item.qty===1?'disabled':''}>−</button><input type="number" min="1" max="99" value="${item.qty}" data-line-input="${i}" aria-label="Quantity of ${escape(p.name)}"><button data-cart-step="1" data-line="${i}" aria-label="Increase ${escape(p.name)} quantity" ${item.qty===99?'disabled':''}>+</button></div></div><div class="line-end"><strong>${money(p.price*item.qty)}</strong><button class="remove" data-remove="${i}">Remove</button></div></article>`;}).join('');
    updateSummary();
  }
  function updateSummary(){
    if(!cartItems)return;
    const method=$('#delivery').value, fee=shipping(method), total=subtotal();
    $('#subtotal').textContent=money(total); $('#shipping-cost').textContent=fee===null?'To be confirmed':fee===0?'Free':money(fee); $('#total').textContent=money(total+(fee??0))+(fee===null?' + shipping':'');
    $('#shipping-message').textContent=method==='pickup'?'Local pickup in Guwahati — arrange timing on WhatsApp.':total>STORE.freeAbove?'Your order qualifies for free shipping.':`Free shipping on orders above ${money(STORE.freeAbove)}.`;
    const pickup=method==='pickup'; $('#address').required=!pickup; $('#pin').required=!pickup; $('#address-fields').hidden=pickup;
    updatePayment();
  }
  // Generic UPI deep link: opens a compatible installed app, not a payment gateway.
  function updatePayment(){
    const isUpi=$('#payment').value.startsWith('UPI');
    const fee=shipping($('#delivery').value), total=subtotal()+(fee??0);
    const pay=$('#upi-pay'), ref=$('#upi-reference');
    $('.upi-card').hidden=!isUpi;
    $('#upi-reference-field').hidden=!isUpi;
    ref.disabled=!isUpi;
    $('#upi-amount').textContent=fee===null?'Estimated subtotal: '+money(subtotal())+' + shipping':'Estimated total: '+money(total);
    pay.hidden=!STORE.upiId||!isUpi||!cart.length;
    if(STORE.upiId){
      const params=new URLSearchParams({pa:STORE.upiId,pn:'LayerLab 3D',cu:'INR'});
      // Do not prefill an incomplete total when shipping has not been confirmed.
      if(fee!==null&&total>0)params.set('am',total.toFixed(2));
      pay.href='upi://pay?'+params.toString().replace(/\+/g,'%20');
      $('#upi-status').textContent=(fee===null?'Shipping is not finalised. Enter only the amount confirmed on WhatsApp. ':'Verify the amount against your confirmed order. ')+'The QR has no fixed amount. Check the recipient name and UPI ID in your app. If the app does not open, copy the ID or scan the QR. Payment is verified manually.';
    }
  }
  if(cartItems){
    renderCart();
    cartItems.addEventListener('click',e=>{const b=e.target.closest('[data-cart-step],[data-remove]');if(!b)return; if(b.hasAttribute('data-remove')) cart.splice(Number(b.dataset.remove),1);else {const item=cart[Number(b.dataset.line)];if(item)item.qty=Math.max(1,Math.min(99,item.qty+Number(b.dataset.cartStep)));}persist();renderCart();});
    cartItems.addEventListener('change',e=>{const input=e.target.closest('[data-line-input]');if(!input)return;const item=cart[Number(input.dataset.lineInput)];if(item)item.qty=Math.max(1,Math.min(99,Math.floor(Number(input.value)||1)));persist();renderCart();});
    $('#delivery').addEventListener('change',updateSummary);
    const upi=$('#upi-id'), qr=$('#upi-qr');
    upi.textContent=STORE.upiId||'UPI ID coming soon';
    if(STORE.qrImage && STORE.upiId){qr.src=STORE.qrImage;qr.hidden=false;$('#qr-placeholder').hidden=true;}
    $('#payment').addEventListener('change',updatePayment);
    const copy=$('#upi-copy'); copy.hidden=!STORE.upiId;
    copy.addEventListener('click',async()=>{
      try {await navigator.clipboard.writeText(STORE.upiId);toast('UPI ID copied.');}
      catch (_) {toast('Select and copy the UPI ID shown above.');}
    });
    $('#checkout-form').addEventListener('submit',e=>{
      e.preventDefault(); if(!cart.length)return;
      const data=new FormData(e.target), delivery=data.get('delivery'), fee=shipping(delivery);
      const lines=cart.map(item=>{const p=productById(item.id);return `• ${p.name} (${item.color}) × ${item.qty} — ${money(p.price*item.qty)}`;});
      const message=['Hi LayerLab 3D! I would like to place an order.','',...lines,'',`Subtotal: ${money(subtotal())}`,`Shipping: ${fee===null?'Please confirm':money(fee)}`,`Total: ${money(subtotal()+(fee??0))}${fee===null?' + shipping':''}`,'',`Name: ${data.get('name').trim()}`,`Phone: ${data.get('phone').trim()}`,`Delivery: ${delivery==='pickup'?'Guwahati pickup':'Shipping'}`, ...(delivery==='pickup'?[]:[`Address: ${data.get('address').trim()}`,`PIN: ${data.get('pin').trim()}`]),`Payment preference: ${data.get('payment')}`, ...(String(data.get('payment')).startsWith('UPI')?[`UPI reference: ${String(data.get('upiReference')||'').trim()||'Not provided'} (payment not verified)`]:[]),`Notes: ${data.get('notes').trim()||'None'}`,(String(data.get('payment')).startsWith('UPI')&&String(data.get('upiReference')||'').trim()?'Payment reference supplied for verification. Please match this to my existing order if applicable.':'Please confirm availability, shipping and the final amount before payment.')].join('\n');
      // A visible fallback link is also provided if the browser blocks new tabs.
      const link=$('#order-link');link.href=whatsapp(message);link.hidden=false;$('#order-status').textContent='Your message is ready. Send it in WhatsApp to request the order. Your bag stays saved.';
      window.open(link.href,'_blank','noopener,noreferrer');
    });
  }
  // Custom requests are enquiries, not orders. Files can be attached in WhatsApp.
  const custom=$('#custom-form');
  if(custom)custom.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(custom);const url=whatsapp(`Hi LayerLab 3D! I would like a custom print.\nName: ${d.get('name')}\nProject: ${d.get('project')}\nDetails: ${d.get('details')}\nI can attach my reference files in this chat.`);const link=$('#custom-link');link.href=url;link.hidden=false;window.open(url,'_blank','noopener,noreferrer');});
})();
