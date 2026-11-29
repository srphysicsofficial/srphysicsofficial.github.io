
/* ============================================================
   ADD SELECTED STUDENT YOUTUBE VIDEOS HERE
   Paste a normal YouTube watch/share/Shorts URL (or 11-character ID).
   Add as many objects as needed. No video is assigned automatically.
   Example (replace every example value before uncommenting):
   { name: "Student name", detail: "Their result and journey", url: "PASTE_YOUTUBE_URL" },
   ============================================================ */
const STUDENT_VIDEOS = [
   { name: "Induwara Bandara", detail: "Eng.Shamil Rathnayake - Physics | දිස්ත්‍රික් දෙවැනියා | කුරුණෑගල", url: "https://www.youtube.com/watch?v=tpVujHwkIWk" },
   { name: "Nirali Edirisinhe", detail: "Eng.Shamil Rathnayake - Physics | දිස්ත්‍රික් තෙවැනියා | කුරුණෑගල", url:"https://www.youtube.com/watch?v=sCE0SZKg0SQ" },
   { name: "Sachithra Hindagolla", detail: "Eng.Shamil Rathnayake - Physics | දිස්ත්‍රික් 07 | කුරුණෑගල", url: "https://www.youtube.com/watch?v=1efxE0gIdaA" },
   { name: "Hasith Nettikumara", detail: "Eng.Shamil Rathnayake - Physics | දිස්ත්‍රික් 08 | කුරුණෑගල", url: "https://www.youtube.com/watch?v=3rRH_P-GhTA" },
   { name: "Dewmini Amarasinghe", detail: "Eng.Shamil Rathnayake - Physics | දිස්ත්‍රික් 10 | කුරුණෑගල", url: "https://www.youtube.com/watch?v=UHEAqoQBy4A" },
];
function youtubeId(value) {
  if (/^[\w-]{11}$/.test(value)) return value;
  try {
    const u = new URL(value);
    if (!['https:', 'http:'].includes(u.protocol)) return null;
    const host = u.hostname.toLowerCase();
    let id = '';
    if (host === 'youtu.be') id = u.pathname.split('/')[1];
    else if (['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com'].includes(host)) {
      id = u.pathname === '/watch' ? u.searchParams.get('v') : /^\/(shorts|embed|live)\//.test(u.pathname) ? u.pathname.split('/')[2] : '';
    }
    return /^[\w-]{11}$/.test(id || '') ? id : null;
  } catch { return null; }
}
const grid = document.getElementById('storyGrid');
STUDENT_VIDEOS.forEach(video => {
  const id = youtubeId(video.url || ''); if (!id) return;
  const url = 'https://www.youtube.com/watch?v=' + id;
  const card = document.createElement('article'); card.className = 'story-card';
  const cover = document.createElement('a'); cover.className = 'story-cover'; cover.href = url; cover.target = '_blank'; cover.rel = 'noopener noreferrer'; cover.setAttribute('aria-label', 'Watch ' + video.name + ' on YouTube (opens in a new tab)');
  const thumb = document.createElement('img'); thumb.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; thumb.alt = ''; thumb.loading = 'lazy'; thumb.width = 480; thumb.height = 360;
  const play = document.createElement('span'); play.className = 'play'; play.textContent = '▶'; play.setAttribute('aria-hidden','true'); cover.append(thumb,play);
  const info = document.createElement('div'); info.className = 'story-info';
  const name = document.createElement('h3'); name.textContent = video.name;
  const detail = document.createElement('p'); detail.textContent = video.detail || 'My SR Physics journey';
  const link = document.createElement('a'); link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Watch on YouTube ↗';
  info.append(name,detail,link); card.append(cover,info); grid.append(card);
});
if (grid.children.length) { grid.hidden = false; document.getElementById('storiesEmpty').hidden = true; }
const search = document.getElementById('studentSearch'), filter = document.getElementById('rankFilter');
const rows = [...document.querySelectorAll('.result-row')];
document.getElementById('searchTools').hidden = false;
function filterResults() {
  const query = search.value.trim().toLowerCase();
  const numeric = /^\d+$/.test(query); const range = filter.value === 'all' ? [0,Infinity] : filter.value.split('-').map(Number);
  let count = 0;
  rows.forEach(row => {
    const rank = Number(row.dataset.rank);
    const matches = rank >= range[0] && rank <= range[1] && (!query || (numeric ? rank === Number(query) : row.dataset.name.includes(query)));
    row.hidden = !matches; if(matches) count++;
  });
  document.getElementById('resultsCount').textContent = 'Showing ' + count + ' of ' + rows.length + ' result entries · Grouped by year · Ordered by rank';
  document.querySelectorAll('.result-year-group').forEach(group => {
    group.hidden = ![...group.querySelectorAll('.result-row')].some(row => !row.hidden);
  });
  document.getElementById('noResults').hidden = count !== 0;
}
search.addEventListener('input',filterResults); filter.addEventListener('change',filterResults);
