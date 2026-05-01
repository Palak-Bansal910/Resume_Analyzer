const multer = require("multer");
const path = require("path");
const slugify = require("slugify");

const maxUploadMb = Number(process.env.MAX_UPLOAD_MB || 8);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: (req, file, cb) => {
    const safeName = slugify(path.parse(file.originalname).name, {
      lower: true,
      strict: true
    });
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${req.user._id}-${Date.now()}-${safeName}${ext}`);
  }
});

const fileFilter = (_req, file, cb) => {
  const allowed = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error("Only PDF and DOCX resume files are supported"));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: maxUploadMb * 1024 * 1024 }
});

module.exports = upload;
