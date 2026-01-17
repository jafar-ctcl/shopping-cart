var db = require('../config/connection')
var collection = require('../config/collections')
var bcrypt = require('bcrypt');
const ObjectId  = require('mongodb').ObjectId;
module.exports = {
    doSignup : (userData)=>{
    return new Promise(async(res,rej)=>{

        userData.Password =await  bcrypt.hash(userData.Password,10)
        db.get().collection(collection.USER_COLLECTION).insertOne(userData).then((data)=>{
            res(data.insertedId.toString())
        })
    })

    },
    doLogin : (userData)=>{
        return new Promise(async(res,rej)=>{
            let loginStatus = false
            let response ={}
            let user =await db.get().collection(collection.USER_COLLECTION).findOne({Email:userData.Email})
            if(user){
                bcrypt.compare(userData.Password,user.Password).then((status)=>{
                    if(status){
                       // console.log("Login succes");
                        response.user=user
                        response.status=true
                        res(response)
                    }else{
                       // console.log("login failed");
                        res({status:false})
                    }
                })
            }else{
             //   console.log("Logging fail");
                res({status:false})
            }
        })
    },
    // addToCart:(proId,userId)=>{
        
    //     return new Promise(async(res,rej)=>{
    //         let userCart = await db.get().collection(collection.CART_COLLECTION).findOne({user:new ObjectId(userId)})
    //         if(userCart){
    //          db.get().collection(collection.CART_COLLECTION).
    //           updateOne({user:new ObjectId(userId)},
    //             {
    //                 $push:{
    //                     products:new ObjectId(proId)
    //             }})
    //         }else{
    //             let cartObj ={
    //                 user:new ObjectId(userId),
    //                 products:[new ObjectId(proId)]

    //             }
    //             db.get().collection(collection.CART_COLLECTION).insertOne(cartObj).then((response)=>{
    //                 res()
    //             })
    //         }
    //     })    
    // },

    addToCart: (proId, userId) => {
        // Ensure DB connection available
        if (!db.get()) {
            return Promise.reject(new Error('DB_NOT_CONNECTED'));
        }

        let userObj, productsObj;
        try {
            userObj = new ObjectId(userId);
            productsObj = new ObjectId(proId);
        } catch (err) {
            return Promise.reject(err);
        }
        let proObj={
            item:productsObj,
            quantity:1
        }
        return new Promise(async (resolve, reject) => {

                // Check if the user already has a cart
                let userCart = await db.get().collection(collection.CART_COLLECTION).findOne({ user:userObj });
    
                if (userCart) {
                    let proExist= userCart.products.findIndex(product=>product.item==proId)
                    console.log(proExist);
                    if(proExist != -1){
                        db.get().collection(collection.CART_COLLECTION).
                        updateOne({user:userObj,'products.item':productsObj },
                        {
                                $inc:{'products.$.quantity':1}
                        }

                        ).then(()=>{
                            resolve()
                        })
                    }else{
                    
                    // Update the existing cart by adding the new product
                     db.get().collection(collection.CART_COLLECTION)
                     .updateOne({user: userObj},
                        { 
                            $push: { products: proObj } }
                    ).then((response)=>{
                        resolve()
                    })
                }
                } else {
                    // Create a new cart if it does not exist
                    let cartObj = {
                        user: userObj,
                        products: [proObj]
                    };
                     db.get().collection(collection.CART_COLLECTION).insertOne(cartObj).then((resonse)=>{
                        resolve()
                    })
                }
                // Resolve the promise indicating success
          
           
        });
    },


    getCartProducts: (userId) => {
        return new Promise(async (res, rej) => {
            try {
                let cartItems = await db.get().collection(collection.CART_COLLECTION).aggregate([
                    {
                        // Match the cart for the given userId
                        $match: {
                         
                            // Correct field name
                            user: new ObjectId(userId)
                        }
                        
                    },{
                        $unwind:"$products"
                    },{

                        $project:{
                            item:'$products.item',
                            quantity:'$products.quantity'
                        }
                    },
                    {
                        $lookup:{
                            from:collection.PRODUCTS_COLLECTION,
                            localField:'item',
                            foreignField:'_id',
                            as: 'product'
                        }
                    },
                    {
                        $project:{
                            item:1,quantity:1,product:{$arrayElemAt:['$product',0]}
                        }
                    }

                    // {
                    //     // Join with the PRODUCTS_COLLECTION to get product detailsb
                    //     $lookup: {
                    //         // Correctly reference the products collection
                    //         from: collection.PRODUCTS_COLLECTION, 
                    //         let: { prodList: '$products' },
                    //         pipeline: [
                    //             {
                    //                 $match: {
                    //                      $expr: {
                    //                         // Match product ids in the cart
                    //                         $in: ['$_id', '$$prodList'] 
                    //                     }
                    //                 }
                    //             }
                    //         ],
                    //         // The resulting array of matched products
                    //         as: 'cartItems' 
                    //     }
                    // }
                ]).toArray();
                
                
                    // Resolve the promise with the cart items
                res(cartItems); 
            } catch (error) {
                // Reject the promise on error
                rej(error); 
            }
        });
    },
    getCartCount:(userId)=>{
        return new Promise(async(res,rej)=>{
            try {
                let count = 0;
                const cart = await db.get().collection(collection.CART_COLLECTION).findOne({ user: new ObjectId(userId) });
                if (cart && Array.isArray(cart.products)) {
                    // Sum quantities of all products to get total item count
                    count = cart.products.reduce((sum, p) => sum + (p.quantity || 0), 0);
                }
                res(count);
            } catch (err) {
                rej(err);
            }
        })
    },
    changeProductQuantity : (details) => {
        // console.log(details.count,details.product,details.cart,details.quantity);
        
        // Parse the count to an integer
        let count = parseInt(details.count);
        let quantity =details.quantity
    
        // Return a new Promise
        return new Promise((resolve, reject) => {
            if(count ==-1 && quantity==1){
               db.get().collection(collection.CART_COLLECTION)
               .updateOne({_id:new ObjectId(details.cart)},{
                $pull:{products:{item:new ObjectId(details.product)}}  
               }).then((response)=>{
                resolve({removeProduct:true})
               })
               
            }else{
            db.get().collection(collection.CART_COLLECTION)
                .updateOne(
                    {
                        _id: new ObjectId(details.cart),
                        'products.item': new ObjectId(details.product)
                    },
                    {
                        $inc: { 'products.$.quantity': count }
                    }
                ).then((response)=>{
                    resolve(true)
                })
            }
    })
    
},getTotalAmount:(userId)=>{
   
    return new Promise(async (res, rej) => {
        try {
            let total = await db.get().collection(collection.CART_COLLECTION).aggregate([
                {
                    // Match the cart for the given userId
                    $match: {
                        user: new ObjectId(userId)
                    }
                },
                {
                    $unwind: "$products"
                },
                {
                    $project: {
                        item: "$products.item",
                        quantity: "$products.quantity"
                    }
                },
                {
                    $lookup: {
                        from: collection.PRODUCTS_COLLECTION,
                        localField: "item",
                        foreignField: "_id",
                        as: "product"
                    }
                },
                {
                    $project: {
                        item: 1,
                        quantity: 1,
                        product: { $arrayElemAt: ["$product", 0] }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: {
                                $multiply: [
                                    "$quantity",
                                    { $toDouble: "$product.Price" } // Convert Price to a numeric type
                                ]
                            }
                        }
                    }
                }
            ]).toArray();
    
            console.log(total);
            // Resolve the promise with the cart total (handle empty result)
            if (Array.isArray(total) && total.length > 0 && total[0].total != null) {
                res(total[0].total);
            } else {
                res(0);
            }
        } catch (error) {
            // Reject the promise on error
            rej(error);
        }
    });
    
}

}