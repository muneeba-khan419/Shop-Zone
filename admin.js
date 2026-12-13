
const API_BASE_URL = "https://shop-zone-production.up.railway.app";

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // 1. SIDEBAR NAVIGATION
    // =====================================

    const navLinks = document.querySelectorAll(".sidebar-link");
    const sections = document.querySelectorAll(".page-section");

    navLinks.forEach(function (link) {

        link.addEventListener("click", function (event) {

            event.preventDefault();

            navLinks.forEach(function (item) {
                item.classList.remove("active");
            });

            this.classList.add("active");

            const targetId = this.getAttribute("href");

            sections.forEach(function (section) {
                section.style.display = "none";
            });

            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                targetSection.style.display = "block";
            }

            const sidebar = document.querySelector(".sidebar");

            if (sidebar) {
                sidebar.classList.remove("show");
            }

            const heading = document.querySelector(".topbar h1");

            if (heading) {
                heading.textContent =
                    this.querySelector("span").textContent;
            }

        });

    });


    // =====================================
    // 2. MOBILE SIDEBAR
    // =====================================

    const menuBtn = document.getElementById("menu-btn");

    if (menuBtn) {

        menuBtn.addEventListener("click", function () {

            document.querySelector(".sidebar").classList.toggle("show");

        });

    }


    // =====================================
    // 3. PRODUCTS MANAGEMENT
    // =====================================

    const productForm = document.getElementById("product-form");
    const productsList = document.getElementById("products-list");
    const productCount = document.getElementById("product-count");

    let products = [];

    async function loadProducts() {

        if (!productsList) return;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/products`
            );

            if (!response.ok) {
                throw new Error("Products could not be loaded.");
            }

            products = await response.json();

            displayProducts();

        } catch (error) {

            console.log("Products Error:", error);

        }

    }


    function displayProducts() {

        if (!productsList) return;

        productsList.replaceChildren();

        if (productCount) {
            productCount.textContent = products.length + " Products";
        }

        if (products.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.textContent = "No products available yet.";

            row.appendChild(cell);
            productsList.appendChild(row);

            return;
        }

        products.forEach(function (product) {

            const row = document.createElement("tr");

            const imageCell = document.createElement("td");
            const image = document.createElement("img");

            image.src = product.image;
            image.alt = product.name;

            imageCell.appendChild(image);

            const nameCell = document.createElement("td");
            nameCell.textContent = product.name;

            const categoryCell = document.createElement("td");
            categoryCell.textContent = product.category;

            const priceCell = document.createElement("td");
            priceCell.textContent = "$" + product.price;

            const actionCell = document.createElement("td");

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.className = "edit-btn";
            editButton.dataset.id = product._id;

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";
            deleteButton.dataset.id = product._id;

            actionCell.append(editButton, deleteButton);

            row.append(
                imageCell,
                nameCell,
                categoryCell,
                priceCell,
                actionCell
            );

            productsList.appendChild(row);

        });

    }


    // ADD PRODUCT

    if (productForm) {

        productForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name =
                document.getElementById("product-name").value.trim();

            const price = Number(
                document.getElementById("product-price").value
            );

            const category =
                document.getElementById("product-category").value;

            const image =
                document.getElementById("product-image").value.trim();

            const description =
                document.getElementById("product-description").value.trim();

            if (
                !name ||
                !category ||
                !image ||
                !description ||
                !Number.isFinite(price) ||
                price <= 0
            ) {

                alert("Please enter all valid product details.");
                return;

            }

            const newProduct = {
                name: name,
                price: price,
                category: category,
                image: image,
                description: description
            };

            try {

                const response = await fetch(
                    `${API_BASE_URL}/api/products`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(newProduct)
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Product could not be added."
                    );
                }

                alert("Product added to MongoDB successfully!");

                productForm.reset();

                await loadProducts();

            } catch (error) {

                alert(error.message);
                console.log("Add Product Error:", error);

            }

        });

    }


    // EDIT AND DELETE PRODUCTS

    if (productsList) {

        productsList.addEventListener("click", async function (event) {

            const productId = event.target.dataset.id;

            if (!productId) return;

            const product = products.find(function (item) {
                return item._id === productId;
            });

            if (!product) return;


            // EDIT PRODUCT

            if (event.target.classList.contains("edit-btn")) {

                const newName = prompt(
                    "Enter new product name:",
                    product.name
                );

                if (newName === null || !newName.trim()) return;

                const newPrice = prompt(
                    "Enter new product price:",
                    product.price
                );

                if (newPrice === null) return;

                const price = Number(newPrice);

                if (!Number.isFinite(price) || price <= 0) {

                    alert("Please enter a valid price.");
                    return;

                }

                const updatedProduct = {
                    name: newName.trim(),
                    price: price,
                    category: product.category,
                    image: product.image,
                    description: product.description
                };

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/api/products/${productId}`,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify(updatedProduct)
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Product update failed."
                        );
                    }

                    alert("Product updated successfully!");

                    await loadProducts();

                } catch (error) {

                    alert(error.message);
                    console.log(error);

                }

            }


            // DELETE PRODUCT

            if (event.target.classList.contains("delete-btn")) {

                const confirmDelete = confirm(
                    "Are you sure you want to delete this product?"
                );

                if (!confirmDelete) return;

                try {

                    const response = await fetch(
                        `${API_BASE_URL}/api/products/${productId}`,
                        {
                            method: "DELETE"
                        }
                    );

                    const data = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            data.message || "Product deletion failed."
                        );
                    }

                    alert("Product deleted successfully!");

                    await loadProducts();

                } catch (error) {

                    alert(error.message);
                    console.log(error);

                }

            }

        });

    }


    // =====================================
    // 4. LOAD ORDERS FROM MONGODB
    // =====================================

    async function loadOrders() {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/orders`
            );

            if (!response.ok) {
                throw new Error("Orders could not be loaded.");
            }

            const orders = await response.json();

            const ordersList =
                document.getElementById("orders-list");

            const recentOrders =
                document.getElementById("recent-orders");

            if (ordersList) {
                ordersList.innerHTML = "";
            }

            if (recentOrders) {
                recentOrders.innerHTML = "";
            }

            orders.forEach(function (order) {

                // Orders Table

                if (ordersList) {

                    const row = document.createElement("tr");

                    row.innerHTML = `
                        <td>${order.customerName || ""}</td>
                        <td>${order.productName || ""}</td>
                        <td>${order.customerEmail || "Not available"}</td>
                        <td>$${order.price || 0}</td>
                        <td>${order.quantity || 0}</td>
                        <td>$${order.total || 0}</td>
                        <td>${order.address || ""}</td>
                        <td>
                            <select class="order-status">
                                <option value="Pending" ${order.status === "Pending" ? "selected" : ""}>Pending</option>
                                <option value="Processing" ${order.status === "Processing" ? "selected" : ""}>Processing</option>
                                <option value="Shipped" ${order.status === "Shipped" ? "selected" : ""}>Shipped</option>
                                <option value="Delivered" ${order.status === "Delivered" ? "selected" : ""}>Delivered</option>
                                <option value="Cancelled" ${order.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                            </select>
                            <button class="update-status">Update</button>
                        </td>
                    `;

                    ordersList.appendChild(row);

                    const statusSelect =
                        row.querySelector(".order-status");

                    const updateButton =
                        row.querySelector(".update-status");


                    // UPDATE ORDER STATUS

                    updateButton.addEventListener("click", async function () {

                        try {

                            const updateResponse = await fetch(
                                `${API_BASE_URL}/api/orders/${order._id}/status`,
                                {
                                    method: "PATCH",
                                    headers: {
                                        "Content-Type": "application/json"
                                    },
                                    body: JSON.stringify({
                                        status: statusSelect.value
                                    })
                                }
                            );

                            const result = await updateResponse.json();

                            if (!updateResponse.ok) {
                                throw new Error(
                                    result.message || "Status update failed."
                                );
                            }

                            alert("Order status updated successfully!");

                            await loadOrders();

                        } catch (error) {

                            alert(error.message);
                            console.log("Status Update Error:", error);

                        }

                    });

                }


                // RECENT ORDERS

                if (recentOrders) {

                    const recentRow = document.createElement("tr");

                    recentRow.innerHTML = `
                        <td>${order.customerName || ""}</td>
                        <td>${order.customerEmail || "Not available"}</td>
                        <td>${order.productName || ""}</td>
                        <td>$${order.total || 0}</td>
                        <td>${order.status || "Pending"}</td>
                    `;

                    recentOrders.appendChild(recentRow);

                }

            });

            return orders;

        } catch (error) {

            console.log("Error loading orders:", error);
            return [];

        }

    }


    // =====================================
    // 5. LOAD CUSTOMERS
    // =====================================

    async function loadCustomers() {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/orders`
            );

            if (!response.ok) {
                throw new Error("Customers could not be loaded.");
            }

            const orders = await response.json();

            const customersList =
                document.getElementById("customers-list");

            if (!customersList) return;

            customersList.innerHTML = "";

            const customers = [];

            orders.forEach(function (order) {

                const existingCustomer = customers.find(function (customer) {

                    return customer.customerName === order.customerName &&
                        customer.address === order.address;

                });

                if (existingCustomer) {

                    existingCustomer.totalOrders++;

                } else {

                    customers.push({
                        customerName: order.customerName,
                        address: order.address,
                        totalOrders: 1
                    });

                }

            });


            if (customers.length === 0) {

                customersList.innerHTML =
                    '<tr><td colspan="3">No customers available yet.</td></tr>';

                return;

            }


            customers.forEach(function (customer) {

                const row = document.createElement("tr");

                [
                    customer.customerName,
                    customer.address,
                    customer.totalOrders
                ].forEach(function (value) {

                    const cell = document.createElement("td");
                    cell.textContent = value ?? "";

                    row.appendChild(cell);

                });

                customersList.appendChild(row);

            });

        } catch (error) {

            console.log("Customers Error:", error);

        }

    }


    // =====================================
    // 6. LOAD CUSTOMER REVIEWS
    // =====================================

    async function loadReviews() {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/reviews`
            );

            if (!response.ok) {
                throw new Error("Reviews could not be loaded.");
            }

            const reviews = await response.json();

            const reviewsList =
                document.getElementById("reviews-list");

            if (!reviewsList) return [];

            reviewsList.innerHTML = "";

            if (reviews.length === 0) {

                reviewsList.innerHTML =
                    '<tr><td colspan="4">No reviews available yet.</td></tr>';

                return reviews;

            }

            reviews.forEach(function (review) {

                const row = document.createElement("tr");

                [
                    review.name,
                    review.email,
                    review.rating + " / 5",
                    review.reviewText
                ].forEach(function (value) {

                    const cell = document.createElement("td");
                    cell.textContent = value ?? "";

                    row.appendChild(cell);

                });

                reviewsList.appendChild(row);

            });

            return reviews;

        } catch (error) {

            console.log("Reviews Error:", error);
            return [];

        }

    }


    // =====================================
    // 7. LOAD NEWSLETTER SUBSCRIBERS
    // =====================================

    async function loadSubscribers() {

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/newsletter`
            );

            if (!response.ok) {
                throw new Error("Subscribers could not be loaded.");
            }

            const subscribers = await response.json();

            const subscribersList =
                document.getElementById("subscribers-list");

            if (!subscribersList) return [];

            subscribersList.innerHTML = "";

            if (subscribers.length === 0) {

                subscribersList.innerHTML =
                    '<tr><td colspan="2">No subscribers available yet.</td></tr>';

                return subscribers;

            }

            subscribers.forEach(function (subscriber) {

                const row = document.createElement("tr");

                const emailCell = document.createElement("td");
                emailCell.textContent = subscriber.email || "";

                const dateCell = document.createElement("td");

                dateCell.textContent = subscriber.createdAt
                    ? new Date(subscriber.createdAt).toLocaleDateString()
                    : "Not available";

                row.appendChild(emailCell);
                row.appendChild(dateCell);

                subscribersList.appendChild(row);

            });

            return subscribers;

        } catch (error) {

            console.log("Subscribers Error:", error);
            return [];

        }

    }


    // =====================================
    // 8. STORE SETTINGS
    // =====================================

    const settingsForm =
        document.getElementById("settings-form");

    const savedSettings = JSON.parse(
        localStorage.getItem("shopZoneSettings") || "{}"
    );

    if (settingsForm) {

        document.getElementById("store-name").value =
            savedSettings.storeName || "ShopZone";

        document.getElementById("admin-email").value =
            savedSettings.adminEmail || "";

        document.getElementById("store-currency").value =
            savedSettings.currency || "USD";


        settingsForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const settings = {

                storeName:
                    document.getElementById("store-name").value,

                adminEmail:
                    document.getElementById("admin-email").value,

                currency:
                    document.getElementById("store-currency").value

            };

            localStorage.setItem(
                "shopZoneSettings",
                JSON.stringify(settings)
            );

            document.getElementById("settings-message").textContent =
                "Settings saved successfully!";

        });

    }


    // =====================================
    // 9. UPDATE DASHBOARD COUNTS
    // =====================================

    async function updateCounts() {

        const orders = await loadOrders();
        const reviews = await loadReviews();
        const subscribers = await loadSubscribers();

        const totalOrders =
            document.getElementById("total-orders");

        const totalReviews =
            document.getElementById("total-reviews");

        const totalSubscribers =
            document.getElementById("total-subscribers");

        if (totalOrders) {
            totalOrders.textContent = orders.length;
        }

        if (totalReviews) {
            totalReviews.textContent = reviews.length;
        }

        if (totalSubscribers) {
            totalSubscribers.textContent = subscribers.length;
        }

        await loadCustomers();

    }


    // =====================================
    // 10. LOAD ALL DATA
    // =====================================

    loadProducts();
    updateCounts();

    console.log("ShopZone Admin Dashboard Loaded Successfully!");

});
