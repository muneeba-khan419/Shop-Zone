
const API_BASE_URL = "https://shop-zone-production.up.railway.app";

document.addEventListener("DOMContentLoaded", function () {

    // ==========================================
    // 1. LOGIN / LOGOUT
    // ==========================================

    const loginLink = document.getElementById("login-link");
    const logoutButton = document.getElementById("logout-button");

    function updateLoginStatus() {
        const savedUser = localStorage.getItem("shopZoneUser");

        if (loginLink && logoutButton) {
            if (savedUser) {
                loginLink.style.display = "none";
                logoutButton.style.display = "inline";
            } else {
                loginLink.style.display = "inline";
                logoutButton.style.display = "none";
            }
        }
    }

    updateLoginStatus();

    if (logoutButton) {
        logoutButton.addEventListener("click", function (event) {
            event.preventDefault();

            localStorage.removeItem("shopZoneUser");
            localStorage.removeItem("shopZoneToken");

            alert("You have logged out successfully!");

            window.location.reload();
        });
    }

    // ==========================================
    // 2. SHOPPING CART
    // ==========================================

    let cart = [];

    try {
        cart = JSON.parse(localStorage.getItem("shopZoneCart")) || [];

        if (!Array.isArray(cart)) {
            cart = [];
        }
    } catch (error) {
        cart = [];
    }

    const cartButton = document.querySelector(".cart");
    const cartCount = document.querySelector(".cart-count");

    const cartPanel = document.createElement("div");
    cartPanel.id = "shopzone-cart-panel";

    cartPanel.style.cssText = `
        display: none;
        position: fixed;
        top: 0;
        right: 0;
        width: 360px;
        max-width: 90%;
        height: 100vh;
        background: white;
        z-index: 99999;
        padding: 20px;
        box-sizing: border-box;
        overflow-y: auto;
        box-shadow: 0 0 15px rgba(0,0,0,0.25);
    `;

    document.body.appendChild(cartPanel);

    function updateCart() {

        localStorage.setItem("shopZoneCart", JSON.stringify(cart));

        const totalItems = cart.reduce(function (total, item) {
            return total + Number(item.quantity || 0);
        }, 0);

        if (cartCount) {
            cartCount.textContent = totalItems;
        }
    }

    function showCart() {

        cartPanel.innerHTML = "";

        const heading = document.createElement("h2");
        heading.textContent = "My Shopping Cart";

        const closeButton = document.createElement("button");
        closeButton.textContent = "×";

        closeButton.style.cssText = `
            float: right;
            border: none;
            background: none;
            font-size: 28px;
            cursor: pointer;
        `;

        closeButton.addEventListener("click", function () {
            cartPanel.style.display = "none";
        });

        cartPanel.append(closeButton, heading);

        let total = 0;

        if (cart.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "Your cart is empty.";
            cartPanel.appendChild(emptyMessage);
        }

        cart.forEach(function (item, index) {

            const itemPrice = Number(item.price) || 0;
            const itemQuantity = Number(item.quantity) || 0;

            total += itemPrice * itemQuantity;

            const product = document.createElement("div");

            product.style.cssText = `
                display: flex;
                gap: 10px;
                padding: 15px 0;
                border-bottom: 1px solid #ddd;
                align-items: center;
            `;

            const image = document.createElement("img");
            image.src = item.image || "";
            image.alt = item.name || "Product";

            image.style.cssText = `
                width: 70px;
                height: 70px;
                object-fit: cover;
            `;

            const details = document.createElement("div");

            const name = document.createElement("h4");
            name.textContent = item.name;

            const price = document.createElement("p");
            price.textContent = "$" + itemPrice.toFixed(2);

            const quantity = document.createElement("p");
            quantity.textContent = "Quantity: " + itemQuantity;

            const removeButton = document.createElement("button");
            removeButton.textContent = "Remove";

            removeButton.style.cssText = `
                color: red;
                border: none;
                background: none;
                cursor: pointer;
            `;

            removeButton.addEventListener("click", function () {
                cart.splice(index, 1);
                updateCart();
                showCart();
            });

            details.append(name, price, quantity, removeButton);
            product.append(image, details);
            cartPanel.appendChild(product);
        });

        const totalPrice = document.createElement("h3");
        totalPrice.textContent = "Total: $" + total.toFixed(2);

        cartPanel.appendChild(totalPrice);

        const checkoutButton = document.createElement("button");
        checkoutButton.textContent = "Proceed to Checkout";

        checkoutButton.style.cssText = `
            width: 100%;
            padding: 12px;
            background: #17203d;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
        `;

        // CHECKOUT

        checkoutButton.addEventListener("click", async function () {

            if (cart.length === 0) {
                alert("Your cart is empty!");
                return;
            }

            let savedUser;

            try {
                savedUser = JSON.parse(
                    localStorage.getItem("shopZoneUser")
                );
            } catch (error) {
                savedUser = null;
            }

            const savedToken = localStorage.getItem("shopZoneToken");

            if (!savedUser || !savedToken) {
                alert("Please login before placing an order.");
                window.location.href = "login.html";
                return;
            }

            const customerName = savedUser.name;
            const customerEmail = savedUser.email;

            if (!customerName || !customerName.trim()) {
                alert("Please login again.");
                return;
            }

            const address = prompt("Enter your delivery address:");

            if (!address || !address.trim()) {
                alert("Please enter your delivery address.");
                return;
            }

            try {

                for (const item of cart) {

                    const response = await fetch(
                        `${API_BASE_URL}/api/orders`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                customerName: customerName.trim(),
                                productName: item.name,
                                customerEmail: customerEmail,
                                price: item.price,
                                quantity: item.quantity,
                                address: address.trim()
                            })
                        }
                    );

                    if (!response.ok) {
                        throw new Error("Order could not be placed.");
                    }
                }

                alert("Your order has been placed successfully!");

                cart = [];
                updateCart();
                showCart();

            } catch (error) {

                console.error("Checkout Error:", error);
                alert("Something went wrong: " + error.message);

            }
        });

        cartPanel.appendChild(checkoutButton);
    }

    // Open Cart

    if (cartButton) {

        cartButton.style.cursor = "pointer";

        cartButton.addEventListener("click", function () {
            showCart();
            cartPanel.style.display = "block";
        });
    }

    updateCart();

    // ==========================================
    // 3. LOAD PRODUCTS FROM MONGODB
    // ==========================================

    const productContainer = document.querySelector(".product-container");

    async function loadProducts() {

        if (!productContainer) return;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/products`
            );

            if (!response.ok) {
                throw new Error("Unable to load products from database.");
            }

            const adminProducts = await response.json();

            if (!Array.isArray(adminProducts)) {
                throw new Error("Invalid product data received.");
            }

            adminProducts.forEach(function (product) {

                const card = document.createElement("div");
                card.className = "product-card";

                const image = document.createElement("img");
                image.src = product.image || "";
                image.alt = product.name || "Product";

                const name = document.createElement("h3");
                name.textContent = product.name || "Unnamed Product";

                const price = document.createElement("p");
                price.className = "price";
                price.textContent = "$" + Number(product.price || 0).toFixed(2);

                const rating = document.createElement("p");
                rating.className = "rating";
                rating.textContent = "★★★★★";

                const button = document.createElement("button");
                button.type = "button";
                button.textContent = "Add to Cart";

                const detailsButton = document.createElement("button");
                detailsButton.type = "button";
                detailsButton.textContent = "View Details";

                detailsButton.addEventListener("click", function (event) {
                    event.stopPropagation();

                    window.location.href =
                        "product-details.html?id=" + product._id;
                });

                card.append(
                    image,
                    name,
                    price,
                    rating,
                    button,
                    detailsButton
                );

                productContainer.appendChild(card);
            });

        } catch (error) {

            console.error("Product Loading Error:", error);
            alert(error.message);

        }
    }

    loadProducts();

    // ==========================================
    // 4. ADD PRODUCTS TO CART
    // ==========================================

    if (productContainer) {

        productContainer.addEventListener("click", function (event) {

            const button = event.target.closest("button");

            if (!button || button.textContent.trim() !== "Add to Cart") {
                return;
            }

            const card = button.closest(".product-card");

            if (!card) return;

            const nameElement = card.querySelector("h3");
            const priceElement = card.querySelector(".price");
            const imageElement = card.querySelector("img");

            if (!nameElement || !priceElement || !imageElement) {
                return;
            }

            const productName = nameElement.textContent.trim();

            const productPrice = parseFloat(
                priceElement.textContent.replace(/[^0-9.]/g, "")
            );

            const productImage = imageElement.getAttribute("src");

            if (!productName || isNaN(productPrice)) {
                alert("Product information is incomplete.");
                return;
            }

            const existingProduct = cart.find(function (item) {
                return item.name === productName;
            });

            if (existingProduct) {
                existingProduct.quantity++;
            } else {
                cart.push({
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1
                });
            }

            updateCart();

            alert(productName + " added to cart!");
        });
    }

    // ==========================================
    // 5. PRODUCT SEARCH
    // ==========================================

    const searchInput = document.querySelector(".search-box input");

    if (searchInput) {

        searchInput.addEventListener("input", function () {

            const searchValue = searchInput.value.toLowerCase().trim();

            const products = document.querySelectorAll(".product-card");

            products.forEach(function (product) {

                const productName =
                    product.querySelector("h3").textContent.toLowerCase();

                product.style.display =
                    productName.includes(searchValue) ? "" : "none";
            });
        });

        searchInput.addEventListener("keydown", function (event) {

            if (event.key === "Enter" && searchInput.value.trim() !== "") {

                const popularSection =
                    document.querySelector(".popular-products");

                if (popularSection) {
                    popularSection.scrollIntoView({
                        behavior: "smooth"
                    });
                }
            }
        });
    }

    // ==========================================
    // 6. CUSTOMER REVIEWS
    // ==========================================

    const reviewForm = document.querySelector(".write-review form");

    if (reviewForm) {

        const submitReviewButton = reviewForm.querySelector("button");

        if (submitReviewButton) {

            submitReviewButton.addEventListener("click", async function (event) {

                event.preventDefault();

                const name = document.querySelector("#customer-name").value.trim();
                const email = document.querySelector("#customer-email").value.trim();
                const rating = Number(document.querySelector("#customer-rating").value);
                const reviewText = document.querySelector("#customer-review").value.trim();

                if (!name || !email || !rating || !reviewText) {
                    alert("Please fill in all review fields.");
                    return;
                }

                if (!document.querySelector("#customer-email").checkValidity()) {
                    alert("Please enter a valid email address.");
                    return;
                }

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/api/reviews`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                name,
                                email,
                                rating,
                                reviewText
                            })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Review could not be saved.");
                    }

                    const reviewCard = document.createElement("div");
                    reviewCard.className = "review-card";

                    const stars = document.createElement("div");
                    stars.className = "stars";
                    stars.textContent = "★".repeat(rating);

                    const paragraph = document.createElement("p");
                    paragraph.textContent = reviewText;

                    const customerName = document.createElement("h3");
                    customerName.textContent = name;

                    const verified = document.createElement("span");
                    verified.textContent = "New Customer Review";

                    reviewCard.append(stars, paragraph, customerName, verified);

                    document.querySelector(".review-container").appendChild(reviewCard);

                    reviewForm.reset();

                    alert("Thank you! Your review has been saved successfully.");

                } catch (error) {

                    console.error("Review Error:", error);
                    alert(error.message);

                }
            });
        }
    }

    // ==========================================
    // 7. HERO IMAGE SLIDER
    // ==========================================

    const heroSlides = document.querySelectorAll(".hero-slide");

    if (heroSlides.length > 1) {

        let currentSlide = 0;

        setInterval(function () {

            heroSlides[currentSlide].classList.remove("active");

            currentSlide++;

            if (currentSlide >= heroSlides.length) {
                currentSlide = 0;
            }

            heroSlides[currentSlide].classList.add("active");

        }, 4000);
    }

    // ==========================================
    // 8. NEWSLETTER SUBSCRIPTION
    // ==========================================

    const newsletter = document.querySelector(".newsletter");

    if (newsletter) {

        const emailInput = newsletter.querySelector('input[type="email"]');
        const subscribeButton = newsletter.querySelector("button");

        if (emailInput && subscribeButton) {

            subscribeButton.addEventListener("click", async function (event) {

                event.preventDefault();

                const email = emailInput.value.trim();

                if (!email) {
                    alert("Please enter your email address.");
                    return;
                }

                if (!emailInput.checkValidity()) {
                    alert("Please enter a valid email address.");
                    return;
                }

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/api/newsletter`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({ email })
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(data.message || "Subscription failed.");
                    }

                    alert("Thank you for subscribing to ShopZone!");

                    emailInput.value = "";

                } catch (error) {

                    alert(error.message);
                    console.error("Newsletter Error:", error);

                }
            });
        }
    }

    // ==========================================
    // 9. NAVIGATION ACTIVE LINK
    // ==========================================

    const navLinks = document.querySelectorAll(".navigation a");

    navLinks.forEach(function (link) {

        link.addEventListener("click", function () {

            navLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            link.classList.add("active");
        });
    });

    // ==========================================
    // 10. SMOOTH SCROLL
    // ==========================================

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {

        link.addEventListener("click", function (event) {

            const target = document.querySelector(link.getAttribute("href"));

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth"
                });
            }
        });
    });

    console.log("Welcome to ShopZone!");
    console.log("ShopZone JavaScript is working!");

});

// ==========================================
// 11. LOAD SAVED REVIEWS FROM MONGODB
// ==========================================

async function loadReviews() {

    try {

        const response = await fetch(`${API_BASE_URL}/api/reviews`);

        if (!response.ok) {
            throw new Error("Could not load reviews.");
        }

        const reviews = await response.json();

        const reviewContainer = document.querySelector(".review-container");

        if (!reviewContainer) return;

        reviews.forEach(function (review) {

            const reviewCard = document.createElement("div");
            reviewCard.className = "review-card";

            const stars = document.createElement("div");
            stars.className = "stars";
            stars.textContent = "★".repeat(Number(review.rating) || 0);

            const paragraph = document.createElement("p");
            paragraph.textContent = review.reviewText;

            const customerName = document.createElement("h3");
            customerName.textContent = review.name;

            const verified = document.createElement("span");
            verified.textContent = "New Customer Review";

            reviewCard.append(stars, paragraph, customerName, verified);

            reviewContainer.appendChild(reviewCard);
        });

    } catch (error) {

        console.error("Error loading reviews:", error);
    }
}

loadReviews();
