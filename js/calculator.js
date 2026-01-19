/**
 * L4 Costing Calculator - Calculation Engine
 * Formula-driven: L4 inputs → L3 & L2 auto-calculated
 * Based on Excel: "Final L4 Format 12-10-2025.xlsx"
 */

class CostCalculator {
    constructor() {
        this.data = null;
        this.results = null;
    }

    // Convert grams to pounds (Excel: PPW * 2.2046 / 1000)
    gramsToLbs(grams) {
        return (grams * 2.2046) / 1000;
    }

    // Calculate total wastage from all processes
    getTotalWastage(data) {
        let total = 0;
        data.manufacturing.forEach(m => total += (m.wastage || 0));
        data.finishing.forEach(f => total += (f.wastage || 0));
        return total;
    }

    /**
     * L4.1 - MATERIAL COSTS
     * Excel Formula: =(E23*($E$9*2.2046/1000))*C23 / ExchangeRate
     */
    calculateMaterialCosts(data) {
        const ppwLbs = this.gramsToLbs(data.ppw || 0);
        const exchangeRate = data.exchangeRate || 1;
        const totalWastage = this.getTotalWastage(data);

        let yarnCosts = [];
        let totalYarnCostLocal = 0;

        // Calculate each yarn type
        data.yarn.forEach(yarn => {
            const costLocal = (yarn.rate || 0) * ppwLbs * (yarn.weight || 0);
            const costUSD = costLocal / exchangeRate;
            
            yarnCosts.push({
                name: yarn.name || 'Yarn',
                weight: yarn.weight || 0,
                rate: yarn.rate || 0,
                costUSD: costUSD
            });
            
            totalYarnCostLocal += costLocal;
        });

        // Wastage cost
        const wastageCostLocal = totalYarnCostLocal * totalWastage;
        const wastageCostUSD = wastageCostLocal / exchangeRate;

        // Total material
        const totalUSD = (totalYarnCostLocal + wastageCostLocal) / exchangeRate;

        return {
            items: yarnCosts,
            wastage: { costUSD: wastageCostUSD, percentage: totalWastage },
            totalUSD: totalUSD
        };
    }

    /**
     * L4.2 - MANUFACTURING COSTS
     * Excel Formula: ((PPW_lbs + (PPW_lbs * wastage%)) * rate) / exchange_rate
     */
    calculateManufacturingCosts(data) {
        const ppwLbs = this.gramsToLbs(data.ppw || 0);
        const exchangeRate = data.exchangeRate || 1;

        let items = [];
        let totalUSD = 0;

        data.manufacturing.forEach(mfg => {
            const costUSD = ((ppwLbs + (ppwLbs * (mfg.wastage || 0))) * (mfg.rate || 0)) / exchangeRate;
            items.push({
                name: mfg.name || 'Process',
                wastage: mfg.wastage || 0,
                rate: mfg.rate || 0,
                costUSD: costUSD
            });
            totalUSD += costUSD;
        });

        return { items, totalUSD };
    }

    /**
     * L4.3 - FINISHING COSTS
     * Excel Formula: (rate/exchange_rate) + ((rate/exchange_rate) * wastage%)
     */
    calculateFinishingCosts(data) {
        const exchangeRate = data.exchangeRate || 1;

        let items = [];
        let totalUSD = 0;

        data.finishing.forEach(fin => {
            const baseRate = (fin.rate || 0) / exchangeRate;
            const costUSD = baseRate + (baseRate * (fin.wastage || 0));
            
            items.push({
                name: fin.name || 'Process',
                wastage: fin.wastage || 0,
                rate: fin.rate || 0,
                costUSD: costUSD
            });
            totalUSD += costUSD;
        });

        return { items, totalUSD };
    }

    /**
     * L4.4 - PACKAGING COSTS
     * Different formulas for different items
     */
    calculatePackagingCosts(data) {
        const exchangeRate = data.exchangeRate || 1;
        const outerPack = data.outerCasePack || 1;
        const innerPack = data.innerCasePack || 1;

        let items = [];
        let totalUSD = 0;

        data.packaging.forEach(pkg => {
            let costUSD = 0;
            
            // Apply appropriate formula based on type
            if (pkg.type === 'outer') {
                costUSD = (pkg.rate || 0) / outerPack / exchangeRate;
            } else if (pkg.type === 'inner') {
                costUSD = (pkg.rate || 0) / innerPack / exchangeRate;
            } else if (pkg.type === 'washLabel') {
                costUSD = ((pkg.rate || 0) / exchangeRate) * 2; // Special: *2
            } else {
                costUSD = (pkg.rate || 0) / exchangeRate; // per piece
            }

            items.push({
                name: pkg.name || 'Item',
                rate: pkg.rate || 0,
                costUSD: costUSD
            });
            totalUSD += costUSD;
        });

        return { items, totalUSD };
    }

    /**
     * L4.5 - OVERHEAD COSTS
     * Excel Formula: ((PPW_lbs + (PPW_lbs * total_wastage)) * rate) / exchange_rate
     */
    calculateOverheadCosts(data) {
        const ppwLbs = this.gramsToLbs(data.ppw || 0);
        const exchangeRate = data.exchangeRate || 1;
        const totalWastage = this.getTotalWastage(data);

        let items = [];
        let totalUSD = 0;

        data.overhead.forEach(oh => {
            const costUSD = ((ppwLbs + (ppwLbs * totalWastage)) * (oh.rate || 0)) / exchangeRate;
            
            items.push({
                name: oh.name || 'Overhead',
                rate: oh.rate || 0,
                costUSD: costUSD
            });
            totalUSD += costUSD;
        });

        return { items, totalUSD };
    }

    /**
     * L4.6 - PROFIT
     * Excel Formula: profit / exchange_rate
     */
    calculateProfit(data) {
        const exchangeRate = data.exchangeRate || 1;
        const profitUSD = (data.profit || 0) / exchangeRate;
        
        return { totalUSD: profitUSD };
    }

    /**
     * MAIN CALCULATION
     * Calculates L4, L3, and L2
     */
    calculate(inputData) {
        this.data = inputData;

        // L4 - Detailed breakdown
        const material = this.calculateMaterialCosts(inputData);
        const manufacturing = this.calculateManufacturingCosts(inputData);
        const finishing = this.calculateFinishingCosts(inputData);
        const packaging = this.calculatePackagingCosts(inputData);
        const overhead = this.calculateOverheadCosts(inputData);
        const profit = this.calculateProfit(inputData);

        // L3 - Category totals
        const l3 = {
            material: material.totalUSD,
            manufacturing: manufacturing.totalUSD,
            finishing: finishing.totalUSD,
            packaging: packaging.totalUSD,
            overhead: overhead.totalUSD,
            profit: profit.totalUSD
        };

        // Total FOB
        const totalFOB = l3.material + l3.manufacturing + l3.finishing + 
                        l3.packaging + l3.overhead + l3.profit;

        // L2 - High-level summary
        const nonMaterialCost = l3.manufacturing + l3.finishing + l3.packaging + l3.overhead;
        const l2 = {
            materialCost: l3.material,
            nonMaterialCost: nonMaterialCost,
            profit: l3.profit,
            total: totalFOB
        };

        // Calculate percentages
        const calcPercent = (value) => totalFOB > 0 ? (value / totalFOB * 100) : 0;
        
        l3.materialPercent = calcPercent(l3.material);
        l3.manufacturingPercent = calcPercent(l3.manufacturing);
        l3.finishingPercent = calcPercent(l3.finishing);
        l3.packagingPercent = calcPercent(l3.packaging);
        l3.overheadPercent = calcPercent(l3.overhead);
        l3.profitPercent = calcPercent(l3.profit);

        // Variance
        const fobQuoted = inputData.fobQuoted || 0;
        const variance = totalFOB - fobQuoted;
        const variancePercent = fobQuoted > 0 ? (variance / fobQuoted * 100) : 0;

        this.results = {
            l4: { material, manufacturing, finishing, packaging, overhead, profit },
            l3,
            l2,
            totalFOB,
            fobQuoted,
            variance,
            variancePercent
        };

        return this.results;
    }

    getResults() {
        return this.results;
    }
}

// Global calculator instance
const calculator = new CostCalculator();
