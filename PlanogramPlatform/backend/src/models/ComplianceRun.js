import mongoose from 'mongoose';
import { workspaceIsolationPlugin } from '../middleware/workspaceIsolation.js';

const complianceRunSchema = new mongoose.Schema({
    storeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true, index: true },
    name: {
        type: String,
        required: true,
        trim: true
    },
    run_date: {
        type: Date,
        default: Date.now
    },
    planogram_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Planogram',
        required: true
    },
    compliance_score: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['success', 'failed', 'pending'],
        default: 'success'
    },
    details: {
        type: mongoose.Schema.Types.Mixed, // Storing flexible JSON result from Python model
        default: {}
    },
    model_version: {
        type: String,
        default: 'v1'
    }
}, {
    timestamps: true
});

complianceRunSchema.index({ storeId: 1, name: 1 }, { unique: true });
complianceRunSchema.plugin(workspaceIsolationPlugin);

const ComplianceRun = mongoose.model('ComplianceRun', complianceRunSchema);

export default ComplianceRun;
