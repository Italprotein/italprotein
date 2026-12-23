/* Newsletter consent and discounted order requests. No personal data in site URLs,
   analytics or browser storage. Italprotein checks eligibility before invoicing. */
(function () {
  'use strict';
  const byId = id => document.getElementById(id);
  const section = byId('newsletter');
  if (!section) return;
  const en = document.documentElement.lang === 'en';
  const t = (it, english) => en ? english : it;
  const to = 'ad@italprotein.com';
  const list = byId('ip15-join'), addr = byId('ip15-email'), check = byId('ip15-ok');
  const use = byId('ip15-use'), order = byId('ip15-order'), code = byId('ip15-code');
  const data = [0,1,2].map(n => byId('ip15-q'+n));
  const names = [t('Barattolo 1 kg','1 kg jar'), t('Busta 200 g','200 g pouch'),t('100 bustine da 5 g','100 × 5 g sachets')];
  const prices = [5500,2000,3500];
  const eur = cents => (cents/100).toLocaleString(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'});
  const fmt = 'IP15-';
  function openMail(area, subject, body) {
    const box = byId('ip15-'+area+'-mail');
    const text = box.querySelector('textarea');
    text.value = t('A','To')+': '+to+'\n'+t('Oggetto','Subject')+': '+subject+'\n\n'+body;
    const url = 'mailto:'+to+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body.replace(/\n/g,'\r\n'));
    box.hidden = false;
    box.querySelector('a').href = url;
    box.querySelector('p').focus({preventScroll:true});
    box.scrollIntoView({block:'nearest'});
    window.location.href = url;
  }
  ['join','order'].forEach(area => {
    const form = byId('ip15-'+area);
    form.addEventListener('input', () => { byId('ip15-'+area+'-mail').hidden = true; });
    const panel = byId('ip15-'+area+'-mail');
    const copy = panel.querySelector('button');
    copy.addEventListener('click', async () => {
      const field = panel.querySelector('textarea');
      field.select();
      try {
        await navigator.clipboard.writeText(field.value);
        copy.textContent = t('Testo copiato','Copied');
        setTimeout(() => {copy.textContent = t('Copia email','Copy email');},2400);
      } catch (_) { field.focus(); field.select(); copy.textContent = t('Copia il testo selezionato','Copy the selected text'); }
    });
  });
  list.addEventListener('submit', event => {
    event.preventDefault();
    if (!list.reportValidity() || !check.checked) return;
    const subject = 'Italprotein newsletter - '+(en?'EN':'IT');
    const message = 'Email: '+addr.value.trim()+'\n'+byId('ip15-consent').textContent.trim()+'\nITP-NL-1';
    openMail('join',subject,message);
  });
  function quote() {
    const quantities = data.map(input => Number(input.value));
    const valid = quantities.every(q => Number.isInteger(q) && q>=0 && q<=99) && quantities.some(q=>q>0);
    data[0].setCustomValidity(valid?'':t('Scegli almeno un prodotto.','Choose at least one product.'));
    const total = byId('ip15-total');
    if (!valid) {total.textContent=t('Scegli almeno un prodotto.','Choose at least one product.');return null;}
    const amount = quantities.reduce((s,n,i)=>s+n*prices[i],0);
    const saving = Math.round(amount*15/100);
    const delivery = quantities[2] ? null : (quantities[1]>0 && quantities[1]<4 ? 2000 : 0);
    const subtotal = amount-saving;
    const line = t('Prodotti ','Products ')+eur(amount)+' − '+eur(saving)+' = '+eur(subtotal)+'. ';
    const note = delivery === null ? t('Spedizione da confermare.','Shipping to be confirmed.')
       : delivery === 0 ? t('Spedizione inclusa.','Shipping included.')
       : t('Spedizione ','Shipping ')+eur(delivery)+t('. Totale stimato ','. Estimated total ')+eur(subtotal+delivery)+'.';
    total.textContent = line+note;
    return quantities;
  }
  function populate() {
    if (order.dataset.edited) return;
    let items = {};
    try {items=JSON.parse(localStorage.getItem('proamina-preorder-v3')||'{}')||{};} catch (_) {}
    const q=data.map((_,n) => Number.isInteger(items[n]) && items[n]>0 && items[n]<=99?items[n]:0);
    if (!q.some(Boolean)) q[Number(order.dataset.product)] = 1;
    data.forEach((input,n) => {input.value=String(q[n]);});
    quote();
  }
  use.addEventListener('toggle',()=>{if(use.open)populate();});
  order.addEventListener('input',()=>{order.dataset.edited='1';code.setCustomValidity('');quote();});
  order.addEventListener('submit',event=>{
    event.preventDefault();
    const id=code.value.trim().toUpperCase();
    const quantities=quote();
    const valid=id.startsWith(fmt) && /^IP15-[0-9A-F]{12}$/.test(id);
    code.setCustomValidity(valid?'':t('Controlla il codice ricevuto per email.','Check the code in your welcome email.'));
    if (!order.reportValidity() || !valid || !quantities) return;
    const lines=quantities.map((n,i)=>n?n+' × '+names[i]:'').filter(Boolean);
    const body=[t('Buongiorno, vorrei usare il buono sul mio primo ordine.','Hi, I would like to use my first-order voucher.'),id,'',...lines,'',t('Potete confermarmi il totale, la spedizione e i tempi prima del pagamento? Grazie.','Please confirm the total, shipping and delivery time before payment. Thank you.')].join('\n');
    openMail('order','Italprotein ordine 15 - '+id,body);
  });
  const drawer = byId('ip15-cart');
  if (drawer) drawer.addEventListener('click',()=>{byId('closeCart').click();});
  populate();
  byId('ip15-join-btn').disabled=false;
  byId('ip15-order-btn').disabled=false;
})();
