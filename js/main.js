import { fetchSoloData, fetchCoopData, addRecord, updateRecord, deleteRecord } from './api.js';
import { renderSoloTable, renderCoopTable } from './render.js';
import { updateDashboardAndChart } from './dashboard.js';

let myChart = null;
let currentSoloData = [];
const allAccIds = ['kenny', 'kinishi', 'kini', 'kichi', 'kishi', 'kiki', 'kipi'];

const accsConfig = [
    {id: 'kenny', name: '케니'},
    {id: 'kinishi', name: '키니시'},
    {id: 'kini', name: '키니'},
    {id: 'kichi', name: '키치'},
    {id: 'kishi', name: '키시'},
    {id: 'kiki', name: '키키'},
    {id: 'kipi', name: '키피'}
];

function getActiveAccounts() {
    const actives = document.querySelectorAll('.toggle-btn.active');
    return Array.from(actives).map(btn => btn.getAttribute('data-acc'));
}

function syncUI() {
    const activeAccs = getActiveAccounts();
    const wrappers = document.querySelectorAll('.table-wrapper');
    
    wrappers.forEach(w => {
        allAccIds.forEach(id => {
            w.setAttribute(`data-show-${id}`, activeAccs.includes(id) ? "true" : "false");
        });
        
        if(activeAccs.length === 1) {
            w.setAttribute('data-view-mode', 'single');
        } else {
            w.setAttribute('data-view-mode', 'multi');
        }
    });

    updateDashboardAndChart(currentSoloData, activeAccs, myChart);
}

async function loadData() {
    currentSoloData = await fetchSoloData();
    renderSoloTable(currentSoloData, openEditModal); 

    const coopData = await fetchCoopData();
    renderCoopTable(coopData, openEditModal);

    syncUI();
}

const modal = document.getElementById("add-modal");

// 모달 입력창 동적 생성 함수
function renderAccountInputs(data = {}) {
    const container = document.getElementById('accounts-dynamic-grid');
    container.innerHTML = '';
    
    accsConfig.forEach(acc => {
        const accData = data[acc.id] || ["", "", ""];
        
        // 기존 데이터 호환성 (br과 개행문자 모두 스플릿)
        const scores = String(accData[0] || "").split(/<br\s*\/?>|\n/i).map(s=>s.trim());
        const pcts = String(accData[1] || "").split(/<br\s*\/?>|\n/i).map(s=>s.trim());
        const memo = accData[2] || "";
        
        let maxLen = Math.max(1, scores.length, pcts.length);
        
        const groupDiv = document.createElement('div');
        groupDiv.className = 'acc-input-group';
        groupDiv.dataset.accKey = acc.id;
        
        let html = `
            <div class="acc-input-header">
                <label>${acc.name}</label>
                <button type="button" class="btn-add-attempt">+ 회차 추가</button>
            </div>
            <div class="attempts-container">
        `;
        
        for(let i=0; i<maxLen; i++) {
            let s = scores[i] !== undefined ? scores[i] : "";
            let p = pcts[i] !== undefined ? pcts[i] : "";
            if(s === "-") s = "";
            if(p === "-") p = "";
            
            html += `
                <div class="attempt-row">
                    <span class="attempt-label">${i+1}회차</span>
                    <input type="text" class="inp-score" value="${s}" placeholder="점수 (ex: 20,000)">
                    <input type="text" class="inp-pct" value="${p}" placeholder="% (ex: 1.5%)">
                    ${i > 0 ? `<button type="button" class="btn-remove-attempt">❌</button>` : `<div style="width:24px;"></div>`}
                </div>
            `;
        }
        
        html += `
            </div>
            <input type="text" class="inp-memo" value="${memo}" placeholder="${acc.name} 개별 메모 (선택)">
        `;
        
        groupDiv.innerHTML = html;
        container.appendChild(groupDiv);
    });
}


function openEditModal(type, data) {
    document.getElementById("modal-title").innerText = "기록 수정";
    document.getElementById("f-id").value = data.id;
    document.getElementById("f-type").value = type;
    document.getElementById("f-type").disabled = true; 
    
    document.getElementById("f-weakness").value = data.weakness || "작열";
    document.getElementById("f-date").value = data.date || "";
    document.getElementById("f-note").value = data.note || "";
    
    let sText = data.season || "";
    let bText = data.boss || "";
    if(sText.includes('<br>')) {
        const parts = sText.split('<br>');
        sText = parts[0];
        bText = parts[1] || "";
    }
    document.getElementById("f-season").value = sText.replace(/시즌\s*/g, '');
    document.getElementById("f-boss").value = bText;

    if(type === 'solo') {
        document.getElementById("f-eng-deck").value = data.english || "";
    } else {
        document.getElementById("f-eng-deck").value = data.deck || "";
    }
    
    // 모달을 열 때마다 기존 기록 기반으로 동적으로 폼 렌더링
    renderAccountInputs(data);

    document.getElementById("btn-delete").style.display = "block"; 
    modal.style.display = "block";
}

document.addEventListener('DOMContentLoaded', async () => {
    const ctx = document.getElementById('growthChart').getContext('2d');
    myChart = new Chart(ctx, {
        type: 'line',
        data: { labels: [], datasets: [] }, 
        options: { 
            responsive: true, 
            maintainAspectRatio: false,
            scales: { x: { grid: { color: '#e0e0e0' } }, y: { grid: { color: '#e0e0e0' }, reverse: true, title: { display: true, text: '상위 퍼센트 (%)' } } },
            plugins: { legend: { labels: { color: '#666' } }, tooltip: { callbacks: { label: function(c) { return c.dataset.label + ': ' + c.parsed.y + '%'; } } } }
        }
    });

    const darkModeBtn = document.getElementById('dark-toggle');
    if(localStorage.getItem('theme') === 'dark') document.body.classList.add('dark-mode');
    darkModeBtn.onclick = () => {
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('theme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
        syncUI();
    };

    document.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.classList.toggle('active');
            if(getActiveAccounts().length === 0) {
                document.querySelector('.toggle-btn[data-acc="kenny"]').classList.add('active');
            }
            syncUI();
        });
    });

    let allOn = true;
    document.getElementById('btn-toggle-all').addEventListener('click', () => {
        allOn = !allOn;
        document.querySelectorAll('.toggle-btn').forEach(btn => {
            if (allOn) btn.classList.add('active');
            else btn.classList.remove('active');
        });
        if(!allOn) document.querySelector('.toggle-btn[data-acc="kenny"]').classList.add('active');
        syncUI();
    });

    await loadData();

    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const targetTab = e.target.getAttribute('data-target');
            document.querySelectorAll('.table-wrapper').forEach(w => w.classList.remove('active'));
            document.getElementById(targetTab + '-tab').classList.add('active');
            if (targetTab === 'stat' && myChart) myChart.resize();
        });
    });

    document.getElementById("attr-filter").addEventListener("change", (e) => {
        document.querySelectorAll('.table-wrapper').forEach(w => w.setAttribute('data-attr-filter', e.target.value));
    });

    const btnOpen = document.getElementById("open-add-modal");
    const spanClose = document.getElementsByClassName("close-btn")[0];

    btnOpen.onclick = () => {
        document.getElementById("add-form").reset();
        document.getElementById("f-id").value = "";
        document.getElementById("f-type").disabled = false;
        document.getElementById("modal-title").innerText = "새 기록 추가";
        document.getElementById("btn-delete").style.display = "none";
        
        // 새 기록 시 빈 폼 렌더링
        renderAccountInputs({});
        modal.style.display = "block";
    };
    spanClose.onclick = () => modal.style.display = "none";
    window.onclick = (event) => { if (event.target == modal) modal.style.display = "none"; }

    // 회차 추가/삭제 이벤트 (이벤트 위임)
    document.getElementById('accounts-dynamic-grid').addEventListener('click', (e) => {
        if (e.target.classList.contains('btn-add-attempt')) {
            const container = e.target.closest('.acc-input-group').querySelector('.attempts-container');
            const rowCount = container.querySelectorAll('.attempt-row').length;
            const newRow = document.createElement('div');
            newRow.className = 'attempt-row';
            newRow.innerHTML = `
                <span class="attempt-label">${rowCount + 1}회차</span>
                <input type="text" class="inp-score" placeholder="점수 (ex: 20,000)">
                <input type="text" class="inp-pct" placeholder="% (ex: 1.5%)">
                <button type="button" class="btn-remove-attempt">❌</button>
            `;
            container.appendChild(newRow);
        } else if (e.target.classList.contains('btn-remove-attempt')) {
            const row = e.target.closest('.attempt-row');
            const container = row.parentElement;
            row.remove();
            
            // 삭제 후 순번 재정렬
            const rows = container.querySelectorAll('.attempt-row');
            rows.forEach((r, idx) => {
                r.querySelector('.attempt-label').innerText = `${idx + 1}회차`;
            });
        }
    });


    document.getElementById("btn-delete").addEventListener("click", async () => {
        if(confirm("정말 이 기록을 삭제하시겠습니까?")) {
            await deleteRecord(document.getElementById("f-type").value, document.getElementById("f-id").value);
            modal.style.display = "none";
            await loadData();
        }
    });

    document.getElementById("add-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = document.querySelector('.btn-submit');
        submitBtn.innerText = "저장 중...";
        submitBtn.disabled = true;

        const docId = document.getElementById("f-id").value;
        const type = document.getElementById("f-type").value;
        
        // 동적 입력폼에서 데이터를 수집하여 개행(엔터)으로 결합
        const getScoreData = (accKey) => {
            const group = document.querySelector(`.acc-input-group[data-acc-key="${accKey}"]`);
            const scoreInps = group.querySelectorAll('.inp-score');
            const pctInps = group.querySelectorAll('.inp-pct');
            const memoInp = group.querySelector('.inp-memo');
            
            let scores = [];
            let pcts = [];
            
            for(let i=0; i<scoreInps.length; i++) {
                scores.push(scoreInps[i].value.trim());
                pcts.push(pctInps[i].value.trim());
            }
            return [scores.join('\n'), pcts.join('\n'), memoInp.value.trim()];
        };

        let newData = {
            season: document.getElementById("f-season").value,
            boss: document.getElementById("f-boss").value,
            weakness: document.getElementById("f-weakness").value,
            date: document.getElementById("f-date").value,
            note: document.getElementById("f-note").value, 
            kenny: getScoreData('kenny'), kinishi: getScoreData('kinishi'), 
            kini: getScoreData('kini'), kichi: getScoreData('kichi'),
            kishi: getScoreData('kishi'), kiki: getScoreData('kiki'), kipi: getScoreData('kipi')
        };

        if(type === 'solo') {
            newData.english = document.getElementById("f-eng-deck").value;
        } else {
            newData.deck = document.getElementById("f-eng-deck").value;
        }

        if (docId) {
            await updateRecord(type, docId, newData);
        } else {
            await addRecord(type, newData);
        }
        
        document.getElementById("add-form").reset();
        modal.style.display = "none";
        submitBtn.innerText = "저장하기";
        submitBtn.disabled = false;

        await loadData();
    });
});
