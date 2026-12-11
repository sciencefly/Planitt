import mongoose from "mongoose";
import { workspaceIsolationPlugin } from "../middleware/workspaceIsolation.js";

const SaleSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    date: { type: Date, index: true },
    sku: { type: String, index: true },
    unitsSold: Number,
    unitPriceLKR: Number,
    promotionFlag: Boolean,
    promotionType: String,
    stockoutFlag: Boolean
});

SaleSchema.index({ storeId: 1, date: 1, sku: 1 });
SaleSchema.plugin(workspaceIsolationPlugin);

export default mongoose.model("Sale", SaleSchema);
