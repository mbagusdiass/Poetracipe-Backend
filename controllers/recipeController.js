const Recipe = require('../models/Recipe');
const RecipeDetail = require('../models/RecipeDetail');
const { cloudinary } = require('../config/cloudinary');

// 1. CREATE
exports.createRecipe = async (req, res) => {
    try {
        const { title, categoryId, ...details } = req.body;
        const thumbnailFile = req.files?.thumbnail?.[0];
        const videoFile = req.files?.video?.[0];

        const recipe = await Recipe.create({
            title,
            categoryId,
            adminId: req.user.id,
            thumbnail: thumbnailFile?.path || '',
            videoUrl: videoFile?.path || '',
            videoPublicId: videoFile?.filename || ''
        });

        await RecipeDetail.create({
            recipeId: recipe._id,
            ...details,
            ingredients: JSON.parse(req.body.ingredients || "[]"),
            instructions: JSON.parse(req.body.instructions || "[]")
        });

        res.status(201).json({ success: true, data: recipe });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 2. READ ALL & BY ID
exports.getAllRecipes = async (req, res) => {
    try {
        const { search } = req.query; // Menangkap query search dari frontend
        
        let query = {};
        if (search) {
            // Pencarian berdasarkan judul resep (case-insensitive)
            query.title = { $regex: search, $options: 'i' };
        }

        // Menggunakan Agregasi untuk menggabungkan data resep dengan detailnya
        const recipes = await Recipe.aggregate([
            { $match: query },
            {
                $lookup: {
                    from: 'recipedetails', // Nama koleksi detail di MongoDB
                    localField: '_id',
                    foreignField: 'recipeId',
                    as: 'detail'
                }
            },
            { $unwind: { path: '$detail', preserveNullAndEmptyArrays: true } },
            {
                $lookup: {
                    from: 'categories', // Menggabungkan data kategori
                    localField: 'categoryId',
                    foreignField: '_id',
                    as: 'categoryId'
                }
            },
            { $unwind: { path: '$categoryId', preserveNullAndEmptyArrays: true } }
        ]);

        res.json(recipes);
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getRecipeById = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id).populate('categoryId');
        const detail = await RecipeDetail.findOne({ recipeId: req.params.id });
        if (!recipe) return res.status(404).json({ message: "Resep tidak ditemukan" });
        res.json({ recipe, detail });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. UPDATE
exports.updateRecipe = async (req, res) => {
    try {
        const { id } = req.params;
        const recipe = await Recipe.findById(id);
        if (!recipe) return res.status(404).json({ message: "Resep tidak ditemukan" });

        const updateData = { ...req.body };

        // Jika ada file baru, hapus yang lama di Cloudinary lalu ganti URL-nya
        if (req.files?.thumbnail) {
            updateData.thumbnail = req.files.thumbnail[0].path;
        }
        
        if (req.files?.video) {
            if (recipe.videoPublicId) await cloudinary.uploader.destroy(recipe.videoPublicId, { resource_type: 'video' });
            updateData.videoUrl = req.files.video[0].path;
            updateData.videoPublicId = req.files.video[0].filename;
        }

        const updatedRecipe = await Recipe.findByIdAndUpdate(id, updateData, { new: true });
        
        // Update Detail jika ada perubahan data detail
        if (req.body.ingredients || req.body.instructions) {
            await RecipeDetail.findOneAndUpdate({ recipeId: id }, {
                ...req.body,
                ingredients: req.body.ingredients ? JSON.parse(req.body.ingredients) : undefined,
                instructions: req.body.instructions ? JSON.parse(req.body.instructions) : undefined
            });
        }

        res.json({ success: true, data: updatedRecipe });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. DELETE
exports.deleteRecipe = async (req, res) => {
    try {
        const recipe = await Recipe.findById(req.params.id);
        if (!recipe) return res.status(404).json({ message: "Resep tidak ditemukan" });

        // Hapus aset di Cloudinary agar storage tidak bengkak
        if (recipe.videoPublicId) {
            await cloudinary.uploader.destroy(recipe.videoPublicId, { resource_type: 'video' });
        }
        // Catatan: Jika thumbnail juga punya publicId, hapus juga di sini

        await Recipe.findByIdAndDelete(req.params.id);
        await RecipeDetail.findOneAndDelete({ recipeId: req.params.id });

        res.json({ success: true, message: "Resep dan detail berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};