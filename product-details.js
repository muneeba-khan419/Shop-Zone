
document.addEventListener("DOMContentLoaded", async function () {

    // Get product ID from URL
    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    // HTML elements
    const image = document.getElementById("detail-image");
    const name = document.getElementById("detail-name");
    const price = document.getElementById("detail-price");
    const description = document.getElementById("detail-description");
    const quantityInput = document.getElementById("detail-quantity");
    const addButton = document.getElementById("detail-add-cart");

    let selectedProduct = null;

    // Get products from MongoDB
    try {
        const response = await fetch("https://shop-zone-production.up.railway.app/api/products");

        if (!response.ok) {
            throw new Error("Could not load products");
        }

        const products = await response.json();

        selectedProduct = products.find(function (product) {
            return product._id === productId;
        });

        if (!selectedProduct) {
            name.textContent = "Product not found";
            description.textContent = "This product is not available.";
            addButton.disabled = true;
            return;
        }

        // Display product information
        image.src = selectedProduct.image;
        image.alt = selectedProduct.name;

        name.textContent = selectedProduct.name;
        price.textContent = "$" + Number(selectedProduct.price).toFixed(2);

        description.textContent =
            selectedProduct.description || "No description available.";

    } catch (error) {
        console.error("Error:", error);
        name.textContent = "Unable to load product";
        description.textContent = "Please check your server connection.";
        addButton.disabled = true;
    }

    // Add product to shopping cart
    addButton.addEventListener("click", function () {

        if (!selectedProduct) return;

        let cart = [];

        try {
            cart = JSON.parse(localStorage.getItem("shopZoneCart")) || [];
        } catch (error) {
            cart = [];
        }

        const quantity = Math.max(1, Number(quantityInput.value) || 1);

        const existingProduct = cart.find(function (item) {
            return item.name === selectedProduct.name;
        });

        if (existingProduct) {
            existingProduct.quantity += quantity;
        } else {
            cart.push({
                name: selectedProduct.name,
                price: Number(selectedProduct.price),
                image: selectedProduct.image,
                quantity: quantity
            });
        }

        localStorage.setItem("shopZoneCart", JSON.stringify(cart));

        alert("Product added to cart successfully!");
    });

});
