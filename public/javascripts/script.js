// function addToCart(proId){
//     console.log("proid",proId);
    
//     $.ajax({
//       url:'/add-to-cart/'+proId,
//       method:'GET',
//       success:(response)=>{
//         alert(response)
//       }
//     })
//   }
// function addToCart(proId){
//     // console.log("proId:", proId);

//     $.ajax({
//         url: '/add-to-cart/' + proId,
//         method: 'GET',
//         success: (response) => {
//             if(response.status){
//                 let count=$('#cart-count').html()
//                 count=parseInt(count)+1
//                 $("#cart-count").html(count)
//                 alert(response); 
//             }
//             // console.log("Success Response:", response);
//            // Check if response comes as expected
//         }
//     });
// }

function addToCart(proId) {
    $.ajax({
        url: '/add-to-cart/' + proId,
        method: 'GET',
        success: (response) => {
            if (response.login) {
                // Not logged in — redirect to login page
                window.location = '/login';
                return;
            }
            if (response.status) {
                // If server returned updated cartCount, set it (total quantity)
                if (typeof response.cartCount !== 'undefined') {
                    $('#cart-count').text(response.cartCount);
                } else {
                    // Fallback: increment numeric badge
                    let count = parseInt($('#cart-count').text()) || 0;
                    $('#cart-count').text(count + 1);
                }
                // Display a success message
                alert(response.message || "Product added to cart successfully!");
            } else {
                // Display a failure message
                alert(response.message || "Failed to add product to cart.");
            }
        }
    });
}
