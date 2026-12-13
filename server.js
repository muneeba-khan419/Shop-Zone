require("dotenv").config();
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);
const express = require("express");
const mongoose = require("mongoose");

const Order = require("./models/order");
const Review = require("./models/review");
const Newsletter = require("./models/newsletter");
const Product = require("./models/product");


const app = express();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("./models/user");
const PORT = process.env.PORT || 3001;

// Allow server to receive JSON data
app.use(express.json());

// Allow frontend to communicate with backend
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to ShopZone Backend!");
});

// ======================================
// ORDERS
// ======================================

// Save customer order

app.post("/api/orders", async (req, res) => {
    try {
        const {
            customerName,
            customerEmail,
            productName,
            price,
            quantity,
            address
        } = req.body;

        if (!customerName || !customerEmail || !productName || !address ||
            typeof price !== "number" || price <= 0 ||
            !Number.isInteger(quantity) || quantity <= 0) {

            return res.status(400).json({
                message: "Please provide valid order details."
            });
        }

        const newOrder = new Order({
            customerName,
            customerEmail,
            productName,
            price,
            quantity,
            address,
            total: price * quantity,
            status: "Pending"
        });

        await newOrder.save();

        res.status(201).json({
            message: "Order saved successfully!",
            order: newOrder
        });

    } catch (error) {
        res.status(500).json({
            message: "Error saving order.",
            error: error.message
        });
    }
});


// Get all orders
app.get("/api/orders", async (req, res) => {
    try {
        const orders = await Order.find();
        res.json(orders);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching orders.",
            error: error.message
        });
    }
});

// ======================================
// UPDATE ORDER STATUS
// ======================================

app.patch("/api/orders/:id/status", async (req, res) => {
    try {

        const { status } = req.body;
        const orderId = req.params.id;

        // Allowed order statuses
        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        // Validate status
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status."
            });
        }

        // Validate order ID
        if (!mongoose.isValidObjectId(orderId)) {
            return res.status(400).json({
                message: "Invalid order ID."
            });
        }

        // Update order in MongoDB
        const updatedOrder = await Order.findByIdAndUpdate(
            orderId,
            { status: status },
            { new: true, runValidators: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order not found."
            });
        }

        res.json({
            message: "Order status updated successfully!",
            order: updatedOrder
        });

    } catch (error) {

        res.status(500).json({
            message: "Error updating order status.",
            error: error.message
        });

    }
});


// ======================================
// CUSTOMER REVIEWS
// ======================================

// Save customer review
app.post("/api/reviews", async (req, res) => {
    try {
        const {
            name,
            email,
            rating,
            reviewText
        } = req.body;

        if (!name || !email || !reviewText ||
            !Number.isInteger(rating) ||
            rating < 1 || rating > 5) {

            return res.status(400).json({
                message: "Please provide valid review details."
            });
        }

        const newReview = new Review({
            name,
            email,
            rating,
            reviewText
        });

        await newReview.save();

        res.status(201).json({
            message: "Review saved successfully!",
            review: newReview
        });

    } catch (error) {
        res.status(500).json({
            message: "Error saving review.",
            error: error.message
        });
    }
});

// Get all customer reviews
app.get("/api/reviews", async (req, res) => {
    try {
        const reviews = await Review.find();
        res.json(reviews);

    } catch (error) {
        res.status(500).json({
            message: "Error fetching reviews.",
            error: error.message
        });
    }
});
// ==========================================
// NEWSLETTER SUBSCRIPTION
// ==========================================

app.post("/api/newsletter", async (req, res) => {
    try {

        const { email } = req.body;

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                message: "Please enter a valid email address."
            });
        }

        const existingEmail = await Newsletter.findOne({ email });

        if (existingEmail) {
            return res.status(409).json({
                message: "This email is already subscribed."
            });
        }

        const newSubscriber = new Newsletter({ email });

        await newSubscriber.save();

        res.status(201).json({
            message: "Newsletter subscription saved successfully!"
        });

    } catch (error) {

        res.status(500).json({
            message: "Error saving subscription.",
            error: error.message
        });

    }
});

// Get all newsletter subscribers
app.get("/api/newsletter", async (req, res) => {
    try {

        const subscribers = await Newsletter.find();

        res.json(subscribers);

    } catch (error) {

        res.status(500).json({
            message: "Error fetching subscribers.",
            error: error.message
        });

    }
});

 // USER REGISTRATION

app.post("/api/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed.",
            error: error.message
        });
    }
});


// USER LOGIN

app.post("/api/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET || "shopzone_dev_secret_change_before_deployment",
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed.",
            error: error.message
        });
    }
});

// ======================================
// PRODUCT MANAGEMENT
// ======================================

// Get all products
app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({
            message: "Error fetching products.",
            error: error.message
        });
    }
});

// Add new product
app.post("/api/products", async (req, res) => {
    try {
        const { name, price, category, image, description } = req.body;

        if (!name || !category || !image ||
            price === undefined || price === "" ||
            !Number.isFinite(Number(price)) || Number(price) < 0) {
            return res.status(400).json({
                message: "Please provide valid product details."
            });
        }

        const newProduct = new Product({
            name,
            price: Number(price),
            category,
            image,
            description
        });

        await newProduct.save();

        res.status(201).json({
            message: "Product added successfully!",
            product: newProduct
        });
    } catch (error) {
        res.status(500).json({
            message: "Error adding product.",
            error: error.message
        });
    }
});

// Edit product
app.put("/api/products/:id", async (req, res) => {
    try {
        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json(updatedProduct);
    } catch (error) {
        res.status(500).json({
            message: "Error updating product.",
            error: error.message
        });
    }
});

// Delete product
app.delete("/api/products/:id", async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json({
            message: "Product deleted successfully!"
        });
    } catch (error) {
        res.status(500).json({
            message: "Error deleting product.",
            error: error.message
        });
    }
});



// ======================================
// CONNECT DATABASE AND START SERVER
// ======================================

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(
                `ShopZone server running at http://localhost:${PORT}`
            );
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error);
    });
