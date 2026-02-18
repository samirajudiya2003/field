const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Could not connect to MongoDB', err));

// Order Schema
const orderSchema = new mongoose.Schema({
    items: [{
        name: String,
        price: Number,
        quantity: Number,
        icon: String
    }],
    totalAmount: Number,
    customerDetails: {
        name: String,
        email: String,
        address: String
    },
    status: { type: String, default: 'Pending' },
    createdAt: { type: Date, default: Date.now }
});

const Order = mongoose.model('Order', orderSchema);

// API Routes
app.post('/api/orders', async (req, res) => {
    try {
        const { items, totalAmount, customerDetails } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Cart is empty' });
        }

        const newOrder = new Order({
            items,
            totalAmount,
            customerDetails
        });

        await newOrder.save();
        res.status(201).json({ message: 'Order placed successfully', orderId: newOrder._id });
    } catch (error) {
        console.error('Error saving order:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

app.get('/api/orders', async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
