export function updateDashboardAndChart(soloData, selectedAcc, chartInstance) {
    let globalMaxScore = 0;
    let globalMaxSeason = "";
    let recentPcts = [];
    
    // 대시보드 요약을 위한 기준 계정 (전체일 경우 케니 기준)
    let dashAcc = selectedAcc === 'all' ? 'kenny' : selectedAcc;

    // 그래프는 과거부터 최신순으로 그리기 위해 배열을 뒤집습니다.
    const chartData = [...soloData].reverse();
    
    const labels = chartData.map(row => row.season ? row.season.split('<br>')[0] : "시즌?");

    // 최고 딜량 및 평균 퍼센트 계산
    soloData.forEach(row => {
        const accountsToScan = selectedAcc === 'all' ? ['kenny', 'kinishi', 'kini', 'kichi', 'kishi', 'kiki', 'kipi'] : [selectedAcc];
        
        accountsToScan.forEach(acc => {
            const accData = row[acc];
            if (accData && accData[0]) {
                // <br> 태그로 묶인 여러 딜량이 있을 경우 분리해서 가장 높은 값을 찾음 (버그 수정)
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
                    globalMaxSeason = row.season ? row.season.replace(/<br\s*\/?>/gi, ' ') : "";
                }
            }
        });

        const dData = row[dashAcc];
        if (dData && dData[1] && recentPcts.length < 5) {
            // 퍼센트도 <br>로 묶인 경우 가장 좋은 기록(가장 낮은 숫자) 추출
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

    // 그래프 데이터셋 구성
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

    // 공통 파싱 함수: <br>로 나뉜 퍼센트 중 최고기록(최솟값) 추출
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

    if (selectedAcc === 'all') {
        accountConfigs.forEach(acc => {
            let dataPoints = chartData.map(row => getBestPct(row[acc.id]));
            
            if (dataPoints.some(d => d !== null)) {
                datasets.push({
                    label: acc.label,
                    data: dataPoints,
                    borderColor: acc.color,
                    backgroundColor: acc.color + '33',
                    borderWidth: 2,
                    pointBackgroundColor: acc.color,
                    fill: false,
                    tension: 0.3,
                    spanGaps: true
                });
            }
        });
    } else {
        const acc = accountConfigs.find(a => a.id === selectedAcc) || accountConfigs[0];
        let dataPoints = chartData.map(row => getBestPct(row[acc.id]));

        datasets.push({
            label: acc.label + ' 상위 (%)',
            data: dataPoints,
            borderColor: acc.color,
            backgroundColor: acc.color + '33',
            borderWidth: 3,
            pointBackgroundColor: acc.color,
            fill: true,
            tension: 0.3,
            spanGaps: true
        });
    }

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
