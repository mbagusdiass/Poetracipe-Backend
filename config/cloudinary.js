const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Hubungkan dengan kredensial dari .env
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Setting Storage untuk Video dan Gambar
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    // Tentukan folder berdasarkan tipe file
    let folderPath = 'poetracipe/others';
    let resourceType = 'auto';

    if (file.mimetype.startsWith('video/')) {
      folderPath = 'poetracipe/videos';
      resourceType = 'video';
    } else if (file.mimetype.startsWith('image/')) {
      folderPath = 'poetracipe/images';
      resourceType = 'image';
    }

    return {
      folder: folderPath,
      resource_type: resourceType,
      allowed_formats: ['jpg', 'png', 'jpeg', 'mp4', 'mov', 'mkv'],
      // Khusus video, kita bisa tambahkan optimasi otomatis
      transformation: file.mimetype.startsWith('video/') 
        ? [{ fetch_format: "auto", quality: "auto" }] 
        : []
    };
  },
});

const uploadCloud = multer({ storage: storage });

module.exports = { cloudinary, uploadCloud };