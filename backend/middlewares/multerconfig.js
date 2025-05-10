import multer from 'multer';
import fs from 'fs';
const storage=multer.diskStorage({
    destination:(req,file,cb)=>{
        let uploadPath;
        if(file.fieldname.includes('kyc')){
            uploadPath = path.join(__dirname, '../uploads/kyc', req.user.id);
        }else{
            uploadPath = path.join(__dirname, '../uploads/general');
        }
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
        
    
    },
    filename:(req,file,cb)=>{
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
})
// File filter to check file types
const fileFilter = (req, file, cb) => {
    // Accept images and PDFs
    if (file.mimetype === 'image/jpeg' || 
        file.mimetype === 'image/png' || 
        file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file format. Only JPEG, PNG, and PDF files are allowed.'), false);
    }
  };
  const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024, // 5MB
      files: 5 // Maximum 5 files per upload
    }
  });
export const multer1=upload