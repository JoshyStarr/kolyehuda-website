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
  'VQZSdf5c1che': 18000,  // Ellyn and Steve Hutt (Joshy, Dec 26; Peach still shows 10,000)
  'VQZSpqn81che': 30000   // Yoni & Ariel Miller (Joshy, Dec 28)
};

// KY_HIDE_PEACH: Peach gifts to leave out of the website's numbers while Peach fixes them,
// by Peach payment id, with the amount Peach shows for the gift (NIS).
// A gift is left out only while Peach still shows it unchanged: the same amount and not canceled.
// When Peach corrects or cancels it, the site goes back to Peach's own numbers by itself,
// so nothing is ever taken off twice. Remove an entry once Peach has fixed the gift.
var KY_HIDE_PEACH = {};

// KY_NAME_OVERRIDES: show a different donor name for a Peach gift on the family pages,
// by Peach payment id. The amount and everything else still come from Peach.
// KY_EXTRA_DEDICATIONS: dedications for gifts from the tracker's Bank transfers and pledges tab,
// by family page link id and amount in NIS. Only used until the tracker script sends the
// Dedication column itself (Code.gs from Dec 31 does).
var KY_EXTRA_DEDICATIONS = [
  { link: 'VQZSdf5c1che', amount: 5000, ded: 'In honor of their mesirut nefesh for our community' },  // Hutt, anonymous (Joshy, Dec 31)
  { link: 'VQZSJWVg1che', amount: 200, ded: 'Thank you to Tehilla, Maayan and Moriah for going door to door collecting' }  // Bruce Littky page, cash (Joshy, Dec 31)
];

// KY_DEDICATION_OVERRIDES: show a different dedication for a Peach gift on the family pages,
// by Peach payment id. The amount and everything else still come from Peach.
var KY_DEDICATION_OVERRIDES = {
  '931cac61-41ae-4e7d-bcea-675365e6cf04': 'In honor of Joshy and Atara Starr, for everything they do for our children and our dogs.'  // Peach: דבורה ועזרא סטאר, 360 (Joshy, Dec 31)
};

var KY_NAME_OVERRIDES = {
  'bcec3d05-fab5-488c-8c3a-8c7017030bcd': 'Gavi and Sarina Novick'  // Peach: גבריאל נוביק, 1,000 (Joshy, Dec 29)
};
// A family's Peach total. Peach's donationSum can stay stale after a gift is canceled
// (Starr Family, Dec 27), so use calculatedDonationSum when Peach gives it.
function kyGroupSum(g) {
  if (!g) return 0;
  return Number(g.calculatedDonationSum != null ? g.calculatedDonationSum : g.donationSum) || 0;
}
function kyHiddenGift(x) {
  var amount = x && KY_HIDE_PEACH[x.paymentId];
  return !!amount && x.status !== 'canceled' && Number(x.donationSum) === amount;
}
// Takes the promise of Peach's campaign stats and returns one with the hidden gifts taken off
// the campaign total and their family's total. If Peach's gift list does not load, the stats
// are returned as Peach gave them.
function kyFixStats(statsPromise) {
  if (!Object.keys(KY_HIDE_PEACH).length) return statsPromise;
  var gifts = fetch('https://api.peach-in.com/v3/payment/filter', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ campaignId: 'VQZS', accountId: 'Y0QM', paginationKey: null, linkId: null, searchString: null, sortByDonationSize: false, maxReturnedCount: 4000, mappingProductAmountField: null }) })
    .then(function (r) { return r.json(); }).then(function (d) { return d.Items || null; }).catch(function () { return null; });
  var p = Promise.all([statsPromise, gifts]).then(function (res) {
    var st = res[0], items = res[1];
    if (!st || !items) return st;
    items.filter(kyHiddenGift).forEach(function (x) {
      var n = Number(x.donationSumInCampaignCurrency) || Number(x.donationSum) || 0;
      st.totalDonationSum = (Number(st.totalDonationSum) || 0) - n;
      st.totalDonationCount = Math.max(0, (Number(st.totalDonationCount) || 0) - 1);
      if (st.donationSumByCurrency && st.donationSumByCurrency.ILS) st.donationSumByCurrency.ILS -= n;
      var a = x.agentId || '-', l = String(x.linkId || '');
      var key = a !== '-' ? a : (/^VQZS.{8}$/.test(l) ? l.slice(4) : l);
      var g = (st.campaignGroups || {})[key];
      if (g) {
        g.donationSum = (Number(g.donationSum) || 0) - n;
        g.donationCount = Math.max(0, (Number(g.donationCount) || 0) - 1);
        if (g.calculatedDonationSum != null) g.calculatedDonationSum = (Number(g.calculatedDonationSum) || 0) - n;
        if (g.calculatedDonationCount != null) g.calculatedDonationCount = Math.max(0, (Number(g.calculatedDonationCount) || 0) - 1);
      }
    });
    return st;
  });
  p.catch(function () {});
  return p;
}

// KY_STORIES: extra pages for a family, with their own story and picture but the same Peach
// link, total, goal and donation list. Address: a/#<Peach link id>-<key>, e.g. a/#VQZSwlbx1che-run.
// They show as tabs on the family page. tab is the tab's name; name, tribute (the line under
// the name), label (above the story) and photo are optional.
var KY_STORIES = {
  'VQZSwlbx1che-run': {  // Joshy Starr's Jerusalem Half Marathon (Joshy, Dec 30)
    tab: "Joshy's half marathon",
    name: 'Joshy Starr',
    tribute: 'Running the Jerusalem Half Marathon for Kol Yehuda',
    label: 'Why I am running',
    photo: '../images/stories/starr-half-marathon.jpg',
    story: 'This year I will be running the Jerusalem Half Marathon. This will be my third time.\n\n' +
      'The first year, I finished in 2 hours and 1 minute. Last year, I set a goal of finishing in 1:50. I had a great race and finished 499th, in 1:47:52! ' +
      'Since then, I have been training consistently, and I have been breaking my personal records in both the half marathon and the 10K.\n\n' +
      'This year, my goal is to finish in under 1:37, which is a pace of about 4:35 per kilometer (7:23 per mile). It is also my 40th birthday.\n\n' +
      'I am dedicating my run to the building fund for our shul in Mitzpe Yericho, Kol Yehuda. Please take part in this, and I wish everyone the ability to break their own personal records!'
  }
};

// KY_MEMORIALS: family pages in memory of someone, by Peach link id, with their own words in both
// languages and two or more pictures. These replace the name and story from Peach and the tracker;
// the totals, donate link and donation list still come from Peach.
// Each text is [English, Hebrew]. sub is the line under the name, line is the sentence below it.
var KY_MEMORIALS = {
  'VQZSJWVg1che': {  // Bruce David Littky (Joshy, Dec 31; the words and pictures are the family's own post)
    name: ['In loving memory of Bruce David Littky A"H', 'לזכרו של יצחק דוד ליטקי ז״ל'],
    sub: ['יצחק דוד ליטקי ז״ל', 'Bruce David Littky A"H'],
    line: ['Help dedicate a part of the Kol Yehuda Carlebach shul in Mitzpe Yericho in his memory.',
      'עזרו להקדיש לזכרו חלק מבית הכנסת קרליבך קול יהודה במצפה יריחו.'],
    photos: [
      ['../images/stories/littky-father.jpg', 'Bruce David Littky A"H', 'יצחק דוד ליטקי ז״ל'],
      ['../images/stories/littky-children.jpg', 'His children', 'ילדיו']
    ],
    quote: ['"Our dad had such a huge love for Carlebach. He would randomly burst into singing a Carlebach song — and somehow, my siblings and I still do the exact same thing to this day. I guess it\'s just a Littky thing."',
      '"לאבא שלנו הייתה אהבה עצומה לקרליבך. הוא היה פוצח פתאום בשיר של קרליבך, ואיכשהו, האחים שלי ואני עושים בדיוק את אותו הדבר עד היום. כנראה שזה פשוט קטע של משפחת ליטקי."'],
    by: ['His children', 'ילדיו'],
    donate: ['Donate in his memory', 'לתרומה לזכרו']
  }
};
