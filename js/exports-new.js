/**
 * Export Functions for PDF, Excel, and PowerPoint
 */

/**
 * Export to PDF using html2canvas and jsPDF
 */
async function exportToPDF() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        // Generate output first
        const { l4Data, grandTotal } = window.calculatedData;
        updateProgramDetails();
        updateOutputDateTime();
        generateL2Output(l4Data, grandTotal);
        generateL3Output(l4Data, grandTotal);
        generateL4Output(l4Data, grandTotal);
        generatePieChart(l4Data, grandTotal);
        
        // Show output panel temporarily
        const outputPanel = document.getElementById('outputPanel');
        outputPanel.style.display = 'block';
        
        const a4Sheet = document.querySelector('.a4-sheet');
        
        // Capture as canvas
        const canvas = await html2canvas(a4Sheet, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        // Convert to PDF
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = 210; // A4 width in mm
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
        
        // Get program name for filename
        const programName = document.getElementById('programDescription')?.value || 'Cost_Analysis';
        const filename = `${programName.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
        
        pdf.save(filename);
        
        // Hide output panel again
        outputPanel.style.display = 'none';
        
        console.log('✅ PDF exported successfully!');
        
    } catch (error) {
        console.error('Error exporting PDF:', error);
        alert('Error exporting PDF. Please try again.');
    }
}

/**
 * Export to Excel with workable data and formulas
 */
function exportToExcel() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        const { l4Data, grandTotal } = window.calculatedData;
        
        // Get program details
        const retailMarket = document.getElementById('retailMarket')?.value || '';
        const deptNumber = document.getElementById('deptNumber')?.value || '';
        const deptName = document.getElementById('deptName')?.value || '';
        const country = document.getElementById('countryOfOrigin')?.value || '';
        const supplier = document.getElementById('supplierName')?.value || '';
        const program = document.getElementById('programDescription')?.value || 'Cost Analysis';
        const dimension = document.getElementById('productDimension')?.value || '';
        const gsm = parseFloat(document.getElementById('gsm')?.value) || 0;
        const ppw = parseFloat(document.getElementById('ppw')?.value) || 0;
        const currencyFrom = document.getElementById('fromCurrency')?.value || '';
        const currencyTo = document.getElementById('toCurrency')?.value || '';
        const exchangeRate = parseFloat(document.getElementById('exchangeRate')?.value) || 1;
        const fobQuoted = parseFloat(document.getElementById('fobQuoted')?.value) || 0;
        
        // Create workbook
        const wb = XLSX.utils.book_new();
        
        // Single comprehensive sheet with all data
        const sheetData = [
            ['WALMART COST ANALYSIS REPORT'],
            ['Generated:', new Date().toLocaleString()],
            [],
            ['PROGRAM DETAILS'],
            ['Retail Market:', retailMarket],
            ['Department:', `${deptNumber} - ${deptName}`],
            ['Country of Origin:', country],
            ['Supplier Name:', supplier],
            ['Program Description:', program],
            ['Product Size:', dimension],
            ['GSM:', gsm],
            ['PPW (grams):', ppw],
            ['Currency Conversion:', `${currencyFrom} → ${currencyTo}`],
            ['Exchange Rate:', exchangeRate],
            ['FOB Quoted:', `$${fobQuoted.toFixed(3)}`],
            [],
            ['L2 - COST SUMMARY'],
            ['Category', 'Cost ($)', '% of Total'],
        ];
        
        const materialCost = l4Data.material.total;
        const nonMaterialCost = l4Data.process.total + l4Data.csp.total + l4Data.packaging.total + l4Data.overhead.total;
        const profit = l4Data.profit.total;
        
        const l2StartRow = sheetData.length + 1;
        sheetData.push(
            ['Material Cost', materialCost, { f: `B${l2StartRow}/B${l2StartRow+3}*100` }],
            ['Non-Material Cost', nonMaterialCost, { f: `B${l2StartRow+1}/B${l2StartRow+3}*100` }],
            ['Profit', profit, { f: `B${l2StartRow+2}/B${l2StartRow+3}*100` }],
            ['TOTAL FOB', { f: `SUM(B${l2StartRow}:B${l2StartRow+2})` }, 100]
        );
        
        sheetData.push(
            [],
            ['L3 - CATEGORY BREAKDOWN'],
            ['Category', 'Cost ($)', '% of Total']
        );
        
        const l3StartRow = sheetData.length + 1;
        const l3Categories = [
            ['Material', l4Data.material.total],
            ['Process', l4Data.process.total],
            ['CSP', l4Data.csp.total],
            ['Packaging', l4Data.packaging.total],
            ['Overhead', l4Data.overhead.total],
            ['Profit', l4Data.profit.total]
        ];
        
        l3Categories.forEach((cat, idx) => {
            const row = l3StartRow + idx;
            sheetData.push([
                cat[0],
                cat[1],
                { f: `B${row}/B${l3StartRow+6}*100` }
            ]);
        });
        
        sheetData.push(
            ['TOTAL', { f: `SUM(B${l3StartRow}:B${l3StartRow+5})` }, 100]
        );
        
        sheetData.push(
            [],
            ['L4 - DETAILED BREAKDOWN'],
            []
        );
        
        // Add all L4 sections
        const sections = [
            { title: 'MATERIAL', data: l4Data.material },
            { title: 'PROCESS', data: l4Data.process },
            { title: 'CSP', data: l4Data.csp },
            { title: 'PACKAGING', data: l4Data.packaging },
            { title: 'OVERHEAD', data: l4Data.overhead },
            { title: 'PROFIT & INCENTIVES', data: l4Data.profit }
        ];
        
        sections.forEach(section => {
            if (section.data.items.length > 0) {
                sheetData.push([section.title]);
                sheetData.push(['Item Name', 'Cost ($)', '% of Total']);
                
                const sectionStartRow = sheetData.length + 1;
                section.data.items.forEach(item => {
                    const row = sheetData.length + 1;
                    sheetData.push([
                        item.name,
                        item.cost,
                        { f: `B${row}/$B$${l2StartRow+3}*100` } // % of grand total
                    ]);
                });
                
                const sectionEndRow = sheetData.length;
                sheetData.push([
                    'SUBTOTAL',
                    { f: `SUM(B${sectionStartRow}:B${sectionEndRow})` },
                    { f: `B${sheetData.length+1}/$B$${l2StartRow+3}*100` }
                ]);
                sheetData.push([]);
            }
        });
        
        // Create worksheet
        const ws = XLSX.utils.aoa_to_sheet(sheetData);
        
        // Set column widths
        ws['!cols'] = [
            { wch: 30 }, // Column A: Labels
            { wch: 15 }, // Column B: Values
            { wch: 12 }  // Column C: Percentages
        ];
        
        // Add worksheet to workbook
        XLSX.utils.book_append_sheet(wb, ws, 'Cost Analysis');
        
        // Generate filename
        const filename = `${program.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.xlsx`;
        
        // Export
        XLSX.writeFile(wb, filename);
        
        console.log('✅ Excel exported successfully with formulas!');
        
    } catch (error) {
        console.error('Error exporting Excel:', error);
        alert('Error exporting Excel. Please try again.');
    }
}

/**
 * Export to PowerPoint (single slide with image)
 */
async function exportToPowerPoint() {
    if (!window.calculatedData) {
        alert('Please calculate first!');
        return;
    }
    
    try {
        // Generate output first
        const { l4Data, grandTotal } = window.calculatedData;
        updateProgramDetails();
        updateOutputDateTime();
        generateL2Output(l4Data, grandTotal);
        generateL3Output(l4Data, grandTotal);
        generateL4Output(l4Data, grandTotal);
        generatePieChart(l4Data, grandTotal);
        
        // Show output panel temporarily
        const outputPanel = document.getElementById('outputPanel');
        outputPanel.style.display = 'block';
        
        const a4Sheet = document.querySelector('.a4-sheet');
        
        // Capture as canvas
        const canvas = await html2canvas(a4Sheet, {
            scale: 2,
            useCORS: true,
            logging: false,
            backgroundColor: '#ffffff'
        });
        
        // Convert to base64
        const imgData = canvas.toDataURL('image/png');
        
        // Get program name
        const program = document.getElementById('programDescription')?.value || 'Cost Analysis';
        
        // Create presentation
        const pptx = new PptxGenJS();
        pptx.layout = 'LAYOUT_WIDE'; // 16:9 format
        
        // Check if content is too tall (A4 height vs available slide height)
        const canvasAspect = canvas.height / canvas.width;
        const a4Aspect = 297 / 210; // A4 aspect ratio
        
        // Calculate how many items in L4 to determine if we need 2 slides
        const totalL4Items = Object.values(l4Data).reduce((sum, section) => sum + section.items.length, 0);
        
        // If more than 20 L4 items or canvas is very tall, split into 2 slides
        if (totalL4Items > 20 || canvasAspect > 1.6) {
            // SLIDE 1: Top half (Header + L2 + L3 + Pie Chart)
            const slide1 = pptx.addSlide();
            slide1.background = { color: 'FFFFFF' };
            
            slide1.addText(`${program} - Cost Analysis (1/2)`, {
                x: 0.5,
                y: 0.2,
                w: 12.5,
                h: 0.4,
                fontSize: 16,
                bold: true,
                color: '0071CE',
                align: 'center'
            });
            
            // Crop top half of image
            const halfHeight = canvas.height / 2;
            const topCanvas = document.createElement('canvas');
            topCanvas.width = canvas.width;
            topCanvas.height = halfHeight;
            const topCtx = topCanvas.getContext('2d');
            topCtx.drawImage(canvas, 0, 0, canvas.width, halfHeight, 0, 0, canvas.width, halfHeight);
            const topImgData = topCanvas.toDataURL('image/png');
            
            slide1.addImage({
                data: topImgData,
                x: 0.5,
                y: 0.8,
                w: 12.5,
                h: 6.2,
                sizing: { type: 'contain', w: 12.5, h: 6.2 }
            });
            
            // SLIDE 2: Bottom half (L4 Details)
            const slide2 = pptx.addSlide();
            slide2.background = { color: 'FFFFFF' };
            
            slide2.addText(`${program} - Cost Analysis (2/2)`, {
                x: 0.5,
                y: 0.2,
                w: 12.5,
                h: 0.4,
                fontSize: 16,
                bold: true,
                color: '0071CE',
                align: 'center'
            });
            
            // Crop bottom half of image
            const bottomCanvas = document.createElement('canvas');
            bottomCanvas.width = canvas.width;
            bottomCanvas.height = halfHeight;
            const bottomCtx = bottomCanvas.getContext('2d');
            bottomCtx.drawImage(canvas, 0, halfHeight, canvas.width, halfHeight, 0, 0, canvas.width, halfHeight);
            const bottomImgData = bottomCanvas.toDataURL('image/png');
            
            slide2.addImage({
                data: bottomImgData,
                x: 0.5,
                y: 0.8,
                w: 12.5,
                h: 6.2,
                sizing: { type: 'contain', w: 12.5, h: 6.2 }
            });
            
        } else {
            // Single slide - content fits
            const slide = pptx.addSlide();
            slide.background = { color: 'FFFFFF' };
            
            slide.addText(`${program} - Cost Analysis`, {
                x: 0.5,
                y: 0.3,
                w: 12.5,
                h: 0.5,
                fontSize: 18,
                bold: true,
                color: '0071CE',
                align: 'center'
            });
            
            slide.addImage({
                data: imgData,
                x: 0.5,
                y: 1.0,
                w: 12.5,
                h: 6.5,
                sizing: { type: 'contain', w: 12.5, h: 6.5 }
            });
        }
        
        // Hide output panel
        outputPanel.style.display = 'none';
        

        const filename = `${program.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pptx`;
        pptx.writeFile({ fileName: filename });
        
        console.log('✅ PowerPoint exported successfully!');
        
    } catch (error) {
        console.error('Error exporting PowerPoint:', error);
        alert('Error exporting PowerPoint. Please try again.');
    }
}
