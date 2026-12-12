// Preserve section links from the previous team briefing. Only known inputs are forwarded.
const destination = new URL('https://talks.gszep.com/neurips-2026/');
const sections = new Map(Object.entries({opening:1,taste:2,frontier:3,judgment:4,example:5,lenses:6,'biology-productivity':7,'biology-data':8,'biology-commons':9,practice:10,hedge:11,feedback:13}));
const slide = sections.get(location.hash.slice(1));
if (slide) destination.searchParams.set('slide',slide);
const lang = new URLSearchParams(location.search).get('lang');
if (lang === 'en' || lang === 'ja') destination.searchParams.set('lang',lang);
location.replace(destination.href);
