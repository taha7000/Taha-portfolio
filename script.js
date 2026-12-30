/* Taha Haddad — portfolio interactions, no external JavaScript dependencies */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.documentElement;
  const theme = $('#themeToggle');
  function applyTheme(value) {
    root.dataset.theme = value;
    $('#themeIcon').textContent = value === 'dark' ? '☀' : '☾';
    const label = value === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    theme.setAttribute('aria-label', label);
    theme.title = label;
    try { localStorage.setItem('taha-portfolio-theme', value); } catch (_) {}
  }
  applyTheme(root.dataset.theme === 'light' ? 'light' : 'dark');
  theme.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

  const nav = $('#navbar'), navToggle = $('#navToggle'), navList = $('#navLinks');
  const links = $$('.nav-link'), sections = links.map(a => document.getElementById(a.dataset.section)).filter(Boolean);
  const back = $('#backToTop');
  function mobileMenu(open) {
    navToggle.classList.toggle('active',open);
    navList.classList.toggle('active',open);
    navToggle.setAttribute('aria-expanded',String(open));
  }
  navToggle.addEventListener('click', () => mobileMenu(!navList.classList.contains('active')));
  links.forEach(link => link.addEventListener('click', () => mobileMenu(false)));
  document.addEventListener('keydown', event => { if(event.key === 'Escape') mobileMenu(false); });
  if (back) back.addEventListener('click', () => window.scrollTo({top:0,behavior:reduce?'instant':'smooth'}));
  let pending = false;
  function updateScroll() {
    pending=false;
    const y=window.scrollY;
    nav.classList.toggle('scrolled',y>50);
    if(back) back.classList.toggle('visible',y>500);
    const total = root.scrollHeight-window.innerHeight;
    $('#scrollProgress').style.transform = 'scaleX('+(total>0?Math.min(1,Math.max(0,y/total)):0)+')';
    let current=sections[0]?.id;
    for(const section of sections) if(section.getBoundingClientRect().top <= 150) current=section.id;
    if(total>0 && y>=total-5) current=sections[sections.length-1]?.id;
    for(const link of links) {
      const active=link.dataset.section===current;
      link.classList.toggle('active',active);
      if(active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(updateScroll);}},{passive:true});
  window.addEventListener('resize',updateScroll);
  updateScroll();

  if (!reduce && 'IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('visible'); reveal.unobserve(entry.target);
      }
    },{threshold:0.06});
    root.classList.add('js-reveal');
    $$('.animate-on-scroll').forEach(el=>reveal.observe(el));
    // Focus must always make interactive elements visible.
    document.addEventListener('focusin', e=>e.target.closest('.animate-on-scroll')?.classList.add('visible'));
  }

  // Short focus transition, stops when the tab is hidden or reduced motion is requested.
  const typed=$('#typedText');
  const words=['Production Engineering','Process FMEA','Industrial Systems','Automotive Manufacturing','Continuous Improvement','Industrial Digitalization'];
  let word=0;
  if(typed && !reduce) {
    typed.setAttribute('aria-hidden','true');
    typed.parentElement.setAttribute('aria-label','Focus: Production Engineering, Process FMEA, Industrial Systems, Automotive Manufacturing, Continuous Improvement and Industrial Digitalization');
    setInterval(()=>{
      if(document.hidden || window.scrollY>window.innerHeight) return;
      word=(word+1)%words.length;
      typed.textContent=words[word];
    },3200);
  }

  // Search and filter together; results remain accessible and are announced.
  const filters=$$('.filter-btn'), cards=$$('.project-card'), search=$('#projectSearch'), count=$('#projectCount');
  let category='all';
  function normalize(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
  function filterProjects() {
    const query=normalize(search.value.trim());
    let shown=0;
    for(const card of cards) {
      const match=(category==='all'||card.dataset.category.split(/\s+/).includes(category)) && normalize(card.textContent).includes(query);
      card.classList.toggle('hidden',!match);
      if(match){shown++; card.classList.add('visible');}
    }
    for(const b of filters) {
      const active=b.dataset.filter===category;
      b.classList.toggle('active',active);
      b.setAttribute('aria-pressed',String(active));
    }
    count.textContent=shown===0?'No matching projects. Try another search or filter.':shown+' of '+cards.length+' projects';
    updateScroll();
  }
  filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;filterProjects();}));
  search.addEventListener('input',filterProjects);
  filterProjects();

  // Native dialog lightbox with keyboard navigation, focus restoration and link fallback.
  const dialog=$('#imageDialog');
  const gallery=$$('.experience-visual a, .project-media a, .leo-gallery a');
  let currentGallery=[], imageIndex=0, origin=null;
  function displayImage() {
    const link=currentGallery[imageIndex], img=$('img',link);
    $('#viewerImage').src=link.getAttribute('href');
    $('#viewerImage').alt=img.alt;
    $('#viewerCaption').textContent=link.closest('figure')?.querySelector('figcaption')?.textContent.trim() || img.alt;
    $('#viewerCount').textContent=(imageIndex+1)+' / '+currentGallery.length;
    $('#viewerPrev').disabled=imageIndex===0;
    $('#viewerNext').disabled=imageIndex===currentGallery.length-1;
  }
  function step(direction) {
    const next=imageIndex+direction;
    if(next>=0 && next<currentGallery.length){imageIndex=next;displayImage();}
  }
  gallery.forEach(link=>{
    const img=$('img',link);
    link.setAttribute('aria-label','View larger image: '+img.alt);
    link.addEventListener('click', e=>{
      if(typeof dialog.showModal!=='function'||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      origin=link;
      currentGallery=gallery.filter(a=>!a.closest('.project-card.hidden'));
      imageIndex=currentGallery.indexOf(link);
      displayImage();dialog.showModal();$('#viewerClose').focus();
      document.body.style.overflow='hidden';
    });
  });
  $('#viewerClose').addEventListener('click',()=>dialog.close());
  $('#viewerPrev').addEventListener('click',()=>step(-1));
  $('#viewerNext').addEventListener('click',()=>step(1));
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1);}if(e.key==='ArrowRight'){e.preventDefault();step(1);}});
  dialog.addEventListener('close',()=>{document.body.style.overflow='';origin?.focus();});

  // Static contact form: creates an email draft, never sends it automatically.
  const form=$('#contactForm');
  if(form) form.addEventListener('submit',e=>{
    e.preventDefault();
    const data=new FormData(form);
    const subject=encodeURIComponent(String(data.get('subject')));
    const body=encodeURIComponent('Name: '+data.get('name')+'\nEmail: '+data.get('email')+'\n\n'+data.get('message'));
    $('#formStatus').textContent='Your email application should open. Review the draft and send it manually.';
    window.location.href='mailto:haddad.taha@esprit.tn?subject='+subject+'&body='+body;
  });
});
