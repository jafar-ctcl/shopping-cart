var express = require('express');
var router = express.Router();
var productHelpers =  require('../helpers/product-helpers');

const verifyAdmin = (req, res, next) => {
  if (req.session && req.session.admin) {
    return next();
  }
  // If not admin, redirect to admin login
  return res.redirect('/admin/login');
};

// Simple admin login using environment vars or sample credentials
router.get('/login', (req, res) => {
  res.render('admin/login', { adminErr: req.session.adminErr });
  req.session.adminErr = false;
});

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const ADMIN_USER = process.env.ADMIN_USER || 'admin';
  const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123';

  if (username === ADMIN_USER && password === ADMIN_PASS) {
    req.session.admin = true;
    req.session.adminName = ADMIN_USER;
    return res.redirect('/admin');
  }
  req.session.adminErr = 'Invalid admin credentials';
  res.redirect('/admin/login');
});

router.get('/logout', (req, res) => {
  req.session.admin = false;
  delete req.session.adminName;
  res.redirect('/admin/login');
});


/* GET users listing. */
router.get('/', verifyAdmin, function(req, res, next) {
  productHelpers.getAllProducts().then((products)=>{
    const productsWithSerial = (products || []).map((p, i) => {
      const copy = Object.assign({}, p);
      copy.serial = i + 1;
      return copy;
    });
    res.render('admin/view-products', { admin: true, products: productsWithSerial });
  })
 
});
// Backwards-compatible route: /admin/products -> /admin
router.get('/products', verifyAdmin, (req, res) => {
  res.redirect('/admin');
});
router.get('/add-product', verifyAdmin, (req,res)=>{
  res.render('admin/add-product', { admin: true })
})
router.post('/add-product', verifyAdmin, (req,res)=>{
// console.log(req.body);
//   console.log(req.files.file);
  productHelpers.addProduct(req.body,(id)=>{
    let image = req.files.file
    image.mv('./public/product-images/'+id+'.png',(err)=>{
      if(!err){
        res.render('admin/add-product', { admin: true })
      }else{
        console.log(err);
      }
    })
   
  })
})
router.get("/delete-product/:id", verifyAdmin, (req,res)=>{
  let proId = req.params.id
  //console.log(proId);
  productHelpers.deleteProduct(proId).then((response)=>{
    res.redirect('/admin/')
  })
  
})
router.get('/edit-product/:id', verifyAdmin, async(req,res)=>{
  let product = await productHelpers.getProductDetails(req.params.id)
 // console.log("product",product);
  
  res.render('admin/edit-product',{product})
})
router.post('/edit-product/:id', verifyAdmin,(req,res)=>{
  let id = req.params.id
  productHelpers.updateProduct(req.params.id,req.body).then(()=>{
    res.redirect('/admin')
    if( req.files){
      let image = req.files.file
      image.mv('./public/product-images/'+id+'.png')
    }
  })
})
module.exports = router;
