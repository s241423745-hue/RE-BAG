/* REBAG motion layer: GSAP + ScrollTrigger. Progressive enhancement: the site still works without it. */
(function(){
  if(!window.gsap||!window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  var mm=gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)',function(){
    // 1. Headline reveal: each line slides up from a mask
    gsap.utils.toArray('h2').forEach(function(h){
      gsap.from(h,{yPercent:40,opacity:0,duration:1,ease:'power4.out',
        scrollTrigger:{trigger:h,start:'top 85%',toggleActions:'play none none reverse'}});
    });

    // 2. Hero parallax: bag floats up slower than the page, text drifts faster
    gsap.to('.hero-bag img',{yPercent:-12,ease:'none',
      scrollTrigger:{trigger:'#heroSection',start:'top top',end:'bottom top',scrub:true}});
    gsap.to('.hero-text',{yPercent:-18,opacity:.2,ease:'none',
      scrollTrigger:{trigger:'#heroSection',start:'top top',end:'bottom top',scrub:true}});

    // 3. "How it works": steps stagger in, dashed line draws
    gsap.from('.steps li',{y:60,opacity:0,stagger:.18,duration:.9,ease:'power3.out',
      scrollTrigger:{trigger:'.steps',start:'top 80%'}});

    // 4. Collection panels rise one after another
    gsap.from('.panel',{y:80,opacity:0,stagger:.15,duration:1,ease:'power3.out',
      scrollTrigger:{trigger:'.panels',start:'top 85%'}});

    // 5. Video player scales in as it enters view
    gsap.from('.player',{scale:.92,opacity:0,duration:1,ease:'power3.out',
      scrollTrigger:{trigger:'.watch-grid',start:'top 85%'}});
    gsap.from('.vid',{x:40,opacity:0,stagger:.08,duration:.6,ease:'power2.out',
      scrollTrigger:{trigger:'.playlist',start:'top 85%'}});

    // 6. Magnetic buttons: pull toward the cursor, spring back
    document.querySelectorAll('.btn,.sw').forEach(function(el){
      var x=gsap.quickTo(el,'x',{duration:.4,ease:'power3'}), y=gsap.quickTo(el,'y',{duration:.4,ease:'power3'});
      el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();
        x((e.clientX-r.left-r.width/2)*.25); y((e.clientY-r.top-r.height/2)*.25);});
      el.addEventListener('pointerleave',function(){x(0);y(0);});
    });

    // 7. 3D tilt on the pledge card
    var card=document.getElementById('card');
    if(card){
      gsap.set(card,{transformPerspective:900});
      var rx=gsap.quickTo(card,'rotationX',{duration:.5}), ry=gsap.quickTo(card,'rotationY',{duration:.5});
      card.addEventListener('pointermove',function(e){var r=card.getBoundingClientRect();
        ry(((e.clientX-r.left)/r.width-.5)*14); rx(-((e.clientY-r.top)/r.height-.5)*14);});
      card.addEventListener('pointerleave',function(){rx(0);ry(0);});
    }
  });
  window.addEventListener('load',function(){ScrollTrigger.refresh();});
})();
