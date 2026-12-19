(function(){
'use strict';
var lang=document.body.dataset.lang==='en'?'en':'it';
var words={
 it:{empty:'Non hai ancora selezionato formati.',emptyHint:'Scegli uno o più formati per preparare il tuo preordine.',qty:'Quantità',remove:'Rimuovi',name:'Nome e cognome',email:'Indirizzo email',note:'Note (facoltative)',send:'Prepara il preordine via email ↗',explain:'Si aprirà il tuo programma email con tutti i dettagli del preordine. Nessun pagamento viene addebitato automaticamente: Italprotein confermerà disponibilità, spedizione e modalità di pagamento via email.',required:'Inserisci nome ed email validi prima di procedere.',added:'Aggiunto al preordine',subject:'Preordine Proamina® — richiesta conferma',intro:'Buongiorno Italprotein,\nvorrei inviare un preordine per i seguenti prodotti:',closing:'Confermo di aver letto i prezzi indicati sul sito e il tempo stimato di arrivo di circa 1 mese. Vi chiedo di confermare disponibilità, spedizione e modalità di pagamento.\n\nGrazie.',fieldName:'Nome',fieldEmail:'Email',fieldNotes:'Note',fallback:'Se il client email non si apre, scrivi a ad@italprotein.com e incolla il riepilogo del preordine.',shipping:'Spedizione',subtotal:'Totale riga',estimatedTotal:'Subtotale prodotti',priceNote:'Prezzo',shippingFootnote:'Le eventuali spese di spedizione non incluse saranno confermate da Italprotein. Paga solo dopo la conferma del preordine.'},
 en:{empty:'No formats selected yet.',emptyHint:'Select one or more formats to prepare your preorder.',qty:'Quantity',remove:'Remove',name:'Full name',email:'Email address',note:'Notes (optional)',send:'Prepare preorder email ↗',explain:'Your email app will open with all preorder details. No payment is charged automatically: Italprotein will confirm availability, shipping and payment terms by email.',required:'Enter a valid name and email address to continue.',added:'Added to preorder',subject:'Proamina® preorder — confirmation request',intro:'Hello Italprotein,\nI would like to place a preorder for the following products:',closing:'I confirm that I have read the prices shown on the site and the estimated arrival time of about 1 month. Please confirm availability, shipping and payment terms.\n\nThank you.',fieldName:'Name',fieldEmail:'Email',fieldNotes:'Notes',fallback:'If your email app does not open, write to ad@italprotein.com and paste this preorder summary.',shipping:'Shipping',subtotal:'Line total',estimatedTotal:'Products subtotal',priceNote:'Price',shippingFootnote:'Any shipping costs not included will be confirmed by Italprotein. Pay only after your preorder is confirmed.'}
}[lang];
var products={
 '0':{it:'Proamina® — Barattolo 1 kg',en:'Proamina® — 1 kg jar',price:55,shippingIt:'Inclusa',shippingEn:'Included'},
 '1':{it:'Proamina® — Busta richiudibile 200 g',en:'Proamina® — 200 g resealable pouch',price:20,shippingIt:'Esclusa',shippingEn:'Excluded'},
 '2':{it:'Proamina® — Confezione 100 bustine da 5 g',en:'Proamina® — Box of 100 sachets of 5 g',price:35,shippingIt:'Da confermare',shippingEn:'To be confirmed'}
};
var storageKey='proamina-preorder-v3';
var cart={};
try{var saved=JSON.parse(localStorage.getItem(storageKey)||'{}');Object.keys(products).forEach(function(id){var q=Number(saved[id]);if(Number.isInteger(q)&&q>0&&q<=99)cart[id]=q;});}catch(e){}
var $=function(id){return document.getElementById(id)};
var drawer=$('cartDrawer'),overlay=$('cartOverlay'),lastFocus=null,notifyTimer=null;
function euro(v){return '€'+v.toFixed(2).replace('.00','')}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch(e){}}
function count(){return Object.keys(cart).reduce(function(sum,id){return sum+cart[id]},0)}
function showToast(msg){var el=$('notify');el.textContent=msg;el.classList.add('show');clearTimeout(notifyTimer);notifyTimer=setTimeout(function(){el.classList.remove('show')},1900)}
function btn(text,cls,handler,aria){var b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;if(aria)b.setAttribute('aria-label',aria);b.addEventListener('click',handler);return b}
var checkout = window.proaminaPouchCheckout;
var pouchId = '1';
var it = lang === 'it';
if (checkout) {
  products[pouchId].price = checkout.unitPrice;
  words.emptyHint = it ? 'Scegli un formato per aggiungerlo al carrello.' : 'Choose a pack to add it to your cart.';
  words.estimatedTotal = it ? 'Subtotale preordine' : 'Preorder subtotal';
  words.explain = it
    ? 'Invia l’email per preordinare il barattolo o le bustine. Ti confermeremo disponibilità e totale prima del bonifico.'
    : 'Send the email to preorder the jar or sachets. We’ll confirm availability and the total before you pay by bank transfer.';
  document.querySelectorAll('[data-online-copy]').forEach(function (el) {
    el.textContent = el.dataset.onlineCopy;
  });
  document.querySelectorAll('[data-add="1"]').forEach(function (el) {
    if (el.classList.contains('round-buy')) {
      el.setAttribute('aria-label', it ? 'Aggiungi al carrello · Busta 200 g, €20' : 'Add to cart · 200 g pouch, €20');
    } else {
      el.firstChild.nodeValue = it ? 'Aggiungi al carrello' : 'Add to cart';
    }
  });
}
// Explicit four-pouch shortcut. Preserve preorders and never multiply a saved basket.
var fourPouches = $('fourPouches');
if (checkout && fourPouches) {
  fourPouches.hidden = false;
  fourPouches.addEventListener('click', function () {
    var missing = checkout.firstFreeQty - (cart[pouchId] || 0);
    if (missing > 0) change(pouchId, missing);
    openCart();
  });
}
function isPouch(id) { return !!checkout && id === pouchId; }
function preorderIds() {
  return Object.keys(cart).filter(function (id) { return cart[id] > 0 && !isPouch(id); });
}
function preorderTotal() {
  return preorderIds().reduce(function (sum, id) { return sum + cart[id] * products[id].price; }, 0);
}
function row(parent, label, value, css) {
  var line = document.createElement('div');
  line.className = css;
  var key = document.createElement('strong');
  var amount = document.createElement('span');
  key.textContent = label;
  amount.textContent = value;
  line.append(key, amount);
  parent.append(line);
}
function note(parent, text) {
  var p = document.createElement('p');
  p.className = 'cart-shipping-note';
  p.textContent = text;
  parent.append(p);
}
function heading(parent, text) {
  var h = document.createElement('h3');
  h.textContent = text;
  parent.append(h);
}
function renderLine(parent, id, order) {
  var product = products[id];
  var quantity = order ? order.quantity : cart[id];
  var item = document.createElement('div');
  item.className = 'cart-line';
  var info = document.createElement('div');
  var title = document.createElement('strong');
  title.textContent = product[lang];
  var meta = document.createElement('small');
  meta.textContent = order
    ? euro(product.price) + (it ? ' a busta' : ' per pouch')
    : words.priceNote + ': ' + euro(product.price) + ', ' + words.shipping + ': ' + (it ? product.shippingIt : product.shippingEn);
  var qty = document.createElement('div');
  qty.className = 'qty-row';
  var minus = btn('−', '', function () { change(id, -1); }, it ? 'Riduci quantità' : 'Decrease quantity');
  var plus = btn('+', '', function () { change(id, 1); }, it ? 'Aumenta quantità' : 'Increase quantity');
  plus.disabled = order ? order.adjustable : quantity >= 99;
  var q = document.createElement('span');
  q.textContent = String(quantity) + (order && order.adjustable ? '+' : '');
  qty.append(minus, q, plus);
  info.append(title, meta, qty);
  var sub = document.createElement('div');
  sub.className = 'line-total';
  sub.textContent = words.subtotal + ': ' + euro(quantity * product.price);
  if (!order) info.append(sub);
  var del = btn(words.remove, 'delete-line', function () { delete cart[id]; persist(); render(); });
  var thumb = document.createElement('img');
  thumb.className = 'line-photo';
  thumb.alt = '';
  thumb.src = 'assets/img/' + ['barattolo-limone', 'busta-mirtilli', 'bustine-moka'][id] + '.webp';
  item.append(thumb, info, del);
  parent.append(item);
}
function renderPurchase(items, mixed) {
  var order = checkout.quote(cart[pouchId]);
  if (!order) return;
  var section = document.createElement('section');
  section.className = 'pouch-checkout';
  heading(section, it ? 'Acquisto online' : 'Online purchase');
  renderLine(section, pouchId, order);
  var from = order.adjustable ? (it ? 'Da ' : 'From ') : '';
  row(section, it ? 'Buste da 200 g' : '200 g pouches', from + euro(order.subtotal), 'pouch-amount');
  row(section, words.shipping, order.shipping ? euro(order.shipping) : (it ? 'Gratuita' : 'Free'), 'pouch-amount');
  row(section, it ? 'Totale da pagare' : 'Payable now', from + euro(order.total), 'cart-total');
  if (order.adjustable) {
    var saved = cart[pouchId] > order.quantity ? (it ? 'Avevi selezionato ' + cart[pouchId] + ' buste. ' : 'You selected ' + cart[pouchId] + ' pouches. ') : '';
    note(section, saved + (it
      ? 'Su Stripe scegli la quantità finale, da 4 a 99 buste. Il totale parte da 80 € per 4 buste e aumenta di 20 € per ogni busta in più.'
      : 'Choose your final quantity on Stripe, from 4 to 99 pouches. The total starts at €80 for 4, plus €20 per extra pouch.'));
  } else if (order.quantity === 3) {
    note(section, it ? 'Aggiungi la quarta busta. La spedizione diventa gratuita e il totale resta 80 €.' : 'Add a fourth pouch for free shipping. Your total stays at €80.');
  } else {
    note(section, it ? 'Spedizione gratuita da 80 € di buste da 200 g.' : 'Free shipping on €80 or more of 200 g pouches.');
  }
  if (mixed) note(section, it ? 'Il preordine qui sotto è separato e non viene addebitato.' : 'The preorder below is separate and won’t be charged.');
  var pay = document.createElement('a');
  pay.className = 'stripe-pay';
  pay.href = order.url;
  pay.rel = 'noreferrer';
  pay.textContent = order.adjustable
    ? (it ? 'Scegli la quantità su Stripe ↗' : 'Choose quantity on Stripe ↗')
    : (it ? 'Paga ' + euro(order.total) + ' con Stripe ↗' : 'Pay ' + euro(order.total) + ' with Stripe ↗');
  section.append(pay);
  items.append(section);
}
function render() {
  var n = count();
  $('cartCount').textContent = n;
  $('drawerCount').textContent = n;
  var items = $('cartItems');
  items.replaceChildren();
  var ids = preorderIds();
  $('cartFoot').hidden = !ids.length;
  if (!n) {
    var empty = document.createElement('div');
    empty.className = 'empty-cart';
    var h = document.createElement('strong');
    h.textContent = words.empty;
    var p = document.createElement('p');
    p.textContent = words.emptyHint;
    empty.append(h, p);
    items.append(empty);
    return;
  }
  if (checkout && cart[pouchId]) renderPurchase(items, ids.length > 0);
  if (!ids.length) return;
  if (checkout) heading(items, it ? 'Preordine via email' : 'Preorder by email');
  ids.forEach(function (id) { renderLine(items, id, null); });
  row(items, words.estimatedTotal, euro(preorderTotal()), 'cart-total');
  note(items, words.shippingFootnote);
}
function change(id, delta) {
  var cap = isPouch(id) ? checkout.firstFreeQty : 99;
  var next = Math.max(0, Math.min(cap, Math.min(cart[id] || 0, cap) + delta));
  if (next) cart[id] = next;
  else delete cart[id];
  persist();
  render();
  var counter = $('cartCount');
  if (counter) { counter.classList.remove('bump'); void counter.offsetWidth; counter.classList.add('bump'); }
}
function openCart(){lastFocus=document.activeElement;overlay.classList.add('open');drawer.classList.add('open');drawer.scrollTop=0;drawer.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('closeCart').focus();render()}
function closeCart(){overlay.classList.remove('open');drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.style.overflow='';if(lastFocus&&lastFocus.focus)lastFocus.focus()}
$('cartTrigger').addEventListener('click',openCart);$('closeCart').addEventListener('click',closeCart);overlay.addEventListener('click',closeCart);
document.addEventListener('keydown',function(e){if(!drawer.classList.contains('open'))return;if(e.key==='Escape'){closeCart();return;}if(e.key==='Tab'){var focusable=Array.prototype.slice.call(drawer.querySelectorAll('summary,a[href],button:not([disabled]):not([hidden]),input:not([disabled]),textarea:not([disabled])')).filter(function(el){return el.getClientRects().length});if(!focusable.length)return;var first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
document.querySelectorAll('[data-add]').forEach(function(el){el.addEventListener('click',function(){var id=el.getAttribute('data-add');if (!Object.hasOwn(products, id)) return;
 var atLimit = isPouch(id) && cart[id] >= checkout.firstFreeQty;
 if (!atLimit) change(id, 1);
 var added = isPouch(id) ? (it ? 'Aggiunta al carrello' : 'Added to cart') : words.added;
 showToast(atLimit ? (it ? 'Scegli la quantità finale su Stripe' : 'Choose the final quantity on Stripe') : products[id][lang] + ', ' + added);
 openCart()})});
var menu=$('menuToggle'),nav=$('navList');if(menu&&nav){menu.addEventListener('click',function(){var open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});nav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');})});}
$('nameLabel').textContent=words.name;$('emailLabel').textContent=words.email;$('noteLabel').textContent=words.note;$('requestButton').textContent=words.send;$('requestNote').textContent=words.explain;
$('requestForm').addEventListener('submit',function(e){
 e.preventDefault();
 if (!preorderIds().length) return;
 var name = $('buyerName').value.trim(), email = $('buyerEmail').value.trim();
 if (!name || !$('buyerEmail').checkValidity() || !email) { $('formError').textContent = words.required; return; }
 $('formError').textContent = '';
 window.location.href = 'mailto:ad@italprotein.com?subject=' + encodeURIComponent(words.subject) + '&body=' + encodeURIComponent(buildSummary());
 showToast(words.fallback);
});
// Shared preorder summary for email and copy-to-clipboard fallback.
function buildSummary(){
 var name=$('buyerName').value.trim(),email=$('buyerEmail').value.trim(),note=$('buyerNote').value.trim();
 var lines=[words.intro,''];
 preorderIds().forEach(function(id){
  var p=products[id];lines.push('- '+p[lang]+' × '+cart[id]+' | '+euro(p.price)+(it?' cad. | ':' each | ')+words.subtotal+': '+euro(cart[id]*p.price)+' | '+words.shipping+': '+(lang==='it'?p.shippingIt:p.shippingEn));
 });
 lines.push('',words.estimatedTotal+': '+euro(preorderTotal()),words.shippingFootnote);
 if(name)lines.push('',words.fieldName+': '+name);
 if(email)lines.push(words.fieldEmail+': '+email);
 if(note)lines.push(words.fieldNotes+': '+note);
 lines.push('',words.closing);
 return lines.join('\n');
}
var copyPreorderBtn=$('copyPreorderBtn');
if(copyPreorderBtn){copyPreorderBtn.addEventListener('click',function(){
 if(!preorderIds().length){showToast(words.emptyHint);return;}
 var value=buildSummary();var fallback=function(){
  var textarea=document.createElement('textarea');textarea.value=value;textarea.style.position='fixed';textarea.style.opacity='0';
  document.body.appendChild(textarea);textarea.select();try{document.execCommand('copy');showToast(lang==='it'?'Riepilogo copiato':'Summary copied')}catch(e){showToast(words.fallback)}textarea.remove();
 };
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(value).then(function(){showToast(lang==='it'?'Riepilogo copiato':'Summary copied')},fallback)}else fallback();
});}
render();
// Native scrolling. Lightweight image motion is provided by CSS.
(function(){
 var header=document.querySelector('.site-header');
 if(header){
  var bar=document.createElement('div');bar.className='reading-progress';bar.setAttribute('aria-hidden','true');header.appendChild(bar);
  var ticking=false;function updateProgress(){
   var height=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);bar.style.width=Math.min(100,Math.max(0,window.scrollY/height*100))+'%';
   header.classList.toggle('is-scrolled',window.scrollY>16);ticking=false;
  }
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(updateProgress)}},{passive:true});
  updateProgress();
 }
 var resetCopy;
 document.querySelectorAll('.account [data-copy]').forEach(function(button){
  var label=button.textContent, resetTimer;
  var code=button.previousElementSibling;
  button.hidden=false;
  button.addEventListener('click',async function(){
   var copied=false;
   try {
    await navigator.clipboard.writeText(button.dataset.copy);
    copied=true;
   } catch (error) {
    // Keep the visible number selected for manual copy if access is blocked.
    var selection=window.getSelection();
    selection.selectAllChildren(code);
    try { copied=document.execCommand('copy'); } catch (ignored) {}
    if(copied)selection.removeAllRanges();
   }
   if(resetCopy)resetCopy();
   if(copied){
    button.textContent=lang==='it'?'Copiato':'Copied';
    $('notify').textContent=code.parentNode.previousElementSibling.textContent+' '+button.textContent.toLowerCase();
    resetCopy=function(){
     clearTimeout(resetTimer);
     button.textContent=label;
     resetCopy=null;
    };
    resetTimer=setTimeout(resetCopy,1800);
   }else{
    showToast(lang==='it'?'Copia il codice selezionato.':'Copy the selected code.');
   }
  });
 });
})();
})();

// Focused product selection, mobile dock and progressive disclosure.
(function(){
 'use strict';
 var lang=document.body.dataset.lang==='en'?'en':'it';
 var labels=lang==='it'?[['Barattolo 1 kg','€55','Spedizione inclusa'],['Busta 200 g','€20','Spedizione esclusa'],['100 bustine da 5 g','€35','Spedizione da confermare']]:[['1 kg jar','€55','Shipping included'],['200 g pouch','€20','Shipping excluded'],['100 × 5 g sachets','€35','Shipping to be confirmed']];
 var cards=Array.prototype.slice.call(document.querySelectorAll('[data-select-product]'));
 var action=document.getElementById('quickAddButton');
 var dock=document.getElementById('mobilePreorderDock');
 var dockAction=document.getElementById('dockAction');
 var activeId=0;
 var dockCaption = dock && dock.querySelector('small');
 var defaultCaption = dockCaption && dockCaption.textContent;
 var defaultAction = action && action.firstChild.nodeValue;
 var defaultDock = dockAction && dockAction.textContent;
 if (window.proaminaPouchCheckout) {
   labels[1][2] = lang === 'it' ? 'Spedizione €20, gratuita da €80' : '€20 shipping, free from €80';
 }
 var fixedId=dock&&dock.hasAttribute('data-dock-product')?Number(dock.getAttribute('data-dock-product')):null;
 var detailPage=Number.isInteger(fixedId)&&fixedId>=0&&fixedId<=2;
 function setSelection(id){
  if(!Number.isInteger(id)||id<0||id>2)return;
  activeId=id;
  var online = window.proaminaPouchCheckout && id === 1;
  if (action) action.firstChild.nodeValue = online ? (lang === 'it' ? 'Aggiungi al carrello' : 'Add to cart') : defaultAction;
  if (dockCaption) dockCaption.textContent = online ? (lang === 'it' ? 'Pagamento con Stripe' : 'Pay with Stripe') : defaultCaption;
  if (dockAction) dockAction.textContent = online ? (lang === 'it' ? 'Aggiungi' : 'Add to cart') : defaultDock;
  cards.forEach(function(c){var selected=Number(c.getAttribute('data-select-product'))===id;c.setAttribute('aria-pressed',String(selected));c.classList.toggle('is-selected',selected)});
  var text=document.getElementById('selectedFormatLabel');if(text)text.textContent=labels[id][0]+', '+labels[id][1];
  var ship=document.getElementById('selectedFormatShipping');if(ship)ship.textContent=labels[id][2];
  var visual=document.querySelector('.hero-bundle');if(visual)visual.setAttribute('data-selected-format',String(id));
  var dockLabel=document.getElementById('dockProductLabel');if(dockLabel&&!detailPage)dockLabel.textContent=labels[id][0]+', '+labels[id][1];
 }
 function addItem(id){var existing=document.querySelector('[data-add="'+id+'"]');if(existing)existing.click();}
 cards.forEach(function(c){c.addEventListener('click',function(){setSelection(Number(c.getAttribute('data-select-product')))});});
 if(action)action.addEventListener('click',function(){addItem(activeId)});
 if(dockAction)dockAction.addEventListener('click',function(){addItem(detailPage?fixedId:activeId)});
 setSelection(detailPage?fixedId:0);
 // The dock stays away from the top hero so it does not block initial viewing.
 if(dock){
  dock.inert=true;
  var threshold=document.getElementById('formati')||document.getElementById('ordine');
  var io=null;
  if(threshold&&'IntersectionObserver' in window){
   io=new IntersectionObserver(function(entries){
    var show=!entries[0].isIntersecting && entries[0].boundingClientRect.bottom <= 40;
    dock.classList.toggle('is-active',show);dock.inert=!show;
   },{rootMargin:'-40px 0px 0px 0px',threshold:0});io.observe(threshold);
  }else{dock.classList.add('is-active');dock.inert=false;}
  var overlay=document.getElementById('cartOverlay');
  if(overlay){
    var observer=new MutationObserver(function(){dock.classList.toggle('is-cart-open',overlay.classList.contains('open'))});
    observer.observe(overlay,{attributes:true,attributeFilter:['class']});
  }
 }
 // Navigation labels reflect the current section and make long pages easier to explore.
 var navLinks=Array.prototype.slice.call(document.querySelectorAll('.nav-list a[href^="#"]'));
 if('IntersectionObserver' in window&&navLinks.length){
   var ids=navLinks.map(function(a){return a.getAttribute('href').slice(1)});
   var sections=ids.map(function(id){return document.getElementById(id)}).filter(Boolean);
   if(sections.length){var navObs=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(!e.isIntersecting)return;navLinks.forEach(function(a){a.classList.toggle('is-active',a.getAttribute('href')==='#'+e.target.id)})});
    },{rootMargin:'-100px 0px -70% 0px',threshold:0});sections.forEach(function(el){navObs.observe(el)});}
 }
})();
