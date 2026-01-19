/**
 * Export Functions for L4 Costing Calculator
 * Supports PDF, Excel, and PowerPoint exports
 */

/**
 * Preview the calculator in a new window
 */
function previewCalculator() {
    const printWindow = window.open('', '_blank');
    const content = document.querySelector('.container').cloneNode(true);
    
    // Remove buttons from preview
    const buttons = content.querySelectorAll('button');
    buttons.forEach(btn => btn.remove());
    
    // Remove header actions
    const headerActions = content.querySelector('.header-actions');
    if (headerActions) headerActions.remove();
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Cost Calculator Preview</title>
            <link rel="stylesheet" href="css/app.css">
            <style>
                body { padding: 20px; }
                @media print {
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            ${content.innerHTML}
        </body>
        </html>
    `);
    printWindow.document.close();
}

/**
 * Print the calculator
 */
function printCalculator() {
    window.print();
}

/**
 * Export to PDF
 */
async function exportToPDF() {
    const results = calculator.getResults();
    if (!results) {
        alert('⚠️ Please calculate first!');
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Title
        doc.setFontSize(20);
        doc.setTextColor(0, 113, 206);
        doc.text('L4 Costing Calculator Report', 105, 20, { align: 'center' });
        
        // Date
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 105, 28, { align: 'center' });
        
        let yPos = 40;
        
        // L2 Summary
        doc.setFontSize(14);
        doc.setTextColor(0, 113, 206);
        doc.text('L2 - Cost Summary', 20, yPos);
        yPos += 10;
        
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.text(`Material Cost: $${results.l2.materialCost.toFixed(4)}`, 25, yPos);
        yPos += 6;
        doc.text(`Non-Material Cost: $${results.l2.nonMaterialCost.toFixed(4)}`, 25, yPos);
        yPos += 6;
        doc.text(`Profit: $${results.l2.profit.toFixed(4)}`, 25, yPos);
        yPos += 6;
        doc.setFont(undefined, 'bold');
        doc.text(`TOTAL FOB: $${results.l2.total.toFixed(4)}`, 25, yPos);
        doc.setFont(undefined, 'normal');
        yPos += 12;
        
        // L3 Breakdown
        doc.setFontSize(14);
        doc.setTextColor(0, 113, 206);
        doc.text('L3 - Category Breakdown', 20, yPos);
        yPos += 10;
        
        doc.setFontSize(10);
        doc.setTextColor(0);
        const categories = [
            ['Material', results.l3.material, results.l3.materialPercent],
            ['Manufacturing', results.l3.manufacturing, results.l3.manufacturingPercent],
            ['Finishing', results.l3.finishing, results.l3.finishingPercent],
            ['Packaging', results.l3.packaging, results.l3.packagingPercent],
            ['Overhead', results.l3.overhead, results.l3.overheadPercent],
            ['Profit', results.l3.profit, results.l3.profitPercent]
        ];
        
        categories.forEach(([name, value, percent]) => {
            doc.text(`${name}: $${value.toFixed(4)} (${percent.toFixed(1)}%)`, 25, yPos);
            yPos += 6;
        });
        
        yPos += 6;
        
        // Variance
        doc.setFontSize(14);
        doc.setTextColor(0, 113, 206);
        doc.text('Variance Analysis', 20, yPos);
        yPos += 10;
        
        doc.setFontSize(10);
        doc.setTextColor(0);
        doc.text(`FOB Quoted: $${results.fobQuoted.toFixed(2)}`, 25, yPos);
        yPos += 6;
        doc.text(`FOB Calculated: $${results.totalFOB.toFixed(4)}`, 25, yPos);
        yPos += 6;
        
        const varianceColor = results.variance < 0 ? [39, 174, 96] : [231, 76, 60];
        doc.setTextColor(...varianceColor);
        doc.text(`Variance: $${results.variance.toFixed(4)} (${results.variancePercent.toFixed(2)}%)`, 25, yPos);
        
        // Save
        doc.save('L4_Costing_Report.pdf');
        
        showNotification('✅ PDF exported successfully!');
    } catch (error) {
        console.error('PDF export error:', error);
        alert('❌ Error exporting PDF: ' + error.message);
    }
}

/**
 * Export to Excel
 */
function exportToExcel() {
    const results = calculator.getResults();
    const inputData = calculator.data;
    
    if (!results) {
        alert('⚠️ Please calculate first!');
        return;
    }

    try {
        const wb = XLSX.utils.book_new();
        
        // Summary Sheet
        const summaryData = [
            ['L4 COSTING CALCULATOR REPORT'],
            ['Generated:', new Date().toLocaleString()],
            [],
            ['L2 - COST SUMMARY'],
            ['Material Cost', results.l2.materialCost],
            ['Non-Material Cost', results.l2.nonMaterialCost],
            ['Profit', results.l2.profit],
            ['TOTAL FOB', results.l2.total],
            [],
            ['L3 - CATEGORY BREAKDOWN'],
            ['Category', 'Cost (USD)', '% of Total'],
            ['Material', results.l3.material, results.l3.materialPercent / 100],
            ['Manufacturing', results.l3.manufacturing, results.l3.manufacturingPercent / 100],
            ['Finishing', results.l3.finishing, results.l3.finishingPercent / 100],
            ['Packaging', results.l3.packaging, results.l3.packagingPercent / 100],
            ['Overhead', results.l3.overhead, results.l3.overheadPercent / 100],
            ['Profit', results.l3.profit, results.l3.profitPercent / 100],
            [],
            ['VARIANCE ANALYSIS'],
            ['FOB Quoted', results.fobQuoted],
            ['FOB Calculated', results.totalFOB],
            ['Variance ($)', results.variance],
            ['Variance (%)', results.variancePercent / 100]
        ];
        
        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
        
        // Format currency columns
        const range = XLSX.utils.decode_range(summarySheet['!ref']);
        for (let row = range.s.r; row <= range.e.r; row++) {
            const cell = summarySheet[XLSX.utils.encode_cell({r: row, c: 1})];
            if (cell && typeof cell.v === 'number') {
                cell.z = '$#,##0.0000';
            }
        }
        
        XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');
        
        // L4 Details Sheet
        const l4Data = [
            ['L4 DETAILED BREAKDOWN'],
            [],
            ['MATERIAL COSTS'],
            ['Item', 'Cost (USD)']
        ];
        
        results.l4.material.items.forEach(item => {
            l4Data.push([item.name, item.costUSD]);
        });
        l4Data.push(['Wastage', results.l4.material.wastage.costUSD]);
        l4Data.push(['TOTAL MATERIAL', results.l4.material.totalUSD]);
        l4Data.push([]);
        
        l4Data.push(['MANUFACTURING COSTS']);
        l4Data.push(['Process', 'Cost (USD)']);
        results.l4.manufacturing.items.forEach(item => {
            l4Data.push([item.name, item.costUSD]);
        });
        l4Data.push(['TOTAL MANUFACTURING', results.l4.manufacturing.totalUSD]);
        l4Data.push([]);
        
        l4Data.push(['FINISHING COSTS']);
        l4Data.push(['Process', 'Cost (USD)']);
        results.l4.finishing.items.forEach(item => {
            l4Data.push([item.name, item.costUSD]);
        });
        l4Data.push(['TOTAL FINISHING', results.l4.finishing.totalUSD]);
        
        const l4Sheet = XLSX.utils.aoa_to_sheet(l4Data);
        XLSX.utils.book_append_sheet(wb, l4Sheet, 'L4 Details');
        
        // Write file
        XLSX.writeFile(wb, 'L4_Costing_Report.xlsx');
        
        showNotification('✅ Excel file exported successfully!');
    } catch (error) {
        console.error('Excel export error:', error);
        alert('❌ Error exporting Excel: ' + error.message);
    }
}

/**
 * Export to PowerPoint
 */
function exportToPPT() {
    const results = calculator.getResults();
    
    if (!results) {
        alert('⚠️ Please calculate first!');
        return;
    }

    try {
        const pres = new PptxGenJS();
        pres.layout = 'LAYOUT_WIDE';
        pres.author = 'L4 Costing Calculator';
        pres.title = 'Cost Analysis Report';
        
        // Slide 1: Title
        const slide1 = pres.addSlide();
        slide1.background = { color: '0071CE' };
        slide1.addText('L4 Costing Calculator', {
            x: 0.5,
            y: 2.0,
            w: 9,
            h: 1.5,
            fontSize: 44,
            bold: true,
            color: 'FFFFFF',
            align: 'center'
        });
        slide1.addText('Product Cost Analysis Report', {
            x: 0.5,
            y: 3.5,
            w: 9,
            h: 0.5,
            fontSize: 24,
            color: 'FFC220',
            align: 'center'
        });
        slide1.addText(`Generated: ${new Date().toLocaleDateString()}`, {
            x: 0.5,
            y: 4.5,
            w: 9,
            h: 0.3,
            fontSize: 14,
            color: 'FFFFFF',
            align: 'center'
        });
        
        // Slide 2: L2 Summary
        const slide2 = pres.addSlide();
        slide2.addText('L2 - Cost Summary', {
            x: 0.5,
            y: 0.5,
            w: 9,
            h: 0.5,
            fontSize: 32,
            bold: true,
            color: '0071CE'
        });
        
        const l2Rows = [
            ['Category', 'Amount'],
            ['Material Cost', `$${results.l2.materialCost.toFixed(4)}`],
            ['Non-Material Cost', `$${results.l2.nonMaterialCost.toFixed(4)}`],
            ['Profit', `$${results.l2.profit.toFixed(4)}`],
            ['TOTAL FOB', `$${results.l2.total.toFixed(4)}`]
        ];
        
        slide2.addTable(l2Rows, {
            x: 1.5,
            y: 1.5,
            w: 7,
            h: 3,
            fontSize: 18,
            border: { pt: 1, color: '0071CE' },
            fill: { color: 'F5F5F5' },
            color: '2C3E50'
        });
        
        // Slide 3: L3 Breakdown
        const slide3 = pres.addSlide();
        slide3.addText('L3 - Category Breakdown', {
            x: 0.5,
            y: 0.5,
            w: 9,
            h: 0.5,
            fontSize: 32,
            bold: true,
            color: '0071CE'
        });
        
        const l3Rows = [
            ['Category', 'Cost (USD)', '% of Total'],
            ['Material', `$${results.l3.material.toFixed(4)}`, `${results.l3.materialPercent.toFixed(1)}%`],
            ['Manufacturing', `$${results.l3.manufacturing.toFixed(4)}`, `${results.l3.manufacturingPercent.toFixed(1)}%`],
            ['Finishing', `$${results.l3.finishing.toFixed(4)}`, `${results.l3.finishingPercent.toFixed(1)}%`],
            ['Packaging', `$${results.l3.packaging.toFixed(4)}`, `${results.l3.packagingPercent.toFixed(1)}%`],
            ['Overhead', `$${results.l3.overhead.toFixed(4)}`, `${results.l3.overheadPercent.toFixed(1)}%`],
            ['Profit', `$${results.l3.profit.toFixed(4)}`, `${results.l3.profitPercent.toFixed(1)}%`]
        ];
        
        slide3.addTable(l3Rows, {
            x: 0.5,
            y: 1.5,
            w: 9,
            h: 3.5,
            fontSize: 16,
            border: { pt: 1, color: '0071CE' },
            fill: { color: 'F5F5F5' },
            color: '2C3E50'
        });
        
        // Slide 4: Variance
        const slide4 = pres.addSlide();
        slide4.addText('Variance Analysis', {
            x: 0.5,
            y: 0.5,
            w: 9,
            h: 0.5,
            fontSize: 32,
            bold: true,
            color: '0071CE'
        });
        
        const varianceRows = [
            ['Metric', 'Value'],
            ['FOB Quoted', `$${results.fobQuoted.toFixed(2)}`],
            ['FOB Calculated', `$${results.totalFOB.toFixed(4)}`],
            ['Variance ($)', `$${results.variance.toFixed(4)}`],
            ['Variance (%)', `${results.variancePercent.toFixed(2)}%`]
        ];
        
        slide4.addTable(varianceRows, {
            x: 2,
            y: 1.5,
            w: 6,
            h: 2.5,
            fontSize: 18,
            border: { pt: 1, color: '0071CE' },
            fill: { color: 'F5F5F5' },
            color: '2C3E50'
        });
        
        // Save
        pres.writeFile({ fileName: 'L4_Costing_Report.pptx' });
        
        showNotification('✅ PowerPoint exported successfully!');
    } catch (error) {
        console.error('PPT export error:', error);
        alert('❌ Error exporting PowerPoint: ' + error.message);
    }
}

/**
 * Show notification toast
 */
function showNotification(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        background: #27ae60;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        font-weight: 600;
        z-index: 9999;
        animation: slideIn 0.3s ease;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(400px); opacity: 0; }
    }
`;
document.head.appendChild(style);
