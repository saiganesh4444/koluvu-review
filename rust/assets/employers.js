// The compact employer form pre-fills the existing walkthrough form and preserves validation.
const hero = document.querySelector('.hire-hero');
if (hero) {
  const responsive = document.createElement('style');
  responsive.textContent = '.hire-hero .page-title,.hire-hero~.sec-stats-band .stats-row>*{min-width:0;overflow-wrap:anywhere} @media(max-width:540px){.hire-hero .page-title{font-size:clamp(30px,8.7vw,40px);transition:none}.hire-hero~.sec-stats-band .stats-row{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  document.head.appendChild(responsive);
  const base = new URL('../',import.meta.url);
  for(const child of hero.querySelectorAll('.hire-hero-grid > *')) {
    child.style.minWidth='0';
    child.style.maxWidth='100%';
  }
  const photo = hero.querySelector('.hire-art img');
  photo.src = new URL('campus/images/hero-studio.jpg',import.meta.url).href;
  photo.alt = 'A sunlit workspace for a hiring team';
  photo.style.cssText='object-fit:cover;aspect-ratio:16/11;display:block;width:100%;height:auto;border-radius:18px';
  hero.querySelector('h1').textContent='Tell Scout the role. Meet up to five candidates who fit.';
  hero.querySelector('.page-lede').textContent='Review project evidence, skills and experience. Candidates choose whether to accept an introduction.';
  const actions = hero.querySelector('.hero-cta');
  const roles=document.createElement('a');
  roles.className='text-link';
  roles.href=new URL('live',base).href;
  roles.textContent='Browse live roles instead →';
  roles.style.cssText='display:inline-block;margin-top:20px';
  actions.after(roles);
  const email = document.querySelector('#h-email');
  const role = document.querySelector('#h-role');
  if (email && role) {
    const box = document.createElement('section');
    box.className='wrap';
    box.id='early-access';
    box.style.cssText='padding-block:28px 40px';
    box.innerHTML='<form class="form-card" style="max-width:none;padding:clamp(16px,3vw,32px)"><h2 style="font-size:clamp(22px,3vw,32px);line-height:1.2;letter-spacing:-.035em;margin:0 0 8px">Request early employer access</h2>'+
      '<p style="margin:0 0 20px;font-size:14px">Start here, then add your company details and review your walkthrough request.</p>'+
      '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:end">'+
      '<div class="field" style="flex:1 1 240px;min-width:0;margin:0"><label for="hire-role">Role title</label><input id="hire-role" type="text" required maxlength="100" pattern=".*\\S.*" placeholder="Junior AI Automation Engineer"></div>'+
      '<div class="field" style="flex:1 1 240px;min-width:0;margin:0"><label for="hire-email">Work email</label><input id="hire-email" required type="email" maxlength="180" autocomplete="email" placeholder="hiring@company.in"></div>'+
      '<button class="btn btn-ink btn-lg" type="submit">Continue request →</button></div></form>';
    hero.after(box);
    const shortRole=box.querySelector('#hire-role');
    const shortEmail=box.querySelector('#hire-email');
    shortRole.value=role.value;
    shortEmail.value=email.value;
    role.addEventListener('input',()=>shortRole.value=role.value);
    email.addEventListener('input',()=>shortEmail.value=email.value);
    box.querySelector('form').addEventListener('submit',e=>{
      e.preventDefault();
      role.value=shortRole.value.trim();
      email.value=shortEmail.value.trim();
      location.hash='request';
      document.querySelector('#request').scrollIntoView({block:'start'});
      document.querySelector('#h-name').focus({preventScroll:true});
    });
  }
  if(document.querySelector('#request .form-success,#request [aria-invalid="true"]')) {
    document.querySelector('#request').scrollIntoView();
  }
}
