import mongoose from "mongoose";
import { workspaceIsolationPlugin } from "../middleware/workspaceIsolation.js";

const PlanogramPlacementSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    planogramId: { type: mongoose.Schema.Types.ObjectId, ref: "Planogram", required: true, index: true },
    fixtureId: { type: mongoose.Schema.Types.ObjectId, ref: "ShelfFixture", required: true, index: true },
    levelId: { type: mongoose.Schema.Types.ObjectId, ref: "ShelfLevel", required: true, index: true },
    sku: { type: String, required: true, index: true },
    facings: { type: Number, required: true },
    positionXcm: { type: Number, required: true },
    widthUsedCm: { type: Number, required: true },
    unitsDeep: { type: Number, default: 1 },
    stackCount: { type: Number, default: 1 },
    scoreContribution: { type: Number, default: null },
    reasonTags: [{ type: String }]
}, { timestamps: true });

PlanogramPlacementSchema.index(
    { storeId: 1, planogramId: 1, levelId: 1, positionXcm: 1 },
    { unique: true }
);

PlanogramPlacementSchema.plugin(workspaceIsolationPlugin);

export default mongoose.model("PlanogramPlacement", PlanogramPlacementSchema);
