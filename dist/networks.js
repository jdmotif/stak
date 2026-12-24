// The social platforms STAK knows. The server checks links with the same rules before it saves them.
// Logos are the platforms' own marks: Simple Icons 16.41 (CC0), and Bootstrap Icons 1 (MIT) for LinkedIn.
// Each entry has the platform's sites, what a profile looks like there, and how to write its address.
const platforms={
 instagram:{label:'Instagram',hosts:['instagram.com'],profile:/^\/([\w.]{1,30})$/,address:h=>'www.instagram.com/'+h,pages:'p reel reels tv stories explore accounts direct about developer legal share web',
  logo:'M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077'},
 tiktok:{label:'TikTok',hosts:['tiktok.com'],profile:/^\/@([\w.]{2,24})$/,address:h=>'www.tiktok.com/@'+h,
  logo:'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z'},
 youtube:{label:'YouTube',hosts:['youtube.com'],profile:/^\/(@[^/\s]{3,30}|channel\/UC[\w-]{22}|(?:c|user)\/[^/\s]{1,60})$/,address:h=>'www.youtube.com/'+(/^@|\//.test(h)?h:'@'+h),
  logo:'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z'},
 facebook:{label:'Facebook',hosts:['facebook.com','fb.com'],profile:/^\/((?:people|pages)\/[^/\s]+\/\d+|profile\.php\?id=\d+|[\w.-]{3,75})$/,address:h=>'www.facebook.com/'+h,pages:'groups events watch marketplace share sharer sharer.php share.php story.php photo photo.php permalink.php login login.php reel videos gaming hashtag dialog l.php help policies profile.php people pages',
  logo:'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z'},
 x:{label:'X',hosts:['x.com','twitter.com'],profile:/^\/(\w{1,15})$/,address:h=>'x.com/'+h,pages:'i home explore search intent share hashtag settings messages notifications login signup compose tos privacy',
  logo:'M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z'},
 threads:{label:'Threads',hosts:['threads.com','threads.net'],profile:/^\/@([\w.]{1,30})$/,address:h=>'www.threads.com/@'+h,
  logo:'M18.263 11.097c-.03-3.486-1.92-5.586-5.111-5.586-2.13 0-3.922.963-4.863 2.499l2.062 1.438c.535-.843 1.272-1.543 2.628-1.543 1.528 0 2.318.85 2.544 2.431a15 15 0 0 0-2.236-.173c-4.125 0-6.068 1.867-6.068 4.336s1.943 3.99 4.804 3.99c3.139 0 5.013-2.115 5.781-4.735.798.361 1.348 1.204 1.348 2.47 0 3.387-3.907 5.232-7.22 5.232-4.885 0-8.077-3.207-8.077-8.424 0-6.392 4.223-10.487 9.9-10.487 3.808 0 5.69 1.671 6.97 3.914l2.108-1.475C21.44 2.078 18.331 0 13.663 0 6.227 0 1.168 5.277 1.168 12.934c0 7 4.953 11.066 10.856 11.066 4.878 0 9.809-2.846 9.809-7.716 0-2.545-1.46-4.231-3.569-5.187m-6.33 4.855c-1.077 0-2.026-.512-2.026-1.453 0-1.483 1.822-1.934 3.606-1.934.678 0 1.34.045 1.927.173-.422 1.927-1.671 3.215-3.508 3.214Z'},
 pinterest:{label:'Pinterest',hosts:['pinterest.com','pinterest.ca','pinterest.co.uk','pinterest.fr','pinterest.de','pinterest.es','pinterest.it','pinterest.pt','pinterest.ch','pinterest.at','pinterest.se','pinterest.dk','pinterest.ie','pinterest.nz','pinterest.jp','pinterest.com.au','pinterest.com.mx'],profile:/^\/([\w-]{3,30})$/,address:h=>'www.pinterest.com/'+h+'/',pages:'pin ideas search today login settings business',
  logo:'M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z'},
 behance:{label:'Behance',hosts:['behance.net'],profile:/^\/([\w-]{2,30})$/,address:h=>'www.behance.net/'+h,pages:'gallery galleries search joblist jobs hire assets live signup',
  logo:'M16.969 16.927a2.561 2.561 0 0 0 1.901.677 2.501 2.501 0 0 0 1.531-.475c.362-.235.636-.584.779-.99h2.585a5.091 5.091 0 0 1-1.9 2.896 5.292 5.292 0 0 1-3.091.88 5.839 5.839 0 0 1-2.284-.433 4.871 4.871 0 0 1-1.723-1.211 5.657 5.657 0 0 1-1.08-1.874 7.057 7.057 0 0 1-.383-2.393c-.005-.8.129-1.595.396-2.349a5.313 5.313 0 0 1 5.088-3.604 4.87 4.87 0 0 1 2.376.563c.661.362 1.231.87 1.668 1.485a6.2 6.2 0 0 1 .943 2.133c.194.821.263 1.666.205 2.508h-7.699c-.063.79.184 1.574.688 2.187ZM6.947 4.084a8.065 8.065 0 0 1 1.928.198 4.29 4.29 0 0 1 1.49.638c.418.303.748.711.958 1.182.241.579.357 1.203.341 1.83a3.506 3.506 0 0 1-.506 1.961 3.726 3.726 0 0 1-1.503 1.287 3.588 3.588 0 0 1 2.027 1.437c.464.747.697 1.615.67 2.494a4.593 4.593 0 0 1-.423 2.032 3.945 3.945 0 0 1-1.163 1.413 5.114 5.114 0 0 1-1.683.807 7.135 7.135 0 0 1-1.928.259H0V4.084h6.947Zm-.235 12.9c.308.004.616-.029.916-.099a2.18 2.18 0 0 0 .766-.332c.228-.158.411-.371.534-.619.142-.317.208-.663.191-1.009a2.08 2.08 0 0 0-.642-1.715 2.618 2.618 0 0 0-1.696-.505h-3.54v4.279h3.471Zm13.635-5.967a2.13 2.13 0 0 0-1.654-.619 2.336 2.336 0 0 0-1.163.259 2.474 2.474 0 0 0-.738.62 2.359 2.359 0 0 0-.396.792c-.074.239-.12.485-.137.734h4.769a3.239 3.239 0 0 0-.679-1.785l-.002-.001Zm-13.813-.648a2.254 2.254 0 0 0 1.423-.433c.399-.355.607-.88.56-1.413a1.916 1.916 0 0 0-.178-.891 1.298 1.298 0 0 0-.495-.533 1.851 1.851 0 0 0-.711-.274 3.966 3.966 0 0 0-.835-.073H3.241v3.631h3.293v-.014ZM21.62 5.122h-5.976v1.527h5.976V5.122Z'},
 dribbble:{label:'Dribbble',hosts:['dribbble.com'],profile:/^\/([\w-]{2,30})$/,address:h=>'dribbble.com/'+h,pages:'shots designers tags search jobs session signup teams following',
  logo:'M12 24C5.385 24 0 18.615 0 12S5.385 0 12 0s12 5.385 12 12-5.385 12-12 12zm10.12-10.358c-.35-.11-3.17-.953-6.384-.438 1.34 3.684 1.887 6.684 1.992 7.308 2.3-1.555 3.936-4.02 4.395-6.87zm-6.115 7.808c-.153-.9-.75-4.032-2.19-7.77l-.066.02c-5.79 2.015-7.86 6.025-8.04 6.4 1.73 1.358 3.92 2.166 6.29 2.166 1.42 0 2.77-.29 4-.814zm-11.62-2.58c.232-.4 3.045-5.055 8.332-6.765.135-.045.27-.084.405-.12-.26-.585-.54-1.167-.832-1.74C7.17 11.775 2.206 11.71 1.756 11.7l-.004.312c0 2.633.998 5.037 2.634 6.855zm-2.42-8.955c.46.008 4.683.026 9.477-1.248-1.698-3.018-3.53-5.558-3.8-5.928-2.868 1.35-5.01 3.99-5.676 7.17zM9.6 2.052c.282.38 2.145 2.914 3.822 6 3.645-1.365 5.19-3.44 5.373-3.702-1.81-1.61-4.19-2.586-6.795-2.586-.825 0-1.63.1-2.4.285zm10.335 3.483c-.218.29-1.935 2.493-5.724 4.04.24.49.47.985.68 1.486.08.18.15.36.22.53 3.41-.43 6.8.26 7.14.33-.02-2.42-.88-4.64-2.31-6.38z'},
 linkedin:{label:'LinkedIn',hosts:['linkedin.com'],profile:/^\/((?:in|company|school)\/[^/\s]{2,100})$/,address:h=>'www.linkedin.com/'+(h.includes('/')?h:'in/'+h),
  box:16,logo:'M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z'},
 snapchat:{label:'Snapchat',hosts:['snapchat.com'],profile:/^\/(?:add\/|@)([\w.-]{3,15})$/,address:h=>'www.snapchat.com/add/'+h,
  logo:'M12.206.793c.99 0 4.347.276 5.93 3.821.529 1.193.403 3.219.299 4.847l-.003.06c-.012.18-.022.345-.03.51.075.045.203.09.401.09.3-.016.659-.12 1.033-.301.165-.088.344-.104.464-.104.182 0 .359.029.509.09.45.149.734.479.734.838.015.449-.39.839-1.213 1.168-.089.029-.209.075-.344.119-.45.135-1.139.36-1.333.81-.09.224-.061.524.12.868l.015.015c.06.136 1.526 3.475 4.791 4.014.255.044.435.27.42.509 0 .075-.015.149-.045.225-.24.569-1.273.988-3.146 1.271-.059.091-.12.375-.164.57-.029.179-.074.36-.134.553-.076.271-.27.405-.555.405h-.03c-.135 0-.313-.031-.538-.074-.36-.075-.765-.135-1.273-.135-.3 0-.599.015-.913.074-.6.104-1.123.464-1.723.884-.853.599-1.826 1.288-3.294 1.288-.06 0-.119-.015-.18-.015h-.149c-1.468 0-2.427-.675-3.279-1.288-.599-.42-1.107-.779-1.707-.884-.314-.045-.629-.074-.928-.074-.54 0-.958.089-1.272.149-.211.043-.391.074-.54.074-.374 0-.523-.224-.583-.42-.061-.192-.09-.389-.135-.567-.046-.181-.105-.494-.166-.57-1.918-.222-2.95-.642-3.189-1.226-.031-.063-.052-.15-.055-.225-.015-.243.165-.465.42-.509 3.264-.54 4.73-3.879 4.791-4.02l.016-.029c.18-.345.224-.645.119-.869-.195-.434-.884-.658-1.332-.809-.121-.029-.24-.074-.346-.119-1.107-.435-1.257-.93-1.197-1.273.09-.479.674-.793 1.168-.793.146 0 .27.029.383.074.42.194.789.3 1.104.3.234 0 .384-.06.465-.105l-.046-.569c-.098-1.626-.225-3.651.307-4.837C7.392 1.077 10.739.807 11.727.807l.419-.015h.06z'},
 linktree:{label:'Linktree',hosts:['linktr.ee'],profile:/^\/([\w.-]{1,30})$/,address:h=>'linktr.ee/'+h,pages:'login register s',
  logo:'m13.73635 5.85251 4.00467-4.11665 2.3248 2.3808-4.20064 4.00466h5.9085v3.30473h-5.9365l4.22865 4.10766-2.3248 2.3338L12.0005 12.099l-5.74052 5.76852-2.3248-2.3248 4.22864-4.10766h-5.9375V8.12132h5.9085L3.93417 4.11666l2.3248-2.3808 4.00468 4.11665V0h3.4727zm-3.4727 10.30614h3.4727V24h-3.4727z'}
}
const socialKeys=['social','social2','social3','social4','social5']
// m.facebook.com and ca.linkedin.com are the platform itself. l.instagram.com forwards to any site, so it is not.
function platformAt(url){
 const host=url.hostname.replace(/^(www|m|mobile|[a-z]{2}(-[a-z]{2})?)\./,'')
 return Object.keys(platforms).find(id=>platforms[id].hosts.includes(host)||platforms[id].hosts.includes(url.hostname))
}
// Finds the profile a link opens, as {id, name, url}. A link to a post, a search or a login page is not one.
function profileAt(url){
 const id=platformAt(url),p=platforms[id]
 if(!p)return
 let path
 try{path=decodeURIComponent(url.pathname).replace(/\/+$/,'')}catch{return}
 if(id==='facebook'&&path==='/profile.php')path+='?id='+url.searchParams.get('id')
 // Tabs of a profile, such as /@name/videos, still belong to it.
 if(['tiktok','threads','youtube'].includes(id))path=path.replace(/^(\/@[^/]+)\/.*$/,'$1')
 const name=path.match(p.profile)?.[1]
 if(!name||(p.pages||'').split(' ').includes(name.toLowerCase()))return
 return {id,name,url:new URL('https://'+p.address(name)).href}
}
// Reads what someone typed: a full link, instagram.com/name, or a username when the platform is chosen.
function readSocial(value,chosen){
 const text=String(value).trim(),p=platforms[chosen]
 let url
 const linkLike=/^[a-z][a-z\d+.-]*:/i.test(text)||/^([\w-]+\.)+[a-z]{2,}\//i.test(text)||p?.hosts.includes(text.toLowerCase())||!p&&/^([\w-]+\.)+[a-z]{2,}$/i.test(text)
 if(linkLike)try{url=new URL(/^[a-z][a-z\d+.-]*:/i.test(text)?text:'https://'+text)}catch{}
 else if(p){
  try{url=new URL('https://'+p.address(text.replace(/^@/,'')))}catch{}
  const found=url&&profileAt(url)
  return found?.id===chosen?found:{problem:'Check your '+p.label+' username, or paste the link to your '+p.label+' page.'}
 }
 if(!url)return {problem:'Paste the full link to your page, starting with https://'}
 const id=platformAt(url)
 if(id)return profileAt(url)||{problem:'That '+platforms[id].label+' link doesn’t open a profile. Paste the link to your own '+platforms[id].label+' page.'}
 if(p)return {problem:'That link doesn’t go to '+p.label+'. Choose Other website, or paste your '+p.label+' page.'}
 if(url.protocol!=='https:'||url.username||url.password)return {problem:'Use HTTPS links'}
 return {id:'',name:url.hostname.replace(/^www\./,''),url:url.href}
}
globalThis.networks={platforms,socialKeys,readSocial}
const platformLogo=id=>platforms[id]?`<svg class="brandLogoMark" viewBox="0 0 ${platforms[id].box||24} ${platforms[id].box||24}" aria-hidden="true"><path d="${platforms[id].logo}"/></svg>`:icon('M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3M3 12H21M12 3Q7 8 7 12T12 21M12 3Q17 8 17 12T12 21')
function socialLinks(person){
 const links=new Map()
 for(const key of socialKeys){
  if(!person[key])continue
  let url
  try{url=new URL(person[key])}catch{continue}
  if(url.protocol!=='https:')continue
  // Only a link that opens a profile gets the platform's logo. Anything else shows the site it goes to.
  const found=profileAt(url)||{id:'',name:url.hostname.replace(/^www\./,''),url:url.href}
  const label=platforms[found.id]?.label||found.name
  links.set(found.url,`<a href="${esc(found.url)}" title="${esc(found.url)}" aria-label="${esc(found.id?person.name+' on '+label:label)}, opens in a new tab" target="_blank" rel="noopener noreferrer">${platformLogo(found.id)}${esc(label)}</a>`)
 }
 if(!links.size&&prototypeMode&&(person.demo||person.name==="Riot Supply")){
  const handle=plainAddress(person.name)
  return `<div class="networks"><small>Sample socials</small><div class="row">${['instagram','tiktok','youtube'].map(id=>`<span>${platformLogo(id)}@${handle}</span>`).join('')}</div></div>`
 }
 return links.size?`<div class="networks"><small>Socials</small><div class="row">${[...links.values()].join('')}</div></div>`:''
}
// Five lines in a form: a platform and the username or link there.
function socialFields(person){
 const saved=socialKeys.map(key=>{
  const value=person?.[key]||''
  let found
  try{found=profileAt(new URL(value))}catch{}
  return {key,value,id:value?found?.id||'':null}
 })
 const spare=Object.keys(platforms).filter(id=>!saved.some(s=>s.id===id))
 return `<fieldset class="socialFields"><legend>Social pages</legend><p>Type your username or paste the link to your page.</p>
 ${saved.map(({key,value,id},i)=>{
  id??=spare.shift()
  return `<div class="socialField"><span class="socialMark">${platformLogo(id)}</span><select aria-label="Platform ${i+1}">${Object.entries(platforms).map(([k,p])=>`<option value="${k}" ${k===id?'selected':''}>${p.label}</option>`).join('')}<option value="" ${id?'':'selected'}>Other website</option></select>
  <input name="${key}" maxlength="150" value="${esc(value)}" aria-label="Username or link ${i+1}" placeholder="${id?'@username':'https://'}" autocomplete="off" autocapitalize="none" spellcheck="false"></div>`
 }).join('')}</fieldset>`
}
function bindSocialFields(form){
 for(const line of form.querySelectorAll('.socialField')){
  const select=line.querySelector('select'),input=line.querySelector('input')
  const show=()=>{
   line.querySelector('.socialMark').innerHTML=platformLogo(select.value)
   input.placeholder=select.value?'@username':'https://'
  }
  let chosen=false
  select.onchange=()=>{chosen=!!select.value;show()}
  // A pasted link says which platform it is. A link to another site doesn't undo a choice someone made.
  input.oninput=()=>{
   if(!/^https?:\/\/|\.\w+\//i.test(input.value.trim()))return
   const {id,problem}=readSocial(input.value)
   if(problem||id===select.value||!id&&chosen)return
   select.value=id
   show()
  }
 }
}
// Full links for saving, or an error that names the line to fix.
function readSocialFields(form,old){
 const links={}
 for(const line of form.querySelectorAll('.socialField')){
  const input=line.querySelector('input'),value=input.value.trim()
  links[input.name]=value
  if(!value||value===old?.[input.name]&&!line.querySelector('select').value)continue
  const {url,problem}=readSocial(value,line.querySelector('select').value)
  if(problem){input.focus();throw Error(problem)}
  links[input.name]=url
 }
 return links
}
