function formatScore(arr) {
    if(!arr || arr.length < 2) return "-";
    return `<span class="score">${arr[0]}</span><span class="percent">${arr[1]}</span>`;
}

export function renderSoloTable(data, editCallback) {
    const tbody = document.querySelector('#solo-table tbody');
    tbody.innerHTML = data.map(row => `
        <tr data-attr="${row.weakness}">
            <td>${row.season}</td>
            <td class="col-acc acc-kenny">${formatScore(row.kenny)}</td>
            <td class="col-acc acc-kinishi">${formatScore(row.kinishi)}</td>
            <td class="col-acc acc-kini">${formatScore(row.kini)}</td>
            <td class="col-acc acc-kichi">${formatScore(row.kichi)}</td>
            <td class="col-acc acc-kishi">${formatScore(row.kishi)}</td>
            <td class="col-acc acc-kiki">${formatScore(row.kiki)}</td>
            <td class="col-acc acc-kipi">${formatScore(row.kipi)}</td>
            <td class="attr-${row.weakness}">${row.weakness}</td>
            <td>${row.english}</td>
            <td>${row.date}</td>
            <td class="note">${row.note}</td>
            <td><button class="btn-primary btn-edit" data-id="${row.id}" data-type="solo">수정</button></td>
        </tr>
    `).join('');
    attachEditEvents(data, editCallback);
}

export function renderCoopTable(data, editCallback) {
    const tbody = document.querySelector('#coop-table tbody');
    tbody.innerHTML = data.map(row => `
        <tr data-attr="${row.weakness}">
            <td>${row.boss}</td>
            <td class="col-acc acc-kenny">${formatScore(row.kenny)}</td>
            <td class="col-acc acc-kinishi">${formatScore(row.kinishi)}</td>
            <td class="col-acc acc-kini">${formatScore(row.kini)}</td>
            <td class="col-acc acc-kichi">${formatScore(row.kichi)}</td>
            <td class="col-acc acc-kishi">${formatScore(row.kishi)}</td>
            <td class="col-acc acc-kiki">${formatScore(row.kiki)}</td>
            <td class="col-acc acc-kipi">${formatScore(row.kipi)}</td>
            <td class="attr-${row.weakness}">${row.weakness}</td>
            <td>${row.date}</td>
            <td>${row.deck || ''}</td>
            <td class="note">${row.note}</td>
            <td><button class="btn-primary btn-edit" data-id="${row.id}" data-type="coop">수정</button></td>
        </tr>
    `).join('');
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
