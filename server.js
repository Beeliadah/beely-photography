const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Email configuration (you'll need to set up your email service)
const transporter = nodemailer.createTransporter({
    service: 'gmail', // or your email service
    auth: {
        user: 'beeliadahlokwang@gmail.com',
        pass: 'your-email-password' // Use app-specific password for security
    }
});

// Booking endpoint
app.post('/api/bookings', async (req, res) => {
    try {
        const { name, email, phone, sessionType, date, message } = req.body;

        // Send confirmation email to client
        const clientMailOptions = {
            from: 'beeliadahlokwang@gmail.com',
            to: email,
            subject: 'Photography Session Booking Confirmation',
            html: `
                <h2>Thank you for your booking request, ${name}!</h2>
                <p>We have received your request for a ${sessionType} session on ${date}.</p>
                <p>We will contact you at ${phone} within 24 hours to confirm your booking.</p>
                <br>
                <p>Best regards,<br>Beelia Dahlokwang Photography</p>
            `
        };

        // Send notification email to yourself
        const adminMailOptions = {
            from: 'beeliadahlokwang@gmail.com',
            to: 'beeliadahlokwang@gmail.com',
            subject: 'New Photography Booking Request',
            html: `
                <h2>New Booking Request</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Session Type:</strong> ${sessionType}</p>
                <p><strong>Preferred Date:</strong> ${date}</p>
                <p><strong>Message:</strong> ${message || 'No special requests'}</p>
            `
        };

        await transporter.sendMail(clientMailOptions);
        await transporter.sendMail(adminMailOptions);

        res.json({ success: true, message: 'Booking request sent successfully!' });
    } catch (error) {
        console.error('Error processing booking:', error);
        res.status(500).json({ success: false, message: 'Error processing booking request' });
    }
});

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});