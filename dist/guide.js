// johny's commitment to designers. Every place that states it uses this wording.
const aiPromise='STAK will never use the work you upload to train AI, and will never sell or give it to anyone else for that purpose.'
const answerKeys=['what-is-stak','shopping','commissions','discovery','publish','images','socials','profile-access','delete-account','ai-training','protection','mockup-studio','ratings','saves','update-rating','business','briefs']
const questions=[
 ['Discovery','What is STAK?','STAK is a discovery platform for independent apparel designers. Browse streetwear collections, follow designers and find people who are available for work.','About STAK','/about'],
 ['Discovery','Can I buy clothing directly on STAK?','STAK does not process orders. Use Visit store on a design or profile when the designer provides a link. Check sizing, shipping and returns with the seller before buying.'],
 ['Discovery','How do I find a designer for a commission?','Open the designer directory and select Available Now. Filter by style, apparel, service or place, or search for a name. Quick view shows a designer’s work without leaving the list, and you can keep the ones you like in private shortlists. Request collaboration there, or on a design page, sends your project straight to the designer. You can also post a brief and let designers come to you. Profiles marked as sample designers are fictional and can’t be hired.','Browse designers','/designers'],
 ['Discovery','How do Trending and Underground Picks work?','Trending ranks work by design opens and saves over the last seven days. Underground Picks shows one design per creator, starting with pieces that have received fewer impressions.'],
 ['Designers','How do I publish my first design?','Open My Studio to create a designer profile, then choose Upload. Add a title, garment type and up to eight images. Use the design story to explain your artwork, fabric or print process. Published work is visible to other visitors.'],
 ['Designers','Which images can I upload?','Upload up to eight JPG, PNG or WebP images per design, each up to 8 MB and 40 megapixels and 30 MB in total. The first image is the cover, so show the complete garment there. Add close-ups, the back or on-body photos to fill the gallery on the design’s page.'],
 ['Designers','Where can I add my store and social links?','Go to My Studio and edit your profile. Add your store or portfolio and up to five social pages, by username or link. Their logos appear on your profile and design pages and open your page on that platform.'],
 ['Designers','Can I manage my profile on a different device?','Yes. Log in with the same email and password on your other device. Select Account at the top of the page to change your email, password or country. If you made a profile before you had an account, create one from My Studio in the browser that holds it.'],
 ['Designers','How do I delete my account?','Select Account at the top of the page, then Delete at the bottom, and confirm with your password. Your profile, designs, pictures, Design Studio projects, comments, briefs, applications and requests are deleted right away, and nobody can bring them back. Replies other people wrote stay, and so do messages you sent through the contact page. If you can’t log in, write to us there.'],
 ['Designers','Is my work used to train AI?',aiPromise+' This covers your pictures, files and descriptions. STAK can’t control what others do with pictures that are public on the web. A watermark keeps your name on them.'],
 ['Designers','How is my work protected?','Your work stays yours. Every design you upload shows your name and “All rights reserved”. You can also add a watermark that repeats your name across the pictures. Turn it on when you upload, or later on the design’s page. STAK keeps your original picture unchanged, so you can turn the watermark off again. If someone uploads your work as their own, use Report on that page.'],
 ['Designers','Can I make designs and mockups on STAK?','Yes, for free. In STAK Design Studio you draw, type and combine pictures on layers, and see the result on a 3D T-shirt or hoodie while you work. Choose the color, fabric, print effect and light, or see it on a streetwear model made with AI. Then save the pictures without a watermark or publish them to your portfolio. Your original files stay private.','Open Design Studio','/tools/design-studio'],
 ['Ratings','How do I rate a design?','Open the design page and select one to five stars. Your rating contributes to the public average. Creators cannot rate their own work.'],
 ['Ratings','Are saved designs public?','Only if you share them. Saved designs is always private, and a moodboard is private until you make it public. Anyone with the link can open a public board. Saved designers and shortlists are always private. What you save or follow without logging in stays in your browser, and moves to your account when you log in.'],
 ['Ratings','Can I update or remove a rating?','Use the same browser to choose a different star or select Remove rating. Changing your score replaces your previous rating.'],


 ['Business','How can my brand work with STAK?','Use the business inquiry form for commissions, editorial coverage, event invitations and sponsorships. Include your brand, proposed scope, timing and budget so the team can assess the opportunity.','Send a business inquiry','/contact'],
 ['Business','How do briefs work?','A brand describes its project in seven short steps, with a budget, deadlines and the creative direction. Designers with at least one design on STAK apply with a proposal, a price and up to six of their designs. No free samples or test work. Only the brand can read the applications, and My Applications shows designers where each one stands. STAK does not handle payments, so agree on the price and pay each other directly.','See open briefs','/briefs']
]
const info={
 faq:{title:'STAK FAQ | Uploads, commissions and ratings',heading:'Frequently asked questions',description:'Find answers about publishing apparel designs, commissioning streetwear designers, rating designs and partnering with STAK.'},
 about:{title:'About STAK | Independent apparel design',heading:'About STAK',description:'STAK helps independent apparel designers share their work and helps brands discover creative partners across streetwear, denim, headwear and accessories.'}
}
function guideHTML(key,preview=false){
 const href=path=>preview?'#'+pageKey(path):path
 if(key==='about')return `<section class="guide about"><small>Independent apparel design</small><h1>About STAK</h1>
 <p>${info.about.description}</p>
 <h2>Find the person behind the print</h2><p>Each design links back to a portfolio. Browse by garment, aesthetic or country, then look for designers who are available for work. Store links take you to the designer’s own site.</p>
 <a class="primary row" href="${href('/designers')}">Meet the designers</a>
 <h2>How discovery works</h2><p>Trending weighs saves more heavily than design opens over seven days. Underground Picks gives less-seen work a turn, with one result per designer. For you uses the pieces you save and the designers you follow.</p>
 <h2>Who creates the work?</h2><p>Designers supply their own images, stories and links. The fictional sample labels and AI-generated examples illustrate how a portfolio looks. The prototype starts with no activity and resets on refresh.</p>
 <h2>Our promise on AI</h2><p>${aiPromise}</p>
 <div class="row"><a href="${href('/faq')}">Read the FAQ</a><a href="${href('/contact')}">Business inquiries</a></div></section>`
 return `<section class="guide"><small>STAK / Help</small><h1>Frequently asked<br>questions</h1>
 <div class="guideLayout"><aside><label for="ask">Search the FAQ</label><input id="ask" type="search" placeholder="Try “commissions”" autocomplete="off">
 <p id="found" role="status"></p><a href="${href('/contact')}">Business inquiries</a></aside>
 <div>${[...new Set(questions.map(q=>q[0]))].map(group=>`<section class="questionGroup"><h2>${group}</h2>${questions.filter(q=>q[0]===group).map(([,q,a,label,path])=>`<details data-key="${answerKeys[questions.findIndex(item=>item[1]===q)]}"><summary>${q}</summary><p>${a}</p>${path?`<a href="${href(path)}">${label}</a>`:''}<a class="permalink" href="/faq?answer=${answerKeys[questions.findIndex(item=>item[1]===q)]}" aria-label="Link to ${q}">Link to answer</a></details>`).join('')}</section>`).join('')}</div></div></section>`
}
function showGuide(key){
 document.getElementById('heading').innerHTML=guideHTML(key,prototypeMode)
 if(key!=='faq')return
 const selected=new URLSearchParams(location.search).get('answer')
 for(const row of document.querySelectorAll('.questionGroup details')){
  if(prototypeMode)row.querySelector('.permalink').remove()
  if(row.dataset.key===selected){
   row.open=true
   requestAnimationFrame(()=>row.scrollIntoView({block:'center'}))
  }
 }
 document.getElementById('ask').oninput=e=>{
  const term=e.target.value.trim().toLowerCase()
  let n=0
  for(const group of document.querySelectorAll('.questionGroup')){
   for(const row of group.querySelectorAll('details')){
    row.hidden=!row.textContent.toLowerCase().includes(term)&&!group.querySelector('h2').textContent.toLowerCase().includes(term)
    if(!row.hidden)n++
   }
   group.hidden=!group.querySelector('details:not([hidden])')
  }
  document.getElementById('found').textContent=!term?'':n?n+' matching '+(n===1?'question':'questions'):'No matches. Try a shorter search.'
 }
}
function crumbsHTML(crumbs,escape){
 if(!crumbs?.length)return ''
 return '<nav class="crumbs" aria-label="Breadcrumb">'+crumbs.map(([name,path],i)=>i===crumbs.length-1?'<span aria-current="page">'+escape(name)+'</span>':'<a href="'+escape(path)+'">'+escape(name)+'</a>').join('')+'</nav>'
}
globalThis.guideData={aiPromise,answerKeys,questions,info,guideHTML,crumbsHTML}

