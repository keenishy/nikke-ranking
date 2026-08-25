export function updateDashboardAndChart(soloData, activeAccounts, chartInstance) {
    let globalMaxScore = 0;
    let globalMaxSeason = "";
    let recentPcts = [];
    
    if (activeAccounts.length === 0) activeAccounts = ['kenny'];
    let dashAcc = activeAccounts[0];

    const chartData = [...soloData].reverse();
    const labels = chartData.map(row => {
        let s = row.season || "";
        if(s.includes('<br>')) s = s.split('<br>')[0];
        return s.replace(/시즌\s*/g, '') || "?";
    });

    soloData.forEach(row => {
        activeAccounts.forEach(acc => {
            const accData = row[acc];
            if (accData && accData[0]) {
                const scoreParts = String(accData[0]).split(/<br\s*\/?>|\n/i);
                let localMax = 0;
                scoreParts.forEach(part => {
                    const scoreStr = part.replace(/,/g, '').replace(/[^0-9]/g, '');
                    const score = parseInt(scoreStr, 10);
                    if (!isNaN(score) && score > localMax) {
                        localMax = score;
                    }
                });

                if (localMax > globalMaxScore) {
                    globalMaxScore = localMax;
                    
                    let s = row.season || "";
                    let b = row.boss || "";
                    if(s.includes('<br>')) {
                        let parts = s.split('<br>');
                        s = parts[0];
                        b = parts[1] || "";
                    }
                    globalMaxSeason = `${s.replace(/시즌\s*/g, '')} ${b}`.trim();
                }
            }
        });

        const dData = row[dashAcc];
        if (dData && dData[1] && recentPcts.length < 5) {
            const pctParts = String(dData[1]).split(/<br\s*\/?>|\n/i);
            let bestPct = 100;
            let found = false;
            pctParts.forEach(part => {
                const pctStr = part.replace('%', '').trim();
                const pct = parseFloat(pctStr);
                if (!isNaN(pct) && pct < bestPct) {
                    bestPct = pct;
                    found = true;
                }
            });
            if (found) recentPcts.push(bestPct);
        }
    });

    document.getElementById('dash-max-score').innerText = globalMaxScore > 0 ? `${(globalMaxScore/100000000).toFixed(0)}억 (${globalMaxSeason})` : "-";
    
    let avgPct = "-";
    if (recentPcts.length > 0) {
        const sum = recentPcts.reduce((a, b) => a + b, 0);
        avgPct = "상위 " + (sum / recentPcts.length).toFixed(2) + "%";
    }
    document.getElementById('dash-avg-pct').innerText = avgPct;

    const accountConfigs = [
        { id: 'kenny', label: '케니', color: '#4dabf7' },
        { id: 'kinishi', label: '키니시', color: '#ff8787' },
        { id: 'kini', label: '키니', color: '#51cf66' },
        { id: 'kichi', label: '키치', color: '#fcc419' },
        { id: 'kishi', label: '키시', color: '#cc5de8' },
        { id: 'kiki', label: '키키', color: '#20c997' },
        { id: 'kipi', label: '키피', color: '#ff922b' }
    ];

    let datasets = [];

    const getBestPct = (accData) => {
        if (!accData || !accData[1]) return null;
        const pctParts = String(accData[1]).split(/<br\s*\/?>|\n/i);
        let bestPct = 100;
        let found = false;
        pctParts.forEach(part => {
            const pctStr = part.replace('%', '').trim();
            const pct = parseFloat(pctStr);
            if (!isNaN(pct) && pct < bestPct) {
                bestPct = pct;
                found = true;
            }
        });
        return found ? bestPct : null;
    };

    activeAccounts.forEach(accId => {
        const accConf = accountConfigs.find(a => a.id === accId);
        if(!accConf) return;

        let dataPoints = chartData.map(row => getBestPct(row[accId]));
        
        if (dataPoints.some(d => d !== null)) {
            datasets.push({
                label: accConf.label + (activeAccounts.length === 1 ? ' 상위 (%)' : ''),
                data: dataPoints,
                borderColor: accConf.color,
                backgroundColor: accConf.color + '33',
                borderWidth: activeAccounts.length === 1 ? 3 : 2,
                pointBackgroundColor: accConf.color,
                fill: activeAccounts.length === 1,
                tension: 0.3,
                spanGaps: true
            });
        }
    });

    if (chartInstance) {
        const isDarkMode = document.body.classList.contains('dark-mode');
        const gridColor = isDarkMode ? '#444' : '#e0e0e0';
        const fontColor = isDarkMode ? '#ccc' : '#666';

        chartInstance.data.labels = labels;
        chartInstance.data.datasets = datasets;
        
        chartInstance.options.scales.x.grid.color = gridColor;
        chartInstance.options.scales.y.grid.color = gridColor;
        chartInstance.options.scales.x.ticks.color = fontColor;
        chartInstance.options.scales.y.ticks.color = fontColor;
        chartInstance.options.plugins.legend.labels.color = fontColor;
        
        chartInstance.update();
    }
}
