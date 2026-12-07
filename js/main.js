(function(){
  var NAMES={pink:'pink',cream:'cream',navy:'navy'};
  var body=document.body, heroBag=document.getElementById('heroBag');
  var picks=document.querySelectorAll('.sw'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var order=['pink','cream','navy'], timer=null, current='pink';

  function setBag(key){
    if(key===current) return; current=key; body.dataset.bag=key;
    picks.forEach(function(b){b.setAttribute('aria-pressed', String(b.dataset.pick===key));});
    heroBag.classList.add('swap');
    setTimeout(function(){
      heroBag.src='assets/'+key+'-bag.png'; heroBag.alt='The '+key+' REBAG tote bag';
      heroBag.onload=function(){heroBag.classList.remove('swap');};
      if(heroBag.complete) heroBag.classList.remove('swap');
    }, reduce?0:300);
  }
  picks.forEach(function(b){b.addEventListener('click',function(){stopAuto();setBag(b.dataset.pick);});});

  // like the film: pink -> cream -> navy on its own, until the visitor chooses
  function startAuto(){
    if(reduce) return; var i=0;
    timer=setInterval(function(){ i++; if(i>=order.length){stopAuto();return;} setBag(order[i]); }, 3200);
  }
  function stopAuto(){ if(timer){clearInterval(timer);timer=null;} }
  setTimeout(startAuto, 3200);

  // plastic bag calculator (simple arithmetic: bags per week x 52)
  var range=document.getElementById('perWeek'), out=document.getElementById('perWeekOut');
  var year=document.getElementById('yearCount'), ten=document.getElementById('tenCount');
  function calc(){
    var n=+range.value; out.textContent=n;
    year.textContent=(n*52).toLocaleString('en'); ten.textContent=(n*520).toLocaleString('en');
  }
  range.addEventListener('input',calc); calc();

  // collection: one panel open at a time
  var panels=document.querySelectorAll('.panel');
  panels.forEach(function(p){
    p.addEventListener('toggle',function(){
      if(p.open) panels.forEach(function(o){ if(o!==p) o.open=false; });
    });
  });

  // pledge card
  var form=document.getElementById('pledgeForm'), card=document.getElementById('card');
  var cardBag=document.getElementById('cardBag'), cardName=document.getElementById('cardName');
  var cardLine=document.getElementById('cardLine'), copyBtn=document.getElementById('copyBtn');
  var status=document.getElementById('status'), nameIn=document.getElementById('pname');

  function showCard(name,bag){
    card.dataset.bag=bag; cardBag.src='assets/'+bag+'-bag.png';
    cardName.textContent=name; cardLine.textContent='carries the change in '+NAMES[bag]+'.';
    copyBtn.hidden=false; copyBtn.dataset.text=name+' carries the change in '+NAMES[bag]+' with REBAG. Reuse Fabric. Redefine Fashion.';
  }
  form.querySelectorAll('input[name=bag]').forEach(function(r){
    r.addEventListener('change',function(){ card.dataset.bag=r.value; cardBag.src='assets/'+r.value+'-bag.png'; cardLine.textContent=(nameIn.value?'carries':'carries')+' the change in '+NAMES[r.value]+'.'; });
  });
  nameIn.addEventListener('input',function(){ cardName.textContent=nameIn.value.trim()||'Your name here'; });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=nameIn.value.trim(); if(!name){ status.textContent='Add your name to make the card.'; nameIn.focus(); return; }
    var bag=form.bag.value; showCard(name,bag); status.textContent='Your pledge card is ready. Copy it and share it.';
    try{ localStorage.setItem('rebag-pledge',JSON.stringify({name:name,bag:bag})); }catch(err){}
  });
  // draw the pledge card onto a canvas (4:5, 1080x1350) so it can be copied or saved as a picture
  var LOOK={pink:['#ee5a6f','#fff7ee'],cream:['#f3e6bd','#10131f'],navy:['#1d3a6b','#f3e6bd']};
  function loadImg(src){return new Promise(function(ok,no){var i=new Image();i.onload=function(){ok(i);};i.onerror=no;i.src=src;});}
  function cardBlob(){
    var bag=card.dataset.bag, c=LOOK[bag], W=1080, H=1350, cv=document.createElement('canvas'); cv.width=W; cv.height=H;
    var x=cv.getContext('2d'), name=cardName.textContent, line=cardLine.textContent, sans='"Poppins",system-ui,Arial,sans-serif', serif='"Fraunces",Georgia,serif';
    return Promise.all([loadImg('assets/'+bag+'-bag.png'), document.fonts?document.fonts.ready:0]).then(function(r){
      var img=r[0]; x.fillStyle=c[0]; x.beginPath(); x.roundRect?x.roundRect(0,0,W,H,54):x.rect(0,0,W,H); x.fill();
      var ih=H*.44, iw=img.width/img.height*ih; x.drawImage(img,(W-iw)/2,86,iw,ih);
      x.fillStyle=c[1]; x.textAlign='center'; x.textBaseline='alphabetic';
      var size=112; x.font='800 '+size+'px '+sans; while(x.measureText(name).width>W-170&&size>40){size-=4; x.font='800 '+size+'px '+sans;}
      x.fillText(name,W/2,H*.7); x.font='italic 600 60px '+serif; x.fillText(line,W/2,H*.7+90);
      x.globalAlpha=.8; x.font='400 34px '+sans; x.fillText('REBAG \u00b7 Reuse Fabric. Redefine Fashion.',W/2,H-86); x.globalAlpha=1;
      return new Promise(function(ok,no){cv.toBlob(function(bl){bl?ok(bl):no();},'image/png');});
    });
  }
  function saveCard(){ cardBlob().then(function(bl){var a=document.createElement('a'); a.href=URL.createObjectURL(bl); a.download='rebag-pledge-card.png'; a.click(); setTimeout(function(){URL.revokeObjectURL(a.href);},2000); status.textContent='Copying images is not supported here, so the card was saved as a picture instead.';}); }
  copyBtn.addEventListener('click',function(){
    if(navigator.clipboard&&window.ClipboardItem){
      navigator.clipboard.write([new ClipboardItem({'image/png':cardBlob()})]).then(function(){status.textContent='Card copied. Paste it into a chat, post or document.';},saveCard);
    } else saveCard();
  });
  try{ var s=JSON.parse(localStorage.getItem('rebag-pledge')||'null'); if(s&&s.name&&NAMES[s.bag]){ nameIn.value=s.name; form.bag.value=s.bag; showCard(s.name,s.bag); } }catch(err){}
})();


/* ---------- interactive background: threads of fabric that react to the pointer ---------- */
(function(){
  var hero=document.getElementById('heroSection'), cv=document.getElementById('bgCanvas');
  if(!hero||!cv) return; var ctx=cv.getContext('2d'), reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W=0,H=0,dpr=Math.min(window.devicePixelRatio||1,2),threads=[],ptr={x:-999,y:-999,on:false},col='255,247,238',frame=0,running=true;
  function size(){
    var r=hero.getBoundingClientRect(); W=r.width; H=r.height; cv.width=W*dpr; cv.height=H*dpr; ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.max(60,Math.min(220,Math.round(W*H/9000))); threads=[];
    for(var i=0;i<n;i++) threads.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*Math.PI*2,l:14+Math.random()*30,s:.15+Math.random()*.35,vx:0,vy:0,w:1.4+Math.random()*1.8});
  }
  function rgbOf(v){ v=v.trim(); if(v[0]==='#'){ if(v.length===4) v='#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3]; return parseInt(v.slice(1,3),16)+','+parseInt(v.slice(3,5),16)+','+parseInt(v.slice(5,7),16); } return '255,247,238'; }
  function draw(){
    if(!running) return; frame++; if(frame%20===1) col=rgbOf(getComputedStyle(document.body).getPropertyValue('--fg'));
    ctx.clearRect(0,0,W,H); ctx.lineCap='round';
    for(var i=0;i<threads.length;i++){
      var t=threads[i], dx=t.x-ptr.x, dy=t.y-ptr.y, d=Math.sqrt(dx*dx+dy*dy), push=0;
      if(ptr.on&&d<170){ push=(1-d/170); t.vx+=dx/(d||1)*push*1.4; t.vy+=dy/(d||1)*push*1.4; t.a+=push*.25; }
      t.vx*=.92; t.vy*=.92; t.a+=.004*(i%2?1:-1);
      t.x+=Math.cos(t.a)*t.s+t.vx; t.y+=Math.sin(t.a)*t.s+t.vy;
      if(t.x<-40)t.x=W+40; if(t.x>W+40)t.x=-40; if(t.y<-40)t.y=H+40; if(t.y>H+40)t.y=-40;
      ctx.strokeStyle='rgba('+col+','+(.22+push*.45)+')'; ctx.lineWidth=t.w+push*1.5;
      ctx.beginPath(); ctx.moveTo(t.x,t.y); ctx.lineTo(t.x+Math.cos(t.a)*t.l,t.y+Math.sin(t.a)*t.l); ctx.stroke();
    }
    if(!reduce) requestAnimationFrame(draw);
  }
  function move(e){ var r=hero.getBoundingClientRect(); ptr.x=e.clientX-r.left; ptr.y=e.clientY-r.top; ptr.on=true; }
  hero.addEventListener('pointermove',move); hero.addEventListener('pointerdown',function(e){
    move(e); threads.forEach(function(t){ var dx=t.x-ptr.x,dy=t.y-ptr.y,d=Math.sqrt(dx*dx+dy*dy)||1; if(d<320){ var f=(1-d/320)*14; t.vx+=dx/d*f; t.vy+=dy/d*f; } });
  });
  hero.addEventListener('pointerleave',function(){ptr.on=false;});
  new IntersectionObserver(function(en){ var v=en[0].isIntersecting; if(v&&!running){running=true;requestAnimationFrame(draw);} running=v; }).observe(hero);
  window.addEventListener('resize',size); size(); draw();
})();

/* ---------- video playlist ---------- */
(function(){
  var player=document.getElementById('player'); if(!player) return;
  var src=document.getElementById('playerSrc'), vt=document.getElementById('vTitle'), vn=document.getElementById('vNote');
  var items=[].slice.call(document.querySelectorAll('.vid')), idx=0;
  function load(i,autoplay){
    idx=i; var b=items[i]; items.forEach(function(x){x.removeAttribute('aria-current');}); b.setAttribute('aria-current','true');
    src.src=b.dataset.src; player.poster=b.dataset.poster; vt.textContent=b.dataset.title; vn.textContent=b.dataset.note; player.load();
    if(autoplay){ var p=player.play(); if(p&&p.catch) p.catch(function(){}); }
  }
  items.forEach(function(b,i){ b.addEventListener('click',function(){ load(i,true); }); });
  player.addEventListener('ended',function(){ if(idx<items.length-1) load(idx+1,true); });
})();
