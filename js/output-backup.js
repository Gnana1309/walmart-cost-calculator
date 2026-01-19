/**
 * Output Generation Functions for A4 Print Sheet
 */

/**
 * Generate L2 Output Summary
 */
function generateL2Output(l4Data, grandTotal) {
    const materialCost = l4Data.material.total;
    const nonMaterialCost = l4Data.process.total + l4Data.csp.total + l4Data.packaging.total + l4Data.overhead.total;
    const profit = l4Data.profit.total;
    
    const html = `
        <table class="output-table">
            <tr>
                <th>Category</th>
                <th style="text-align: right;">Cost ($)</th>
                <th style="text-align: right;">% of Total</th>
            </tr>
            <tr>
                <td>Material Cost</td>
                <td style="text-align: right;">$${materialCost.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (materialCost/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>Non-Material Cost</td>
                <td style="text-align: right;">$${nonMaterialCost.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (nonMaterialCost/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>Profit</td>
                <td style="text-align: right;">$${profit.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (profit/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td><strong>TOTAL FOB</strong></td>
                <td style="text-align: right;"><strong>$${grandTotal.toFixed(3)}</strong></td>
                <td style="text-align: right;"><strong>100.000%</strong></td>
            </tr>
        </table>
    `;
    
    document.getElementById('l2SummaryOutput').innerHTML = html;
}

/**
 * Generate L3 Output Category Breakdown
 */
function generateL3Output(l4Data, grandTotal) {
    const html = `
        <table class="output-table">
            <tr>
                <th>Category</th>
                <th style="text-align: right;">Cost ($)</th>
                <th style="text-align: right;">% of Total</th>
            </tr>
            <tr>
                <td>Material</td>
                <td style="text-align: right;">$${l4Data.material.total.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (l4Data.material.total/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>Process</td>
                <td style="text-align: right;">$${l4Data.process.total.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (l4Data.process.total/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>CSP (Cut, Sew & Pack)</td>
                <td style="text-align: right;">$${l4Data.csp.total.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (l4Data.csp.total/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>Packaging</td>
                <td style="text-align: right;">$${l4Data.packaging.total.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (l4Data.packaging.total/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>Overhead</td>
                <td style="text-align: right;">$${l4Data.overhead.total.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (l4Data.overhead.total/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td>Profit & Incentives</td>
                <td style="text-align: right;">$${l4Data.profit.total.toFixed(3)}</td>
                <td style="text-align: right;">${grandTotal > 0 ? (l4Data.profit.total/grandTotal*100).toFixed(3) : 0}%</td>
            </tr>
            <tr>
                <td><strong>TOTAL</strong></td>
                <td style="text-align: right;"><strong>$${grandTotal.toFixed(3)}</strong></td>
                <td style="text-align: right;"><strong>100.000%</strong></td>
            </tr>
        </table>
    `;
    
    document.getElementById('l3BreakdownOutput').innerHTML = html;
}

/**
 * Generate L4 Detailed Output
 */
function generateL4Output(l4Data, grandTotal) {
    // Create section-wise summary table
    const sections = [
        { title: 'Material', data: l4Data.material },
        { title: 'Process', data: l4Data.process },
        { title: 'CSP', data: l4Data.csp },
        { title: 'Packaging', data: l4Data.packaging },
        { title: 'Overhead', data: l4Data.overhead },
        { title: 'Profit', data: l4Data.profit }
    ];
    
    let html = '<table class="output-table">';
    html += '<tr><th>Section</th><th>Items</th><th style="text-align: right;">Cost ($)</th><th style="text-align: right;">% of Cost</th></tr>';
    
    sections.forEach(section => {
        const itemCount = section.data.items.length;
        const percent = grandTotal > 0 ? (section.data.total / grandTotal * 100).toFixed(3) : '0.000';
        
        if (itemCount > 0) {
            // Section summary row
            html += `<tr>
                <td style="font-weight: bold; color: #0071ce;">${section.title}</td>
                <td>${itemCount}</td>
                <td style="text-align: right; font-weight: bold;">$${section.data.total.toFixed(3)}</td>
                <td style="text-align: right; font-weight: bold;">${percent}%</td>
            </tr>`;
            
            // Show item details (collapsed)
            section.data.items.forEach(item => {
                html += `<tr style="background: #f9f9f9; font-size: 0.55rem;">
                    <td colspan="2" style="padding-left: 15px;">• ${item.name}</td>
                    <td style="text-align: right;">$${item.cost.toFixed(3)}</td>
                    <td></td>
                </tr>`;
            });
        }
    });
    
    html += `<tr style="background: #e8f4fd;">
        <td colspan="2" style="font-weight: bold;">TOTAL (All Sections)</td>
        <td style="text-align: right; font-weight: bold;">$${grandTotal.toFixed(3)}</td>
        <td style="text-align: right; font-weight: bold;">100.000%</td>
    </tr>`;
    html += '</table>';
    
    document.getElementById('l4DetailsOutput').innerHTML = html;
}

/**
 * Generate Pie Chart for L4 Cost Distribution
 */
function generatePieChart(l4Data, grandTotal) {
    const canvas = document.getElementById('costPieChart');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (grandTotal === 0) {
        ctx.font = '16px Arial';
        ctx.fillStyle = '#999';
        ctx.textAlign = 'center';
        ctx.fillText('No data to display', canvas.width/2, canvas.height/2);
        return;
    }
    
    const data = [
        { label: 'Material', value: l4Data.material.total, color: '#0071ce' },
        { label: 'Process', value: l4Data.process.total, color: '#ffc220' },
        { label: 'CSP', value: l4Data.csp.total, color: '#76b82a' },
        { label: 'Packaging', value: l4Data.packaging.total, color: '#e67e22' },
        { label: 'Overhead', value: l4Data.overhead.total, color: '#9b59b6' },
        { label: 'Profit', value: l4Data.profit.total, color: '#e74c3c' }
    ];
    
    // Filter out zero values
    const filteredData = data.filter(d => d.value > 0);
    
    // Draw pie chart
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 20;
    
    let currentAngle = -Math.PI / 2;
    
    filteredData.forEach(item => {
        const sliceAngle = (item.value / grandTotal) * 2 * Math.PI;
        
        ctx.beginPath();
        ctx.fillStyle = item.color;
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fill();
        
        currentAngle += sliceAngle;
    });
    
    // Generate legend with cost and %
    let legendHTML = '<table style="width: 100%; font-size: 0.6rem; border-collapse: collapse;">';
    filteredData.forEach(item => {
        const percent = (item.value / grandTotal * 100).toFixed(3);
        legendHTML += `
            <tr>
                <td style="padding: 2px;">
                    <div style="width: 12px; height: 12px; background: ${item.color}; display: inline-block; border-radius: 2px; margin-right: 4px;"></div>
                    <span style="font-weight: bold;">${item.label}</span>
                </td>
                <td style="text-align: right; padding: 2px;">$${item.value.toFixed(3)}</td>
                <td style="text-align: right; padding: 2px; font-weight: bold; color: ${item.color};">${percent}%</td>
            </tr>
        `;
    });
    legendHTML += '</table>';
    
    document.getElementById('pieChartLegend').innerHTML = legendHTML;
}
