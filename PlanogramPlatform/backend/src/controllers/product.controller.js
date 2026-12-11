import Sale from '../models/Sale.js';
import Product from '../models/Product.js';
import logger from '../config/logger.js';
import { workspaceFilter } from '../middleware/authMiddleware.js';

/**
 * Get all products
 * Supports filtering by storeId (though products might be global) and category
 */
export const getProducts = async (req, res) => {
    try {
        const { category, limit = 500, sortBy } = req.query;
        const query = workspaceFilter(req);

        if (category) {
            query.category = category;
        }

        logger.info(`Fetching products with query: ${JSON.stringify(query)}, sortBy: ${sortBy}`);

        let products = [];
        let total = 0;

        if (sortBy === 'highSales') {
            // Aggregation to find top selling products
            logger.info("Running High Sales Impact aggregation...");
            const salesBySku = await Sale.aggregate([
                { $match: workspaceFilter(req) },
                { $group: { _id: "$sku", totalSold: { $sum: "$unitsSold" } } },
                { $sort: { totalSold: -1 } },
                { $limit: parseInt(limit) }
            ]);
            const skuOrder = salesBySku.map(row => row._id);
            products = skuOrder.length
                ? await Product.find(workspaceFilter(req, { sku: { $in: skuOrder }, ...(category ? { category } : {}) })).lean()
                : [];
            const productBySku = new Map(products.map(product => [product.sku, product]));
            products = skuOrder.map(sku => productBySku.get(sku)).filter(Boolean);
            total = products.length;

        } else {
            // Normal Fetch
            // Get total count before applying limit
            total = await Product.countDocuments(query);

            products = await Product.find(query)
                .limit(parseInt(limit))
                .lean();
        }

        // Map to standardized format for frontend
        const mappedProducts = products.map(p => ({
            sku: p.sku || p.productId || p._id,
            productName: p.productName || p.name || p.sku,
            category: p.category || 'Unknown',
            brand: p.brand || '',
            unitSize: p.unitSize || '',
            shelfLifeDays: p.shelfLifeDays || p.typicalShelfLifeDays || 7,
        }));

        res.json({
            success: true,
            count: mappedProducts.length,
            total: total,  // Total products in MongoDB
            data: mappedProducts
        });

    } catch (error) {
        logger.error('Error fetching products:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch products',
            error: error.message
        });
    }
};

/**
 * Get single product by ID (SKU)
 */
export const getProductBySku = async (req, res) => {
    try {
        const { sku } = req.params;
        const product = await Product.findOne(workspaceFilter(req, { sku })).lean();

        if (!product) {
            return res.status(404).json({
                success: false,
                message: 'Product not found'
            });
        }

        res.json({
            success: true,
            data: product
        });

    } catch (error) {
        logger.error(`Error fetching product ${req.params.sku}:`, error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch product',
            error: error.message
        });
    }
};
