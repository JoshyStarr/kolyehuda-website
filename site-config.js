// When you change this file, also change the ?v= number where the pages load it
// (index.html, join/index.html, a/index.html): the web host caches it for a week.
// Settings shared by the website pages (index.html, join/, a/).
//
// KY_PAGES_URL: the donation tracker's Apps Script web app link (ends in /exec).
// When it is set, ambassadors' names, stories and family pictures are saved in the
// tracker sheet's "Ambassador pages" tab, and personal links are short (site/a/#VQZS...).
// When it is empty, the setup page still works, without the picture, and keeps the
// details inside a longer personal link.
var KY_PAGES_URL = 'https://script.google.com/macros/s/AKfycbzOiHBpuBHEL6PZQlG0s0FvNjZOlVQFH9OC5JapDU0fwF88o3Nc3_u1TKQ3Ra1LkJJEow/exec';

// KY_GOALS: personal goals (NIS) that replace the goal on an ambassador's Peach page,
// by Peach link id. Only needed when a goal cannot be changed on Peach itself.
var KY_GOALS = {
  'VQZSKeTp1che': 30000,  // Avi & Leah Feinberg (Joshy, Dec 23; Peach still shows 10,000)
  'VQZSdf5c1che': 18000   // Ellyn and Steve Hutt (Joshy, Dec 26; Peach still shows 10,000)
};
