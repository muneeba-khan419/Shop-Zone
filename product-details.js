
document.addEventListener("DOMContentLoaded", async function () {

    const API_BASE_URL = "https://shop-zone-production.up.railway.app";

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    const image = document.getElementById("detail-image");
    const name = document.getElementById("detail-name");
    const price = document.getElementById("detail-price");
    const description = document.getElementById("detail-description");
    const quantityInput = document.getElementById("detail-quantity");
    const addButton = document.getElementById("detail-add-cart");

    let selectedProduct = null;

    // Check HTML elements
    if (!image || !name || !price || !description || !quantityInput || !addButton) {
        console.error("Product details HTML elements are missing.");
        return;
    }

    // Load product from database
    try {
        const response = await fetch(`${API_BASE_URL}/api/products`);

        if (!response.ok) {
            throw new Error("Products could not load");
        }

        const products = await response.json();

        selectedProduct = products.find(function (product) {
            return String(product._id) === String(productId);
        });

        if (!selectedProduct) {
            name.textContent = "Product not found";
            description.textContent = "This product is not available.";
            addButton.disabled = true;
            return;
        }

        image.src = selectedProduct.image;
        image.alt = selectedProduct.name;

        name.textContent = selectedProduct.name;
        price.textContent = "$" + Number(selectedProduct.price).toFixed(2);

        description.textContent =
            selectedProduct.description || "No description available.";

        addButton.disabled = false;

    } catch (error) {
        console.error("Product Loading Error:", error);
        name.textContent = "Unable to load product";
        description.textContent = "Please try again later.";
        addButton.disabled = true;
        return;
    }

    // Add to Cart
    addButton.addEventListener("click", function () {

        if (!selectedProduct) {
            alert("Product is not available!");
            return;
        }

        let cart = [];

        try {
            cart = JSON.parse(localStorage.getItem("shopZoneCart")) || [];

            if (!Array.isArray(cart)) {
                cart = [];
            }
        } catch (error) {
            cart = [];
        }

        const quantity = Math.max(
            1,
            parseInt(quantityInput.value, 10) || 1
        );

        const existingProduct = cart.find(function (item) {
            return String(item.name) === String(selectedProduct.name);
        });

        if (existingProduct) {
            existingProduct.quantity =
                Number(existingProduct.quantity || 0) + quantity;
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

        addButton.textContent = "Added to Cart!";

        setTimeout(function () {
            addButton.textContent = "Add to Cart";
        }, 1500);

    });

});
