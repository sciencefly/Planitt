import mongoose from "mongoose";
import { workspaceIsolationPlugin } from "../middleware/workspaceIsolation.js";

const PlanogramSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: "Store", required: true, index: true },
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    name: { type: String, required: true },
    status: { type: String, enum: ["draft", "approved", "deployed", "archived"], default: "draft" },
    fixtureIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "ShelfFixture", index: true }],
    validFrom: { type: Date, default: null },
    validTo: { type: Date, default: null },
    baselinePlanogramId: { type: mongoose.Schema.Types.ObjectId, ref: "Planogram", default: null },
    lastOptimizationRunId: { type: mongoose.Schema.Types.ObjectId, ref: "OptimizationRun", default: null },
    notes: { type: String, default: "" }
}, { timestamps: true });

PlanogramSchema.plugin(workspaceIsolationPlugin);

export default mongoose.model("Planogram", PlanogramSchema);
