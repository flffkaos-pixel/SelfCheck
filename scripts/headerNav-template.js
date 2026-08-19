// scripts/generate-site.js (headerNav 함수만 교체용)
// index.html 헤더와 공백/들여쓰기/줄바꿈 100% 일치
// activePage: 'home' | 'health' | 'chronic' | 'faq'

function headerNav(activePage = 'home') {
  const isHome = activePage === 'home';
  const isHealth = activePage === 'health';
  const isChronic = activePage === 'chronic';
  const isFaq = activePage === 'faq';

  // index.html 헤더와 공백/들여쓰기/줄바꿈 100% 일치 (CRLF 제외)
  // 차이점만: logo onclick(App.goToStep→window.location.href), health href 상대경로(/health/),
  // lang onclick(App.toggleLang→window.location.href), activePage 분기
  return `<header class="w-full top-0 sticky z-50 bg-surface border-b border-outline-variant" role="banner">
<div class="flex justify-between items-center max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop h-20">
<div class="flex items-center gap-8">
<span class="text-headline-md font-headline-md text-primary cursor-pointer" onclick="window.location.href='${SITE}/'">${BRAND}</span>
<nav class="hidden md:flex gap-6">
<a class="font-body-md text-body-md ${isHome ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isHome ? 'transition-all' : 'transition-colors'} duration-200" href="${SITE}/">자가진단</a>
    <a class="font-body-md text-body-md ${isHealth ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isHealth ? 'transition-all' : 'transition-colors'} duration-200" href="/health/">건강 백과</a>
<a class="font-body-md text-body-md ${isChronic ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isChronic ? 'transition-all' : 'transition-colors'} duration-200" href="${SITE}/#chronic">만성질환 관리</a>
<a class="font-body-md text-body-md ${isFaq ? 'text-primary font-bold border-b-2 border-primary' : 'text-on-surface-variant hover:text-primary'} pb-1 cursor-pointer ${isFaq ? 'transition-all' : 'transition-colors'} duration-200" href="${SITE}/#faq">FAQ</a>
</nav>
</div>
<div class="flex items-center gap-4">
<button id="langToggle" onclick="window.location.href='${SITE}/?lang=en'" class="text-label-sm font-label-sm px-3 py-1.5 border border-outline-variant rounded-full text-on-surface-variant hover:border-primary hover:text-primary transition-all" aria-label="영어">English</button>
<button id="mobileMenuBtn" class="md:hidden material-symbols-outlined text-on-surface" aria-label="메뉴">menu</button>
</div>
</div>
<div id="mobileMenu" class="hidden md:hidden border-t border-outline-variant bg-surface">
<nav class="flex flex-col px-margin-mobile py-4 gap-3">
<a class="font-body-md text-body-md ${isHome ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="${SITE}/">자가진단</a>
    <a class="font-body-md text-body-md ${isHealth ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="/health/">건강 백과</a>
<a class="font-body-md text-body-md ${isChronic ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="${SITE}/#chronic">만성질환 관리</a>
<a class="font-body-md text-body-md ${isFaq ? 'text-primary font-bold' : 'text-on-surface-variant'} cursor-pointer" href="${SITE}/#faq">FAQ</a>
</nav>
</div>
</header>
<script>
(function(){
  var btn=document.getElementById('mobileMenuBtn');
  var menu=document.getElementById('mobileMenu');
  if(btn&&menu){
    btn.addEventListener('click',function(){
      var open=menu.classList.toggle('hidden');
      btn.setAttribute('aria-expanded',!open);
    });
    menu.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click',function(){
        menu.classList.add('hidden');
      });
    });
    document.addEventListener('click',function(e){
      if(!menu.contains(e.target)&&!btn.contains(e.target)){
        menu.classList.add('hidden');
      }
    });
  }
})();
</script>`;
}