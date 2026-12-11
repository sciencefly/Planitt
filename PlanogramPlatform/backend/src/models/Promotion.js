import mongoose from "mongoose";
import { workspaceIsolationPlugin } from "../middleware/workspaceIsolation.js";

const PromotionSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    promotionId: { type: String, index: true },
    productId: String,
    promotionType: { type: String, enum: ['markdown', 'clearance', 'bundle', 'donation'] },
    discountPercent: { type: Number, default: 0 },
    startDate: Date,
    endDate: Date,
    reason: { type: String, enum: ['expiry', 'overstock', 'seasonal', 'promotional'] },
    targetQuantity: Number,
    isActive: { type: Boolean, default: true },
    aiRecommended: { type: Boolean, default: false },
    expectedUplift: Number,
    expectedRevenueSaved: Number,
    promotionSource: { type: String, enum: ['manual', 'ai-wastage', 'ai-promo'], default: 'manual' },
    createdAt: { type: Date, default: Date.now },
});

PromotionSchema.index({ storeId: 1, promotionId: 1 }, { unique: true, sparse: true });
PromotionSchema.index({ storeId: 1, reason: 1 });
PromotionSchema.plugin(workspaceIsolationPlugin);

export default mongoose.model("Promotion", PromotionSchema);
