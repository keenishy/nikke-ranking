const attrIconMap = {
    "작열": "img/fire.png",
    "수냉": "img/water.png",
    "풍압": "img/wind.png",
    "철갑": "img/iron.png",
    "전격": "img/electric.png"
};

function formatAttr(attr) {
    if (!attr || !attrIconMap[attr]) return attr || "-";
    return `<img src="${attrIconMap[attr]}" alt="${attr}" class="attr-icon" title="${attr}">`;
}

function formatScore(arr) {
    if(!arr || arr.length < 1) return "-";
    let scoreStr = String(arr[0] || "");
    let pctStr = String(arr[1] || "");

    const scores = scoreStr.split(/\n/i).map(s => s.trim());
    const pcts = pctStr.split(/\n/i).map(s => s.trim());

    const hasAnyScore = scores.some(s => s !== "" && s !== "-");
    const hasAnyPct = pcts.some(p => p !== "" && p !== "-");
    if (!hasAnyScore && !hasAnyPct) return "-";

    let html = `<div class="acc-data-container">`;
    html += `<div class="score-list">`;

    const maxLen = Math.max(scores.length, pcts.length);
    if (maxLen <= 1) {
        let s = scores[0] || "-";
        let p = pcts[0] || "";
        if (s !== "-" || p !== "") {
            html += `<div class="score-row">
                        <div class="score-wrapper">
                            <span class="score">${s}</span>
                            ${p ? `<span class="percent">${p}</span>` : ''}
                        </div>
                     </div>`;
        } else {
            html += `-`;
        }
    } else {
        let displayIndex = 1;
        for (let i = 0; i < maxLen; i++) {
            let s = scores[i] || "";
            let p = pcts[i] || "";
            
            if (s === "" && p === "") continue;
            if (s === "") s = "-";

            html += `
                <div class="score-row multi-score">
                    <span class="attempt-badge">${displayIndex}회차</span>
                    <div class="score-wrapper">
                        <span class="score">${s}</span>
                        ${p ? `<span class="percent">${p}</span>` : ''}
                    </div>
                </div>`;
            displayIndex++;
        }
    }
    
    html += `</div></div>`;
    return html;
}

function formatAccMemos(row) {
    let html = '';
    const accs = [
        {id: 'kenny', name: '케니', color: '#4dabf7'}, 
        {id: 'kinishi', name: '키니시', color: '#ff8787'},
        {id: 'kini', name: '키니', color: '#51cf66'}, 
        {id: 'kichi', name: '키치', color: '#fcc419'},
        {id: 'kishi', name: '키시', color: '#cc5de8'}, 
        {id: 'kiki', name: '키키', color: '#20c997'},
        {id: 'kipi', name: '키피', color: '#ff922b'}
    ];
    
    accs.forEach(acc => {
        const data = row[acc.id];
        if (data && data[2] && data[2].trim() !== "") {
            html += `<div class="acc-memo-item memo-${acc.id}"><b style="color: ${acc.color}">[${acc.name}]</b> ${data[2]}</div>`;
        }
    });
    return html;
}

export function renderSoloTable(data, editCallback) {
    const tbody = document.querySelector('#solo-table tbody');
    tbody.innerHTML = data.map(row => {
        let sText = row.season || "";
        let bText = row.boss || "";
        if(sText.includes('<br>')) {
            const parts = sText.split('<br>');
            sText = parts[0];
            bText = parts[1] || "";
        }
        
        sText = sText.replace(/시즌\s*/g, '');

        return `
        <tr data-attr="${row.weakness}">
            <td style="font-weight:bold;">${sText}</td>
            <td style="white-space: pre-wrap;">${bText}</td>
            <td class="col-acc acc-kenny">${formatScore(row.kenny)}</td>
            <td class="col-acc acc-kinishi">${formatScore(row.kinishi)}</td>
            <td class="col-acc acc-kini">${formatScore(row.kini)}</td>
            <td class="col-acc acc-kichi">${formatScore(row.kichi)}</td>
            <td class="col-acc acc-kishi">${formatScore(row.kishi)}</td>
            <td class="col-acc acc-kiki">${formatScore(row.kiki)}</td>
            <td class="col-acc acc-kipi">${formatScore(row.kipi)}</td>
            <td>${formatAttr(row.weakness)}</td>
            <td><button class="btn-primary btn-edit" data-id="${row.id}" data-type="solo">수정</button></td>
            <td style="white-space: pre-wrap;">${row.english || ''}</td>
            <td class="note" style="white-space: pre-wrap;">${row.note || ''}</td>
            <td class="col-acc-memo">${formatAccMemos(row)}</td>
            <td style="white-space: pre-wrap;">${row.date || ''}</td>
        </tr>
    `}).join('');
    attachEditEvents(data, editCallback);
}

export function renderCoopTable(data, editCallback) {
    const tbody = document.querySelector('#coop-table tbody');
    tbody.innerHTML = data.map(row => {
        let sText = row.season || "";
        let bText = row.boss || "";
        if(sText.includes('<br>')) {
            const parts = sText.split('<br>');
            sText = parts[0];
            bText = parts[1] || "";
        }
        
        sText = sText.replace(/시즌\s*/g, '');

        return `
        <tr data-attr="${row.weakness}">
            <td style="font-weight:bold;">${sText}</td>
            <td style="white-space: pre-wrap;">${bText}</td>
            <td class="col-acc acc-kenny">${formatScore(row.kenny)}</td>
            <td class="col-acc acc-kinishi">${formatScore(row.kinishi)}</td>
            <td class="col-acc acc-kini">${formatScore(row.kini)}</td>
            <td class="col-acc acc-kichi">${formatScore(row.kichi)}</td>
            <td class="col-acc acc-kishi">${formatScore(row.kishi)}</td>
            <td class="col-acc acc-kiki">${formatScore(row.kiki)}</td>
            <td class="col-acc acc-kipi">${formatScore(row.kipi)}</td>
            <td>${formatAttr(row.weakness)}</td>
            <td><button class="btn-primary btn-edit" data-id="${row.id}" data-type="coop">수정</button></td>
            <td style="white-space: pre-wrap;">${row.deck || ''}</td>
            <td class="note" style="white-space: pre-wrap;">${row.note || ''}</td>
            <td class="col-acc-memo">${formatAccMemos(row)}</td>
            <td style="white-space: pre-wrap;">${row.date || ''}</td>
        </tr>
    `}).join('');
    attachEditEvents(data, editCallback);
}

function attachEditEvents(data, editCallback) {
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const id = e.target.getAttribute('data-id');
            const type = e.target.getAttribute('data-type');
            const rowData = data.find(d => d.id === id);
            editCallback(type, rowData);
        });
    });
}