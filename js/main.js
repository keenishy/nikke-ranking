import { fetchSoloData, fetchCoopData, addRecord, updateRecord, deleteRecord } from './api.js';
import { renderSoloTable, renderCoopTable } from './render.js';
import { updateDashboardAndChart } from './dashboard.js';

let myChart = null;
let currentSoloData = [];

async function loadData() {
    currentSoloData = await fetchSoloData();
    renderSoloTable(currentSoloData, openEditModal); 

    const coopData = await fetchCoopData();
    renderCoopTable(coopData, openEditModal);

    const accFilterVal = document.getElementById("acc-filter").value;
    updateDashboardAndChart(currentSoloData, accFilterVal, myChart);
}

const modal = document.getElementById("add-modal");

function openEditModal(type, data) {
    document.getElementById("modal-title").innerText = "기록 수정";
    document.getElementById("f-id").value = data.id;
    document.getElementById("f-type").value = type;
    document.getElementById("f-type").disabled = true; 
    
    document.getElementById("f-weakness").value = data.weakness || "작열";
    document.getElementById("f-date").value = data.date || "";
    document.getElementById("f-note").value = data.note || "";
    
    if(type === 'solo') {
        document.getElementById("f-season-boss").value = data.season || "";
        document.getElementById("f-eng-deck").value = data.english || "";
    } else {
        document.getElementById("f-season-boss").value = data.boss || "";
        document.getElementById("f-eng-deck").value = data.deck || "";
    }
    
    const accs = ['kenny', 'kinishi', 'kini', 'kichi', 'kishi', 'kiki', 'kipi'];
    accs.forEach((acc, idx) => {
        const id = `k${idx+1}`;
        document.getElementById(`f-${id}-score`).value = data[acc] ? data[acc][0] : "";
        document.getElementById(`f-${id}-pct`).value = data[acc] ? data[acc][1] : "";
    });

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
        const accFilterVal = document.getElementById("acc-filter").value;
        updateDashboardAndChart(currentSoloData, accFilterVal, myChart); 
    };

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

    document.getElementById("acc-filter").addEventListener("change", (e) => {
        document.querySelectorAll('.table-wrapper').forEach(w => w.setAttribute('data-filter', e.target.value));
        updateDashboardAndChart(currentSoloData, e.target.value, myChart);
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
        modal.style.display = "block";
    };
    spanClose.onclick = () => modal.style.display = "none";
    window.onclick = (event) => { if (event.target == modal) modal.style.display = "none"; }

    document.getElementById("btn-delete").addEventListener("click", async () => {
        if(confirm("정말 이 기록을 삭제하시겠습니까?")) {
            await deleteRecord(document.getElementById("f-type").value, document.getElementById("f-id").value);
            modal.style.display = "none";
            await loadData();
        }
    });

    // 데이터 저장
    document.getElementById("add-form").addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = document.querySelector('.btn-submit');
        submitBtn.innerText = "저장 중...";
        submitBtn.disabled = true;

        const docId = document.getElementById("f-id").value;
        const type = document.getElementById("f-type").value;
        const getScore = (id) => [document.getElementById(`f-${id}-score`).value, document.getElementById(`f-${id}-pct`).value];

        let newData = {
            weakness: document.getElementById("f-weakness").value,
            date: document.getElementById("f-date").value,
            note: document.getElementById("f-note").value,
            kenny: getScore('k1'), kinishi: getScore('k2'), kini: getScore('k3'), kichi: getScore('k4'),
            kishi: getScore('k5'), kiki: getScore('k6'), kipi: getScore('k7')
        };

        if(type === 'solo') {
            newData.season = document.getElementById("f-season-boss").value;
            newData.english = document.getElementById("f-eng-deck").value;
            newData.boss = "";
        } else {
            newData.boss = document.getElementById("f-season-boss").value;
            newData.deck = document.getElementById("f-eng-deck").value;
        }

        submitBtn.innerText = "데이터 저장 중...";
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
