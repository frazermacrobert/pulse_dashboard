// Listening Pulse Prototype - app.js
// Embedded sample data so this works immediately when opened locally.

const SAMPLE_CSV = `id,age_group,location,role,Engagement,Leadership,Compensation,Wellbeing,Belonging
1,18-24,London,Individual Contributor,68,62,58,70,65
2,25-34,London,Manager,75,72,66,73,70
3,35-44,Manchester,Individual Contributor,62,60,55,60,58
4,45-54,Birmingham,Senior Leader,80,78,74,76,72
5,25-34,London,Individual Contributor,70,65,60,74,69
6,35-44,Bristol,Manager,66,63,59,67,64
7,18-24,Manchester,Individual Contributor,55,50,45,58,52
8,25-34,Birmingham,Manager,77,74,70,75,71
9,35-44,London,Senior Leader,82,80,78,81,75
10,45-54,London,Manager,69,68,64,70,66
11,25-34,Bristol,Individual Contributor,60,58,52,62,59
12,35-44,Manchester,Manager,71,69,65,70,68
13,55+,Birmingham,Senior Leader,78,76,72,79,73
14,18-24,London,Individual Contributor,64,60,56,66,62
15,25-34,London,Manager,74,71,68,72,70
16,45-54,Manchester,Individual Contributor,58,55,50,60,57
17,35-44,Bristol,Individual Contributor,67,64,60,68,65
18,25-34,Birmingham,Individual Contributor,63,60,56,65,61
19,55+,London,Senior Leader,81,79,76,82,77
20,18-24,Bristol,Individual Contributor,59,56,52,61,58
21,25-34,Manchester,Manager,73,70,66,74,72
22,35-44,London,Manager,76,73,70,78,74
23,45-54,Bristol,Manager,68,66,63,69,67
24,55+,Manchester,Individual Contributor,61,58,54,63,60
`;

const INDUSTRY_BENCHMARKS = {
  "Engagement": 70,
  "Leadership": 66,
  "Compensation": 61,
  "Wellbeing": 69,
  "Belonging": 65
};

let companyData = [];
let currentFilters = { age: 'All', location: 'All', role: 'All' };
let chart = null;
const dimensions = ["Engagement","Leadership","Compensation","Wellbeing","Belonging"];

document.addEventListener('DOMContentLoaded', () => {
  parseSampleData();
  setupUI();
  render();
});

function parseSampleData(){
  const parsed = Papa.parse(SAMPLE_CSV.trim(), { header: true, dynamicTyping: true });
  companyData = parsed.data.map((r, idx)=>({
    id: r.id ?? idx+1,
    age_group: r.age_group,
    location: r.location,
    role: r.role,
    Engagement: Number(r.Engagement),
    Leadership: Number(r.Leadership),
    Compensation: Number(r.Compensation),
    Wellbeing: Number(r.Wellbeing),
    Belonging: Number(r.Belonging)
  })).filter(r => !isNaN(r.Engagement));
}

function setupUI(){
  // file upload
  const fileInput = document.getElementById('fileInput');
  fileInput.addEventListener('change', (ev)=>{
    const f = ev.target.files[0];
    if(!f) return;
    Papa.parse(f, {
      header:true,
      dynamicTyping:true,
      complete: results=>{
        companyData = results.data.map((r,idx)=>({
          id: r.id ?? idx+1,
          age_group: r.age_group,
          location: r.location,
          role: r.role,
          Engagement: Number(r.Engagement),
          Leadership: Number(r.Leadership),
          Compensation: Number(r.Compensation),
          Wellbeing: Number(r.Wellbeing),
          Belonging: Number(r.Belonging)
        })).filter(r => !isNaN(r.Engagement));
        populateFilters();
        render();
      }
    });
  });

  document.getElementById('darkToggle').addEventListener('change', (e)=>{
    document.documentElement.classList.toggle('light', !e.target.checked);
  });

  document.getElementById('applyBtn').addEventListener('click', ()=>{
    const age = document.getElementById('ageSelect').value;
    const loc = document.getElementById('locationSelect').value;
    const role = document.getElementById('roleSelect').value;
    currentFilters = { age, location: loc, role };
    render();
  });

  document.getElementById('resetBtn').addEventListener('click', ()=>{
    currentFilters = { age: 'All', location: 'All', role: 'All' };
    populateFilters();
    render();
  });

  populateFilters();
}

function uniqueValues(field){
  const s = new Set(companyData.map(d=>d[field]).filter(Boolean));
  return ['All', ...Array.from(s).sort()];
}

function populateFilters(){
  const ageSel = document.getElementById('ageSelect');
  const locSel = document.getElementById('locationSelect');
  const roleSel = document.getElementById('roleSelect');

  ageSel.innerHTML = uniqueValues('age_group').map(v=>`<option value="${v}">${v}</option>`).join('');
  locSel.innerHTML = uniqueValues('location').map(v=>`<option value="${v}">${v}</option>`).join('');
  roleSel.innerHTML = uniqueValues('role').map(v=>`<option value="${v}">${v}</option>`).join('');

  ageSel.value = currentFilters.age || 'All';
  locSel.value = currentFilters.location || 'All';
  roleSel.value = currentFilters.role || 'All';
}

function filterData(){
  return companyData.filter(r=>{
    if(currentFilters.age && currentFilters.age !== 'All' && r.age_group !== currentFilters.age) return false;
    if(currentFilters.location && currentFilters.location !== 'All' && r.location !== currentFilters.location) return false;
    if(currentFilters.role && currentFilters.role !== 'All' && r.role !== currentFilters.role) return false;
    return true;
  });
}

function computeAverages(data){
  const out = {};
  dimensions.forEach(dim=>{
    const vals = data.map(d=>Number(d[dim])).filter(v=>!isNaN(v));
    out[dim] = vals.length ? (vals.reduce((a,b)=>a+b,0)/vals.length) : 0;
  });
  return out;
}

function render(){
  const filtered = filterData();
  const companyAvg = computeAverages(filtered);
  updateChart(companyAvg, INDUSTRY_BENCHMARKS);
  updateTable(companyAvg, INDUSTRY_BENCHMARKS, filtered.length);
}

function updateChart(companyAvg, industry){
  const labels = dimensions;
  const companyVals = labels.map(l => Math.round(companyAvg[l] || 0));
  const industryVals = labels.map(l => industry[l] || 0);

  const ctx = document.getElementById('compareChart').getContext('2d');
  if(chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'Company', data: companyVals, backgroundColor: 'rgba(124,92,255,0.9)' },
        { label: 'Industry', data: industryVals, backgroundColor: 'rgba(0,188,212,0.9)' }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend:{position:'top'} },
      scales: {
        y: { beginAtZero:true, max:100, ticks:{stepSize:10} }
      }
    }
  });
}

function updateTable(companyAvg, industryAvg, n){
  const container = document.getElementById('scoresTable');
  const rows = dimensions.map(dim=>{
    const c = Math.round(companyAvg[dim]||0);
    const i = Math.round(industryAvg[dim]||0);
    const diff = (c - i);
    const arrow = diff > 0 ? '▲' : (diff < 0 ? '▼' : '–');
    const cls = diff > 0 ? 'pos' : (diff < 0 ? 'neg' : '');
    return `<tr>
      <td>${dim}</td>
      <td>${c}</td>
      <td>${i}</td>
      <td class="${cls}">${arrow} ${Math.abs(diff)}</td>
    </tr>`;
  }).join('');
  container.innerHTML = `<div style="font-size:13px;color:var(--muted);margin-bottom:8px">Showing <strong>${n}</strong> responses — filters: Age=<strong>${currentFilters.age}</strong>, Location=<strong>${currentFilters.location}</strong>, Role=<strong>${currentFilters.role}</strong></div>
  <table class="table"><thead><tr><th>Dimension</th><th>Company</th><th>Industry</th><th>Diff</th></tr></thead><tbody>${rows}</tbody></table>`;
}
