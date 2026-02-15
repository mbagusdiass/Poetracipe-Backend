const mongoose = require('mongoose');

const recipeDetailSchema = new mongoose.Schema({
    recipeId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Recipe', 
        required: true,
        unique: true 
    },
    description: { type: String },
    ingredients: [{ type: String }],  // Contoh: ["1kg Daging", "3 Bawang"]
    instructions: [{ type: String }], // Contoh: ["Rebus air", "Masukkan daging"]
    portion: { type: Number },
    cookingTime: { type: String }     // Contoh: "45 Menit"
});

module.exports = mongoose.model('RecipeDetail', recipeDetailSchema);