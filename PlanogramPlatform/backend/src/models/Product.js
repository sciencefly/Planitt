import mongoose from "mongoose";
import { workspaceIsolationPlugin } from "../middleware/workspaceIsolation.js";

const ProductSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    sku: { type: String, index: true },
    barcode: String,
    productName: String,
    category: String,
    brand: String,
    unitSize: String,
    baseUnitPriceLKR: Number,
    typicalShelfLifeDays: Number,
    supplier: String,
    caseSize: Number,
    maxShelfCapacityUnits: Number,
    widthCm: { type: Number, required: true },
    heightCm: { type: Number, required: true },
    depthCm: { type: Number, required: true },
    unitCostLKR: { type: Number, required: true },
    minFacings: { type: Number, default: 1 },
    maxFacings: { type: Number, default: 10 },
    allowedTags: [{ type: String }],
    isActive: { type: Boolean, default: true }
});

ProductSchema.index({ storeId: 1, sku: 1 }, { unique: true });
ProductSchema.plugin(workspaceIsolationPlugin);

export default mongoose.model("Product", ProductSchema);
