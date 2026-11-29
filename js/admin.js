/* All writes use the signed-in user's token. Database policies, not this UI,
   enforce administrator access. No secret keys or passwords are stored here. */
(()=>{'use strict';const $=s=>document.querySelector(s),db=window.LL_DB;
let products=[],orders=[],editProduct=null,editOrder=null,owner=null;
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
function notice(msg,error=false){const n=$('#notice');n.textContent=msg;n.classList.toggle('error',error);n.hidden=false;}
function check(result){if(result.error)throw result.error;return result.data;}
function el(tag,txt){const x=document.createElement(tag);if(txt!==undefined)x.textContent=String(txt);return x;}
function btn(text,fn){const b=el('button',text);b.type='button';b.onclick=fn;return b;}
function safeImage(s){return /^images\/[\w.-]+$/.test(s||'')||/^https:\/\//i.test(s||'')?s:'images/studio.svg';}
async function task(button,fn){if(button)button.disabled=true;try{await fn();}catch(e){notice(e.message||String(e),true);}finally{if(button)button.disabled=false;}}
function resetUI(){owner=null;products=[];orders=[];editProduct=null;editOrder=null;$('#product-list').replaceChildren();$('#order-list').replaceChildren();$('#legacy-orders').replaceChildren();$('#product-form').reset();$('#order-form').reset();$('#product-form').hidden=true;$('#order-form').hidden=true;$('#dashboard').hidden=true;$('#logout').hidden=true;$('#login').hidden=false;}
if(!db){notice('Supabase library could not load. Check your connection and refresh.',true);$('#login-form button').disabled=true;return;}
async function assertOwner(){const {user}=check(await db.auth.getUser());if(!user)throw Error('Sign in again.');const p=check(await db.from('profiles').select('id,is_admin').eq('id',user.id).maybeSingle());if(!p||p.is_admin!==true)throw Error('This account does not have administrator permission.');return user;}
$('#login-form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f);task(f.querySelector('button'),async()=>{try{check(await db.auth.signInWithPassword({email:String(d.get('email')).trim(),password:d.get('password')}));owner=await assertOwner();}catch(err){await db.auth.signOut();resetUI();throw err;}finally{f.reset();}$('#identity').textContent=owner.email;$('#login').hidden=true;$('#dashboard').hidden=false;$('#logout').hidden=false;await refresh();notice('Signed in as owner.');});};
$('#logout').onclick=()=>task($('#logout'),async()=>{const r=await db.auth.signOut();resetUI();check(r);notice('Signed out.');});
// Clear the private view if authentication is lost.
db.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT')resetUI();});
async function refresh(){await assertOwner();products=check(await db.from('products').select('*').order('created_at',{ascending:false}).limit(1000));orders=check(await db.from('layerlab_whatsapp_orders').select('*').order('created_at',{ascending:false}).limit(1000));renderProducts();renderOrders();$('#metric-products').textContent=products.filter(p=>p.active).length;$('#metric-orders').textContent=orders.length;$('#metric-pending').textContent=orders.filter(o=>o.payment_status==='pending'&&o.order_status!=='cancelled').length;$('#metric-revenue').textContent=money(orders.filter(o=>o.payment_status==='paid').reduce((n,o)=>n+o.subtotal+o.shipping,0));const target=$('#legacy-orders');target.replaceChildren();try{const old=check(await db.from('orders').select('id,customer_email,total,payment_method,payment_status,order_status,created_at').order('created_at',{ascending:false}).limit(100));if(!old.length)target.append(el('p','No existing orders.'));for(const o of old){const a=el('article');a.className='item';const d=el('div');d.append(el('strong',o.customer_email||o.id),el('p',`${money(o.total)} · ${o.payment_method||'—'} · ${o.payment_status||'—'} · ${o.order_status||'—'}`));a.append(d);target.append(a);}}catch(e){target.append(el('p','Existing orders unavailable: '+e.message));}}
$('#reload').onclick=()=>task($('#reload'),async()=>{await refresh();notice('Data refreshed.');});
for(const b of document.querySelectorAll('[data-tab]'))b.onclick=()=>{for(const x of document.querySelectorAll('[data-tab]')){x.setAttribute('aria-pressed',String(x===b));$('#'+x.dataset.tab).hidden=x!==b;}};
function renderProducts(){const list=$('#product-list'),q=$('#search').value.toLowerCase();list.replaceChildren();for(const p of products.filter(p=>(p.name+' '+p.category).toLowerCase().includes(q))){const a=el('article');a.className='item';const h=el('div');h.className='product-head';const im=el('img');im.src=safeImage(p.image_url);im.alt=p.image_alt||p.name;im.onerror=()=>{im.onerror=null;im.src='images/studio.svg';};const d=el('div');d.append(el('strong',p.name),el('p',`${money(p.price)} · ${p.category} · ${p.active?'Published':'Hidden'} · ${p.stock_quantity==null?'Made to order':'Stock '+p.stock_quantity}`));h.append(im,d);const actions=el('div');actions.className='actions';actions.append(btn('Edit',()=>openProduct(p)),btn(p.active?'Unpublish':'Publish',()=>task(null,async()=>{await assertOwner();check(await db.from('products').update({active:!p.active}).eq('id',p.id).select('id').single());await refresh();notice('Publication status updated.');})),btn('Delete',()=>{if(confirm('Permanently delete '+p.name+'? Existing carts may lose this item. Unpublish is safer.'))task(null,async()=>{await assertOwner();check(await db.from('products').delete().eq('id',p.id).select('id').single());await refresh();notice('Product deleted.');});}));a.append(h,actions);list.append(a);}if(!list.children.length)list.append(el('p','No matching products.'));}
$('#search').oninput=renderProducts;

const productForm = $('#product-form');

for (const i of [2, 3]) {
  const urlLabel = el('label', 'Image ' + i + ' URL (optional)');
  const urlInput = el('input');
  urlInput.name = 'image_url_' + i;
  urlInput.maxLength = 2000;
  urlLabel.append(urlInput);

  const photoLabel = el('label', 'Upload image ' + i);
  const photoInput = el('input');
  photoInput.type = 'file';
  photoInput.name = 'photo_' + i;
  photoInput.accept = 'image/jpeg,image/png,image/webp';
  photoLabel.append(photoInput);

  productForm.querySelector('.fields').append(urlLabel, photoLabel);
}

function openProduct(p) {
  editProduct = p?.id || null;
  const f = $('#product-form');
  f.reset();

  $('#product-form-title').textContent =
    p ? 'Edit product' : 'Add product';

  const fields = [
    'name', 'category', 'price', 'old', 'material',
    'colour', 'dimensions', 'print_time', 'weight',
    'layer_height', 'infill', 'stock_quantity',
    'image_url', 'image_alt', 'tag', 'description'
  ];

  for (const n of fields) {
    f.elements[n].value = p?.[n] ?? '';
  }

  const extras = Array.isArray(p?.images)
    ? p.images.filter(url => url !== p.image_url)
    : [];

  f.elements.image_url_2.value = extras[0] || '';
  f.elements.image_url_3.value = extras[1] || '';

  for (const n of ['active', 'featured', 'personalised']) {
    f.elements[n].checked = !!p?.[n];
  }

  f.hidden = false;
  f.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

$('#new-product').onclick = () => openProduct(null);

$('#cancel-product').onclick = () => {
  $('#product-form').hidden = true;
};

async function uploadProductPhoto(file) {
  const types = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp'
  };

  if (!types[file.type] || file.size > 5 * 1024 * 1024) {
    throw Error('Choose JPG, PNG or WebP under 5 MB.');
  }

  const path = crypto.randomUUID() + '.' + types[file.type];
  const bucket = db.storage.from('layerlab-product-images');

  check(await bucket.upload(path, file, {
    contentType: file.type,
    upsert: false
  }));

  return bucket.getPublicUrl(path).data.publicUrl;
}

$('#product-form').onsubmit = e => {
  e.preventDefault();

  const f = e.currentTarget;
  const id = editProduct;

  task(f.querySelector('[type=submit]'), async () => {
    await assertOwner();

    const d = new FormData(f);
    const val = n => String(d.get(n) || '').trim();
    const p = {};

    const fields = [
      'name', 'category', 'material', 'colour',
      'dimensions', 'print_time', 'weight',
      'layer_height', 'infill', 'image_url',
      'image_alt', 'tag', 'description'
    ];

    for (const n of fields) p[n] = val(n);

    if (!p.name || !p.category || !p.description) {
      throw Error('Name, category and description are required.');
    }

    p.price = Number(val('price'));
    p.old = val('old') ? Number(val('old')) : 0;

    if (p.old && p.old <= p.price) {
      throw Error('Old price must exceed current price.');
    }

    p.stock_quantity = val('stock_quantity')
      ? Number(val('stock_quantity'))
      : null;

    for (const n of ['active', 'featured', 'personalised']) {
      p[n] = f.elements[n].checked;
    }

    const urls = [
      val('image_url'),
      val('image_url_2'),
      val('image_url_3')
    ];

    const files = [
      f.elements.photo.files[0],
      f.elements.photo_2.files[0],
      f.elements.photo_3.files[0]
    ];

    for (let i = 0; i < 3; i++) {
      if (files[i]) {
        urls[i] = await uploadProductPhoto(files[i]);
      }

      if (urls[i] &&
          !/^images\/[\w.-]+$/.test(urls[i]) &&
          !/^https:\/\//i.test(urls[i])) {
        throw Error('Use a valid HTTPS image URL.');
      }
    }

    p.images = [...new Set(urls.filter(Boolean))];

    p.image_url = p.images[0] || 'images/studio.svg';

    if (id) {
      check(await db.from('products')
        .update(p)
        .eq('id', id)
        .select('id')
        .single());
    } else {
      check(await db.from('products')
        .insert({ ...p, id: crypto.randomUUID() })
        .select('id')
        .single());
    }

    f.hidden = true;
    await refresh();
    notice('Product saved successfully.');
  });
};
{function renderOrders(){const list=$('#order-list');list.replaceChildren();for(const o of orders){const a=el('article');a.className='item';const d=el('div');d.append(el('strong',o.customer_name+' · '+money(o.subtotal+o.shipping)),el('p',`${o.customer_phone} · ${o.payment_method} · ${o.payment_status} · ${o.order_status}`),el('p',o.items_text),el('p',o.delivery_details),el('p','Reference: '+(o.payment_reference||'Not supplied')));a.append(d,btn('Edit order',()=>openOrder(o)));list.append(a);}if(!orders.length)list.append(el('p','No WhatsApp orders recorded yet.'));}
function openOrder(o){editOrder=o?.id||null;const f=$('#order-form');f.reset();$('#order-form-title').textContent=o?'Edit order':'Record order';for(const n of ['customer_name','customer_phone','subtotal','shipping','payment_method','payment_reference','payment_status','order_status','delivery_details','items_text'])if(o)f.elements[n].value=o[n]??'';if(!o){f.elements.subtotal.value=0;f.elements.shipping.value=0;}f.hidden=false;f.scrollIntoView({behavior:'smooth',block:'start'});}
$('#new-order').onclick=()=>openOrder(null);$('#cancel-order').onclick=()=>{$('#order-form').hidden=true;};
$('#order-form').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,id=editOrder;task(f.querySelector('[type=submit]'),async()=>{await assertOwner();const d=new FormData(f),p={};for(const n of ['customer_name','customer_phone','payment_method','payment_reference','payment_status','order_status','delivery_details','items_text'])p[n]=String(d.get(n)||'').trim();p.subtotal=Number(d.get('subtotal'));p.shipping=Number(d.get('shipping'));if(p.payment_status==='paid'&&!confirm('Have you verified receipt in your bank or UPI account?'))return;if(id)check(await db.from('layerlab_whatsapp_orders').update(p).eq('id',id).select('id').single());else check(await db.from('layerlab_whatsapp_orders').insert(p).select('id').single());f.hidden=true;await refresh();notice('Order saved.');});};
})();
