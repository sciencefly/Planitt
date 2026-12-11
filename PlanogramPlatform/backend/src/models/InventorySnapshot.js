import mongoose from "mongoose";
import { workspaceIsolationPlugin } from "../middleware/workspaceIsolation.js";

const InventorySchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    date: { type: Date, index: true },
    sku: { type: String, index: true },

    openingStock: Number,
    receivedQty: Number,
    soldQty: Number,
    discardedQty: Number,
    closingStock: Number,

    orderPlacedQty: Number,
    supplierLeadTimeDays: Number,

    oldestReceiptDate: Date,
    newestReceiptDate: Date,

    estimatedOldStockQty: Number,
    oldestAgeDays: Number,
    oldStockShare: Number,
    ageRiskRatio: Number,

    // ML Analytics fields
    avgDailySales7d: Number,
    avgDailySales30d: Number,
    salesStdDev: Number,
    demandTrend: Number,
    daysOfStockRemaining: Number,
    stockoutRisk: Number,
    reorderUrgency: String,
    expiryRiskScore: Number,
    daysToExpiry: Number,
    nearExpiryFlag: Boolean
});

InventorySchema.index({ storeId: 1, date: 1, sku: 1 });
InventorySchema.plugin(workspaceIsolationPlugin);

export default mongoose.model("InventorySnapshot", InventorySchema);
