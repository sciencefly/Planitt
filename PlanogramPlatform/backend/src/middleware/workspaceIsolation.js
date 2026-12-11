import { AsyncLocalStorage } from 'node:async_hooks';
import mongoose from 'mongoose';

const workspaceStorage = new AsyncLocalStorage();
const queryOperations = [
    'countDocuments',
    'deleteMany',
    'deleteOne',
    'distinct',
    'find',
    'findOne',
    'findOneAndDelete',
    'findOneAndReplace',
    'findOneAndUpdate',
    'replaceOne',
    'updateMany',
    'updateOne'
];

export const runWithWorkspace = (workspaceId, isAdmin, next) => {
    workspaceStorage.run({ workspaceId, isAdmin }, next);
};

export const workspaceIsolationPlugin = (schema) => {
    if (!schema.path('storeId')) {
        schema.add({
            storeId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Store',
                index: true
            }
        });
    }

    schema.pre('validate', function () {
        const context = workspaceStorage.getStore();
        if (!context || context.isAdmin || !context.workspaceId) return;

        this.storeId = context.workspaceId;
    });

    schema.pre('insertMany', function (next, documents) {
        const context = workspaceStorage.getStore();
        if (!context || context.isAdmin || !context.workspaceId) return next();

        for (const document of documents) {
            document.storeId = context.workspaceId;
        }
        next();
    });

    for (const operation of queryOperations) {
        schema.pre(operation, function () {
            const context = workspaceStorage.getStore();
            if (!context || context.isAdmin || !context.workspaceId) return;

            const workspaceMatch = { storeId: context.workspaceId };
            this.setQuery({ $and: [this.getQuery(), workspaceMatch] });

            if (['findOneAndUpdate', 'findOneAndReplace', 'replaceOne', 'updateOne', 'updateMany'].includes(operation)) {
                const update = this.getUpdate();
                if (Array.isArray(update)) {
                    throw new Error('Aggregation updates are disabled for workspace records.');
                }
                if (update) {
                    const hasOperators = Object.keys(update).some((key) => key.startsWith('$'));
                    if (hasOperators) {
                        if (update.$unset) delete update.$unset.storeId;
                        if (update.$rename) {
                            for (const [source, target] of Object.entries(update.$rename)) {
                                if (source === 'storeId' || target === 'storeId') delete update.$rename[source];
                            }
                        }
                        if (update.$setOnInsert) delete update.$setOnInsert.storeId;
                        update.$set = { ...(update.$set || {}), storeId: context.workspaceId };
                    } else {
                        update.storeId = context.workspaceId;
                    }
                    this.setUpdate(update);
                }
            }
        });
    }

    schema.pre('aggregate', function () {
        const context = workspaceStorage.getStore();
        if (!context || context.isAdmin || !context.workspaceId) return;

        const pipeline = this.pipeline();
        const match = { $match: { storeId: new mongoose.Types.ObjectId(context.workspaceId) } };
        const firstStage = pipeline[0] || {};
        if (firstStage.$geoNear) {
            firstStage.$geoNear.query = {
                ...(firstStage.$geoNear.query || {}),
                storeId: new mongoose.Types.ObjectId(context.workspaceId)
            };
        } else if (firstStage.$search || firstStage.$vectorSearch || firstStage.$changeStream) {
            pipeline.splice(1, 0, match);
        } else {
            pipeline.unshift(match);
        }
    });
};
