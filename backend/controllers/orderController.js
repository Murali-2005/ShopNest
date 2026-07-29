const Order = require('../models/order');
const sendEmail = require('../utils/sendEmail');

// Create new order
const createOrder = async (req, res) => {
    try {
        const { items, totalAmount, address, paymentId } = req.body;

        if (!items || !totalAmount || !address || items.length === 0) {
            return res.status(400).json({ message: 'Invalid order data' });
        } else {
            const mappedItems = items.map(item => ({
                productId: item.productId,
                quantity: item.qty || item.quantity || 1,
                price: item.price
            }));

            let addressString = '';
            let shippingInfo = {};

            if (typeof address === 'object') {
                addressString = `${address.street || ''}, ${address.city || ''}, ${address.postalCode || ''}, ${address.country || ''}`.trim().replace(/^,\s*|,\s*$/g, '');
                shippingInfo = {
                    fullName: address.fullName,
                    street: address.street,
                    city: address.city,
                    postalCode: Number(address.postalCode) || undefined
                };
            } else {
                addressString = address;
            }

            const order = new Order({
                user: req.user._id,
                items: mappedItems,
                totalAmount,
                address: addressString,
                shippingInfo,
                paymentId,
            });

            const message = `Your order has been placed successfully. Your order number is ${order._id}`;

            await order.save();

            try {
                await sendEmail(
                    req.user.email,
                    'Order Created',
                    message
                );
            } catch (emailError) {
                console.error('Failed to send order confirmation email:', emailError);
                // Order still created, just email failed
            }

            return res.status(201).json({ message: 'Order created Successfully', order });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('items.productId', 'name price').populate('user', 'name email');
        return res.status(200).json({ message: 'All orders fetched successfully', orders });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server error' });

    }

};

const myOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id }).populate('items.productId', 'name price');
        return res.status(200).json({ message: 'My orders fetched successfully', orders });

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Server error' });

    }
};


const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.id);
        if (order) {
            order.status = status ? status.toLowerCase() : order.status;
            await order.save();
            return res.status(201).json({ message: 'order status updated Successfully', order });
        }
        else {
            return res.status(404).json({ message: 'No such order found' });

        }

    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Error updating order status', error: error.message });
    }

};




module.exports = { createOrder, getOrders, myOrders, updateOrderStatus };
