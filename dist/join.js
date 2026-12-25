// The page that invites designers. The server renders the same HTML, so it works without JavaScript.
// Every line here must describe something STAK does today.
const joinInfo={
 title:'For designers | Free apparel design portfolio on STAK',heading:'For designers',
 description:'Show your apparel graphics on STAK. It is free, there is no commission, and clients contact you directly.'
}
const joinSlip=[
 ['Project','A title and the kind of work: a custom graphic, a license for an existing design, a collection and more.'],
 ['Description','The pieces they have in mind, quantities and references.'],
 ['Budget','In US dollars, if they have one.'],
 ['Deadline','If there is one.'],
 ['Contact email','Shown only to you, so you can write back.']
]
// A link is [text, path, key in the prototype].
const joinRows=[
 ['Your own portfolio page','Choose the cover, layout and colors. Link your shop and up to five social profiles.'],
 ['Room for every design','Up to eight images each, plus the story behind the artwork, fabric or print.'],
 ['Briefs from brands','Brands post paid projects with a budget and a deadline. You apply with designs you already have on STAK, and see where each application stands.',['See the briefs','/briefs']],
 ['A card in the designer directory','Choose your specialties, services and up to four designs. Brands search and filter by them.',['See the directory','/designers']],
 ['A turn for new names','Underground Picks shows one design per designer, starting with the least seen.'],
 ['Your work stays yours','Every design is labeled all rights reserved, you can add a watermark, and STAK never uses uploads to train AI.',['Read our AI promise','/faq?answer=ai-training','faq']],
 ['Design it and show it','Draw your graphic in the browser, put it on a 3D T-shirt or hoodie, or on a streetwear model, and save the pictures without a watermark.',['Open Design Studio','/tools/design-studio','mockup-studio']],
 ['A link worth sharing','Your page gets a short address with your name in it, and a ready-made picture for Instagram Stories.'],
 ['Numbers only you see','Profile visits, impressions, design opens, saves and store clicks. Your own visits don’t count.']
]
const joinSteps=[
 ['Create an account','An email and a password. That’s all.'],
 ['Upload a design','Add images, a title and your name. This makes your page. No photos yet? Make them in Design Studio.'],
 ['Set your availability','Available, limited or unavailable. Switch it in My Studio, so people looking to hire can filter for you.']
]
const joinAnswers=[
 ['What does it cost?','Nothing. There is no paid plan and no commission. STAK doesn’t handle payments, so you agree on the price with the client and they pay you directly.'],
 ['How do I hear about a request?','The bell at the top of STAK shows it, and it waits for you in My Studio. STAK doesn’t send emails yet, so look in from time to time.'],
 ['Can people see my email address?','Not on your page, and not when they send a request. A client gets it only from you, when you write to them or apply to a brief.'],
 ['Can I take a design down?','Yes, at any time. Open it and choose Remove design. Its images are deleted too.'],
 ['Are the designs on the home page real?','Some are samples: fictional labels with AI-generated designs that show what a page can look like. Designs from real designers go ahead of them.']
]
function joinHTML(preview=false){
 const href=(path,key=path.slice(1))=>preview?'#'+key:path
 const start=`<a class="primary" data-join href="${preview?'#studio':'/#studio'}">Create your free page</a>`
 return `<div class="join">
 <section class="joinHero"><div><h1><span>Free.</span> <span>No commission.</span> <span>Clients contact</span> <span>you directly.</span></h1>
 <p>STAK is a place for apparel graphics. Put your designs up, and people who want to hire you write straight to you.</p>
 <div class="row">${start}<a class="outline" href="${preview?'#artist/4':'/?prototype#artist/4'}">See a sample page</a></div></div>
 <div class="joinArt"><img src="/cut-22.webp" alt="Sample design: a black zip hoodie with a heart in barbed wire"><img src="/cut-16.webp" alt="Sample design: a cream hoodie with a marble cherub"></div></section>
 <section class="joinDirect"><div><h2>No one in the middle</h2>
 <p>Your portfolio and every design on it have a Request collaboration button. What the client writes goes to you, not to an agent or a sales team.</p>
 <p>Accept, and you write to them by email. The price, the terms and the files are between the two of you. Not for you? Decline it.</p></div>
 <div class="joinSlip"><h3>What a client sends you</h3><dl>${joinSlip.map(([name,text])=>`<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl></div></section>
 <section class="joinGets"><div><h2>What you get</h2><img loading="lazy" src="/cut-17.webp" alt="Sample design: a washed black tee with an armored demon"></div><dl>${joinRows.map(([name,text,link])=>`<div><dt>${name}</dt><dd>${text}${link?` <a href="${href(link[1],link[2])}">${link[0]}</a>`:''}</dd></div>`).join('')}</dl></section>
 <section class="joinStart"><h2>Start in three steps</h2><ol>${joinSteps.map(([name,text])=>`<li><h3>${name}</h3><p>${text}</p></li>`).join('')}</ol>${start}</section>
 <section class="guide joinAsk"><h2>Straight answers</h2><div>${joinAnswers.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section></div>`
}
globalThis.joinPage={info:joinInfo,joinHTML}
function showJoin(){
 $('heading').innerHTML=joinHTML(prototypeMode)
 for(const link of document.querySelectorAll('[data-join]')){
  if(me)link.textContent='Open my studio'
  else if(account.enabled&&!account.email&&!prototypeMode)link.onclick=e=>{e.preventDefault();openAccount(true)}
 }
}
// Someone with a page or an account gets My Studio in the bar. Everyone else gets For Designers.
function markMember(){
 document.body.classList.toggle('member',!!(me||account.email))
 // A designer's main action is Upload. For everyone else it is Post a brief.
 document.body.classList.toggle('designer',!!me)
}
// One line under the home banner, for visitors who have no page yet.
function joinBand(show){
 document.querySelector('.joinBand')?.remove()
 if(!show||document.body.classList.contains('member'))return
 $('hire').insertAdjacentHTML('afterend',`<aside class="joinBand" aria-label="For designers"><p><strong>Do you design apparel?</strong> Show your work here. Free, no commission.</p><a class="outline" href="${prototypeMode?'#for-designers':'/for-designers'}">For Designers</a></aside>`)
}
