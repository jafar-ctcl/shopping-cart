var express = require('express');
var router = express.Router();
const productHelpers =  require('../helpers/product-helpers');
const userHelpers = require('../helpers/user-helpers');
const verifyLogin = (req,res,next)=>{
  if(req.session.loggedIn){
    next()
  }else{
    res.redirect('/login')
  }
}
/* GET home page. */
router.get('/',async function(req, res, next) {
let user = req.session.user
// console.log("user",user);
let cartCount=null
if(req.session.user){

  cartCount =await userHelpers.getCartCount(req.session.user._id)
} 
  productHelpers.getAllProducts().then((products)=>{
    res.render('user/view-products',{products,user,cartCount})
  })
});
router.get('/login',(req,res)=>{
  if(req.session.loggedIn){ 
      res.redirect('/')
  }else{
  res.render('user/login',{"loginErr":req.session.loginErr})
  req.session.loginErr=false
}
})
router.get('/signup',(req,res)=>{
  res.render('user/signup', { signupErr: req.session.signupErr })
  req.session.signupErr = false
})
router.post('/signup', async (req, res) => {
  try {
    const { Name, Email, Password } = req.body || {};
    // Server-side required-field validation
    if (!Name || !Email || !Password) {
      req.session.signupErr = 'All fields are required.';
      return res.redirect('/signup');
    }

    const signupId = await userHelpers.doSignup(req.body);
    // store minimal user info in session so templates can show Name
    req.session.loggedIn = true;
    req.session.user = { _id: signupId, Name, Email };
    res.redirect('/');
  } catch (err) {
    console.error('Signup error:', err);
    req.session.signupErr = 'Failed to create account. Try again.';
    res.redirect('/signup');
  }
});
router.post('/login',(req,res)=>{
  userHelpers.doLogin(req.body).then((response)=>{
    if(response.status){
      req.session.loggedIn=true
      req.session.user =response.user
      res.redirect('/')
   //   console.log( "responce ",req.session.loggedIn);
      
    }else{
      req.session.loginErr="Invallid username or password"
      res.redirect('/login')
    }
  })
})
router.get('/logout',(req,res)=>{
  req.session.destroy()
  res.redirect('/')
})
router.get('/cart',verifyLogin,async(req,res)=>{
  let products = await userHelpers.getCartProducts(req.session.user._id)
  let totalValue = await userHelpers.getTotalAmount(req.session.user._id)
  let cartCount = await userHelpers.getCartCount(req.session.user._id)
  res.render('user/cart',{products,user:req.session.user,totalValue,cartCount})
})
router.get('/add-to-cart/:id', (req, res) => {
  const productId = req.params.id;
  // If user is not logged in, tell client to redirect to login
  if (!req.session || !req.session.user) {
    return res.json({ login: true });
  }
  const userId = req.session.user._id;

  userHelpers.addToCart(productId, userId)
      .then(() => {
          // After adding, compute total item count and return it so client can update badge
          return userHelpers.getCartCount(userId).then((cartCount) => {
            res.json({ status: true, message: "Product added to cart successfully!", cartCount });
          });
      })
      .catch((error) => {
        console.error("Error in add-to-cart:", error);
        const msg = error && error.message ? error.message : 'Failed to add product to cart.';
        res.status(500).json({ status: false, message: msg });
      });
});
router.post('/change-product-quantity',(req,res,next)=>{
 
userHelpers.changeProductQuantity(req.body).then((response)=>{
  res.json(response)
    
})
})
router.get('/place-order',verifyLogin,async(req,res)=>{
  let totalAmount =await  userHelpers.getTotalAmount(req.session.user._id)
  res.render('user/place-order',{totalAmount})
})


module.exports = router;
