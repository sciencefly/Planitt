import mongoose from 'mongoose';
import { workspaceIsolationPlugin } from '../middleware/workspaceIsolation.js';

const savedSimulationSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    skuId: { type: String, required: true },
    productName: { type: String, required: true },
    basePrice: { type: Number, required: true },
    costPrice: { type: Number, required: true },
    durationDays: { type: Number, required: true },
    discount: { type: Number, required: true },
    baseline: { type: Number, required: true },
    uplift: { type: Number, required: true },
    revenueLift: { type: Number, required: true },
    profitLift: { type: Number, required: true },
    aiExplanation: { type: String },
    risks: { type: Object }
}, { timestamps: true });

savedSimulationSchema.index({ storeId: 1, createdAt: -1 });
savedSimulationSchema.plugin(workspaceIsolationPlugin);

const SavedSimulation = mongoose.model('SavedSimulation', savedSimulationSchema);

export default SavedSimulation;
