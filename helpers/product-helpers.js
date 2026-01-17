const ObjectId  = require('mongodb').ObjectId;
var db = require('../config/connection')
var collection = require('../config/collections');


// console.log("test ..",db.collection);
module.exports={
  
     addProduct : (product,callback)=>{
       db.get().collection('product').insertOne(product).then((data)=>{
     //    console.log("data is ",data.insertedId.toString());
            callback(data.insertedId.toString())
       })
     },
     getAllProducts : () =>{
          return new Promise( async(res,rej)=>{
               let products = await db.get().collection(collection.PRODUCTS_COLLECTION).find().toArray()
               res(products)
          })
     },
     deleteProduct:(proId)=>{

          return new Promise((res,rej)=>{
               db.get().collection(collection.PRODUCTS_COLLECTION).deleteOne({_id: new ObjectId(proId)}).then((response)=>{
                    res(response)
               })
          })
     },
     getProductDetails : (proId)=>{
               return new Promise((res,rej)=>{
                    db.get().collection(collection.PRODUCTS_COLLECTION).findOne({_id:new ObjectId(proId)}).then((product)=>{
                         res(product)
                    })

               })
     },
     updateProduct: (proId,proDtl)=>{
          return new Promise((res,rej)=>{
               db.get().collection(collection.PRODUCTS_COLLECTION).updateOne({_id:new ObjectId(proId)},{
                    $set:{
                         Name:proDtl.Name,
                         Description:proDtl.Description,
                         Price:proDtl.Price,
                         Category:proDtl.Category
                    }
               }).then((response)=>{
                    res()
               })
          })
     }

}