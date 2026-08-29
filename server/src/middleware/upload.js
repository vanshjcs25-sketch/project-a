const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');

const createStorage = (subDir) => multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads', subDir);
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedExtensions = /jpeg|jpg|png|gif|pdf|doc|docx|txt/;
  const extname = allowedExtensions.test(path.extname(file.originalname).toLowerCase());
  // Accept if extension matches — don't block on mimetype mismatch (handles renamed files)
  if (extname) {
    cb(null, true);
  } else {
    cb(new Error('Allowed types: jpg, png, pdf, doc, docx, txt'));
  }
};

const documentUpload = multer({
  storage: createStorage('documents'),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter
});

const regulatoryDocUpload = multer({
  storage: createStorage('regulatory'),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const allowed = /pdf|txt/.test(path.extname(file.originalname).toLowerCase());
    if (allowed) cb(null, true);
    else cb(new Error('Only PDF files are allowed for regulatory documents'));
  }
});

module.exports = { documentUpload, regulatoryDocUpload };
