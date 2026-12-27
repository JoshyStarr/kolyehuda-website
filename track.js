// Visitor counting through Google Tag Manager, on all the pages (index.html, a/, join/, links/).
// When you change this file, also change the ?v= number where the pages load it: the web host
// caches it for a week. What is counted is chosen in the container at tagmanager.google.com;
// it needs a published Google tag with the Analytics "G-" ID. Do not also add gtag.js here,
// or every visit is counted twice.
(function () {
  var GTM_ID = 'GTM-NBCLRDMM';
  // Leave previews on our own computers out of the numbers.
  if (/^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  // Family pages differ only after the # (a/#VQZS...), which Analytics leaves out.
  // Report them as a/VQZS... so each family gets its own line.
  var family = location.hash.slice(1);
  if (/\/a\/(index\.html)?$/.test(location.pathname) && /^VQZS[A-Za-z0-9]{8}$/.test(family)) {
    gtag('set', { page_location: location.origin + location.pathname.replace(/index\.html$/, '') + family + location.search });
  }

  dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
  document.head.appendChild(s);
})();
