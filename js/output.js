/**
 * Output Generation Functions for A4 Print Sheet
 */

console.log('output.js is loading...');
window.outputJsLoaded = true;

/**
 * Helper function to adjust percentages to sum to exactly 100%
 */
function adjustPercentages(values, grandTotal) {
    if (grandTotal === 0) return values.map(() => 0);
    
    let percentages = values.map(v => (v / grandTotal) * 100);
    let rounded = percentages.map(p => Math.round(p * 100) / 100);
    let sum = rounded.reduce((a, b) => a + b, 0);
    let diff = Math.round((100 - sum) * 100) / 100;
    
    if (diff !== 0) {
        let maxIndex = percentages.indexOf(Math.max(...percentages));
        rounded[maxIndex] = Math.round((rounded[maxIndex] + diff) * 100) / 100;
    }
    
    return rounded;
}

/**
 * Generate L2 Output Summary
 */
function generateL2Output(l4Data, grandTotal) {
    const materialCost = l4Data.material.total;
    const nonMaterialCost = l4Data.process.total + l4Data.csp.total + l4Data.packaging.total + l4Data.overhead.total;
    const profit = l4Data.profit.total;
    
    const values = [materialCost, nonMaterialCost, profit];
    const percentages = adjustPercentages(values, grandTotal);
    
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
                <td style="text-align: right;">${percentages[0].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>Non-Material Cost</td>
                <td style="text-align: right;">$${nonMaterialCost.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[1].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>Profit</td>
                <td style="text-align: right;">$${profit.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[2].toFixed(2)}%</td>
            </tr>
            <tr>
                <td><strong>TOTAL FOB</strong></td>
                <td style="text-align: right;"><strong>$${grandTotal.toFixed(3)}</strong></td>
                <td style="text-align: right;"><strong>100.00%</strong></td>
            </tr>
        </table>
    `;
    
    document.getElementById('l2SummaryOutput').innerHTML = html;
}

/**
 * Generate L3 Output Category Breakdown
 */
function generateL3Output(l4Data, grandTotal) {
    const values = [
        l4Data.material.total,
        l4Data.process.total,
        l4Data.csp.total,
        l4Data.packaging.total,
        l4Data.overhead.total,
        l4Data.profit.total
    ];
    const percentages = adjustPercentages(values, grandTotal);
    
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
                <td style="text-align: right;">${percentages[0].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>Process</td>
                <td style="text-align: right;">$${l4Data.process.total.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[1].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>CSP (Cut, Sew & Pack)</td>
                <td style="text-align: right;">$${l4Data.csp.total.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[2].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>Packaging</td>
                <td style="text-align: right;">$${l4Data.packaging.total.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[3].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>Overhead</td>
                <td style="text-align: right;">$${l4Data.overhead.total.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[4].toFixed(2)}%</td>
            </tr>
            <tr>
                <td>Profit & Incentives</td>
                <td style="text-align: right;">$${l4Data.profit.total.toFixed(3)}</td>
                <td style="text-align: right;">${percentages[5].toFixed(2)}%</td>
            </tr>
            <tr>
                <td><strong>TOTAL</strong></td>
                <td style="text-align: right;"><strong>$${grandTotal.toFixed(3)}</strong></td>
                <td style="text-align: right;"><strong>100.00%</strong></td>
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
    
    // Split sections into three columns
    const col1Sections = [];
    const col2Sections = [];
    const col3Sections = [];
    
    sections.forEach((section, index) => {
        if (section.data.items.length > 0) {
            if (index % 3 === 0) {
                col1Sections.push(section);
            } else if (index % 3 === 1) {
                col2Sections.push(section);
            } else {
                col3Sections.push(section);
            }
        }
    });
    
    let html = '<div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 3px;">';
    
    // Column 1
    html += '<div>';
    col1Sections.forEach(section => {
        const percent = grandTotal > 0 ? (section.data.total / grandTotal * 100).toFixed(2) : '0.00';
        
        html += `<h4 style="color: #0071ce; margin-top: 1px; margin-bottom: 0px; border-bottom: 1px solid #0071ce; padding-bottom: 0px; font-size: 0.5rem;">
            ${section.title} - $${section.data.total.toFixed(3)} (${percent}%)
        </h4>`;
        
        html += '<table class="output-table" style="font-size: 0.44rem; margin-bottom: 1px;">';
        html += '<tr><th style="padding: 1px;">Item Name</th><th style="text-align: right; padding: 1px;">Cost ($)</th><th style="text-align: right; padding: 1px;">%</th></tr>';
        
        section.data.items.forEach(item => {
            const itemPercent = grandTotal > 0 ? (item.cost / grandTotal * 100).toFixed(2) : '0.00';
            html += `<tr>
                <td style="padding: 1px 2px;">${item.name}</td>
                <td style="text-align: right; padding: 1px 2px;">$${item.cost.toFixed(3)}</td>
                <td style="text-align: right; padding: 1px 2px;">${itemPercent}%</td>
            </tr>`;
        });
        
        html += `<tr style="background: #e8f4fd; font-weight: bold;">
            <td style="padding: 2px;">TOTAL</td>
            <td style="text-align: right; padding: 2px;">$${section.data.total.toFixed(3)}</td>
            <td style="text-align: right; padding: 2px;">${percent}%</td>
        </tr>`;
        html += '</table>';
    });
    html += '</div>';
    
    // Column 2
    html += '<div>';
    col2Sections.forEach(section => {
        const percent = grandTotal > 0 ? (section.data.total / grandTotal * 100).toFixed(2) : '0.00';
        
        html += `<h4 style="color: #0071ce; margin-top: 1px; margin-bottom: 0px; border-bottom: 1px solid #0071ce; padding-bottom: 0px; font-size: 0.5rem;">
            ${section.title} - $${section.data.total.toFixed(3)} (${percent}%)
        </h4>`;
        
        html += '<table class="output-table" style="font-size: 0.44rem; margin-bottom: 1px;">';
        html += '<tr><th style="padding: 1px;">Item Name</th><th style="text-align: right; padding: 1px;">Cost ($)</th><th style="text-align: right; padding: 1px;">%</th></tr>';
        
        section.data.items.forEach(item => {
            const itemPercent = grandTotal > 0 ? (item.cost / grandTotal * 100).toFixed(2) : '0.00';
            html += `<tr>
                <td style="padding: 1px 2px;">${item.name}</td>
                <td style="text-align: right; padding: 1px 2px;">$${item.cost.toFixed(3)}</td>
                <td style="text-align: right; padding: 1px 2px;">${itemPercent}%</td>
            </tr>`;
        });
        
        html += `<tr style="background: #e8f4fd; font-weight: bold;">
            <td style="padding: 2px;">TOTAL</td>
            <td style="text-align: right; padding: 2px;">$${section.data.total.toFixed(3)}</td>
            <td style="text-align: right; padding: 2px;">${percent}%</td>
        </tr>`;
        html += '</table>';
    });
    html += '</div>';
    
    // Column 3
    html += '<div>';
    col3Sections.forEach(section => {
        const percent = grandTotal > 0 ? (section.data.total / grandTotal * 100).toFixed(2) : '0.00';
        
        html += `<h4 style="color: #0071ce; margin-top: 1px; margin-bottom: 0px; border-bottom: 1px solid #0071ce; padding-bottom: 0px; font-size: 0.5rem;">
            ${section.title} - $${section.data.total.toFixed(3)} (${percent}%)
        </h4>`;
        
        html += '<table class="output-table" style="font-size: 0.44rem; margin-bottom: 1px;">';
        html += '<tr><th style="padding: 1px;">Item Name</th><th style="text-align: right; padding: 1px;">Cost ($)</th><th style="text-align: right; padding: 1px;">%</th></tr>';
        
        section.data.items.forEach(item => {
            const itemPercent = grandTotal > 0 ? (item.cost / grandTotal * 100).toFixed(2) : '0.00';
            html += `<tr>
                <td style="padding: 1px 2px;">${item.name}</td>
                <td style="text-align: right; padding: 1px 2px;">$${item.cost.toFixed(3)}</td>
                <td style="text-align: right; padding: 1px 2px;">${itemPercent}%</td>
            </tr>`;
        });
        
        html += `<tr style="background: #e8f4fd; font-weight: bold;">
            <td style="padding: 2px;">TOTAL</td>
            <td style="text-align: right; padding: 2px;">$${section.data.total.toFixed(3)}</td>
            <td style="text-align: right; padding: 2px;">${percent}%</td>
        </tr>`;
        html += '</table>';
    });
    html += '</div>';
    html += '</div>';
    
    // Grand total summary
    html += '<table class="output-table" style="margin-top: 15px;">';
    html += '<tr><th>Section</th><th style="text-align: right;">Cost ($)</th><th style="text-align: right;">% of Total</th></tr>';
    sections.forEach(section => {
        if (section.data.items.length > 0) {
            const percent = grandTotal > 0 ? (section.data.total / grandTotal * 100).toFixed(2) : '0.00';
            html += `<tr>
                <td>${section.title}</td>
                <td style="text-align: right;">$${section.data.total.toFixed(3)}</td>
                <td style="text-align: right;">${percent}%</td>
            </tr>`;
        }
    });
    
    html += `<tr style="background: #e8f4fd;">
        <td style="font-weight: bold;">TOTAL (All Sections)</td>
        <td style="text-align: right; font-weight: bold;">$${grandTotal.toFixed(3)}</td>
        <td style="text-align: right; font-weight: bold;">100.000%</td>
        <td style="text-align: right; font-weight: bold;"></td>
    </tr>`;
    html += '</table>';
    
    document.getElementById('l4DetailsOutput').innerHTML = html;
}

/**
 * Generate Pie Chart for L4 Cost Distribution
 */
function generatePieChart(l4Data, grandTotal) {
    const canvas = document.getElementById('costPieChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawPieChartOnCanvas(ctx, canvas, l4Data, grandTotal);
}

function drawPieChartOnCanvas(ctx, canvas, l4Data, grandTotal) {
    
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
    const radius = Math.min(centerX, centerY) - 53; // Reduced by 10% for more label space
    
    let currentAngle = -Math.PI / 2;
    
    filteredData.forEach(item => {
        const sliceAngle = (item.value / grandTotal) * 2 * Math.PI;
        
        // Draw slice
        ctx.beginPath();
        ctx.fillStyle = item.color;
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fill();
        
        // Add white border between slices
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        currentAngle += sliceAngle;
    });
    
    // Calculate label positions first to avoid overlaps
    const labelPositions = [];
    currentAngle = -Math.PI / 2;
    
    filteredData.forEach((item, index) => {
        const sliceAngle = (item.value / grandTotal) * 2 * Math.PI;
        const middleAngle = currentAngle + sliceAngle / 2;
        const percent = (item.value / grandTotal * 100).toFixed(1);
        
        // Position for line start (edge of pie)
        const lineStartRadius = radius;
        const lineStartX = centerX + Math.cos(middleAngle) * lineStartRadius;
        const lineStartY = centerY + Math.sin(middleAngle) * lineStartRadius;
        
        // Determine side
        const isRightSide = Math.cos(middleAngle) > 0;
        
        // Position for label - extend further out
        const labelDistance = radius + 40;
        let labelX = centerX + Math.cos(middleAngle) * labelDistance;
        let labelY = centerY + Math.sin(middleAngle) * labelDistance;
        
        // Special adjustment for Packaging label - move it more to the right
        if (item.label === 'Packaging') {
            labelX += 15; // Move 15px to the right
        }
        
        // Keep labels within bounds with margin
        const margin = 60;
        if (!isRightSide && labelX < margin) {
            labelX = margin;
        }
        if (isRightSide && labelX > canvas.width - margin) {
            labelX = canvas.width - margin;
        }
        if (labelY < 20) {
            labelY = 20;
        }
        if (labelY > canvas.height - 20) {
            labelY = canvas.height - 20;
        }
        
        labelPositions.push({
            item,
            lineStartX,
            lineStartY,
            labelX,
            labelY,
            isRightSide,
            percent
        });
        
        currentAngle += sliceAngle;
    });
    
    // Draw labels with leader lines
    labelPositions.forEach(pos => {
        const { item, lineStartX, lineStartY, labelX, labelY, isRightSide, percent } = pos;
        
        // Draw leader line
        ctx.beginPath();
        ctx.strokeStyle = item.color;
        ctx.lineWidth = 1.5;
        ctx.moveTo(lineStartX, lineStartY);
        ctx.lineTo(labelX, labelY);
        
        // Draw horizontal extension
        const extensionX = labelX + (isRightSide ? 20 : -20);
        ctx.lineTo(extensionX, labelY);
        ctx.stroke();
        
        // Draw label text
        ctx.fillStyle = '#333';
        ctx.font = 'bold 9px Arial';
        ctx.textAlign = isRightSide ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        
        const labelTextX = extensionX + (isRightSide ? 4 : -4);
        
        // Draw category name
        ctx.fillText(item.label, labelTextX, labelY - 9);
        
        // Draw dollar amount
        ctx.font = '8px Arial';
        ctx.fillStyle = '#666';
        ctx.fillText(`$${item.value.toFixed(2)}`, labelTextX, labelY);
        
        // Draw percentage
        ctx.font = 'bold 8px Arial';
        ctx.fillStyle = item.color;
        ctx.fillText(`${percent}%`, labelTextX, labelY + 9);
    });
    
    // Generate legend with cost and %
    let legendHTML = '<table style="width: 100%; font-size: 0.5rem; border-collapse: collapse;">';
    filteredData.forEach(item => {
        const percent = (item.value / grandTotal * 100).toFixed(3);
        legendHTML += `
            <tr>
                <td style="padding: 1px;">
                    <div style="width: 10px; height: 10px; background: ${item.color}; display: inline-block; border-radius: 2px; margin-right: 3px;"></div>
                    <span style="font-weight: bold;">${item.label}</span>
                </td>
                <td style="text-align: right; padding: 1px;">$${item.value.toFixed(3)}</td>
                <td style="text-align: right; padding: 1px; font-weight: bold; color: ${item.color};">${percent}%</td>
            </tr>
        `;
    });
    legendHTML += '</table>';
    
    document.getElementById('pieChartLegend').innerHTML = legendHTML;
}

console.log('output.js fully loaded!');
console.log('generateL2Output:', typeof generateL2Output);
console.log('generateL3Output:', typeof generateL3Output);
console.log('generateL4Output:', typeof generateL4Output);
console.log('generatePieChart:', typeof generatePieChart);