# Admin Upgrade & Payment System

## Overview

TaskMan now features a premium admin upgrade system with payment processing. Users can upgrade from Developer/Manager roles to Admin with a paid subscription.

---

## How It Works

### 1. **User Registration**
- Users register normally through `/register`
- Choose between **Developer** or **Manager** role (free)
- Cannot select Admin during registration

### 2. **Admin Upgrade Process**
- Logged-in users visit `/upgrade-to-admin`
- Choose from 3 pricing plans:
  - **Monthly**: $49.99/month
  - **Yearly**: $499.99/year (save $100)
  - **Lifetime**: $1,999.99 one-time payment
- Complete payment
- Account automatically upgraded to Admin

### 3. **Admin Login**
- Dedicated admin login page at `/admin-login`
- Enhanced security messaging
- Only admin users can access admin dashboard

---

## Routes

### Frontend Routes

```javascript
/login                  // Regular user login
/admin-login           // Dedicated admin login portal
/register              // User registration (Developer/Manager)
/upgrade-to-admin      // Premium upgrade page with payment
/admin                 // Admin dashboard (requires admin role)
```

### Backend API Routes

```javascript
POST /api/v1/auth/register           // Register new user
POST /api/v1/auth/login              // User login
POST /api/v1/auth/upgrade-to-admin   // Process admin upgrade
GET  /api/v1/auth/me                 // Get current user
```

---

## Pricing Plans

### Monthly Plan - $49.99/month
✅ Full admin dashboard access
✅ User management capabilities
✅ Analytics and reporting
✅ Project oversight for all teams
✅ Priority support
✅ Advanced security features

### Yearly Plan - $499.99/year ⭐ POPULAR
✅ All monthly features
✅ 2 months free (save $100)
✅ Dedicated account manager
✅ Custom training session
✅ Priority feature requests

### Lifetime Plan - $1,999.99 one-time
✅ All yearly features
✅ Pay once, use forever
✅ No recurring payments
✅ Future updates included
✅ VIP support channel
✅ Early access to new features

---

## Payment Methods

Currently supported:
- 💳 **Credit Card** (default)
- 🅿️ **PayPal** (coming soon)
- 🏦 **Bank Transfer** (coming soon)

---

## Technical Implementation

### Frontend Components

**1. UpgradeToAdmin.jsx**
- Pricing plan selector
- Payment form with card validation
- Order summary
- Payment processing

**2. AdminLogin.jsx**
- Dedicated admin login portal
- Enhanced security UI
- Link to upgrade page

### Backend Controller

**upgradeToAdmin (authController.js)**
```javascript
- Validates user is not already admin
- Validates plan and payment amount
- Processes payment (TODO: integrate real gateway)
- Upgrades user role to admin
- Returns transaction details
```

### Security Features

1. **Payment Validation**
   - Plan verification
   - Amount validation
   - Secure card processing

2. **Role Verification**
   - Cannot upgrade if already admin
   - Requires authentication
   - Transaction logging

3. **Encryption**
   - 256-bit SSL encryption
   - Secure payment processing
   - No card storage on servers

---

## User Flow Diagram

```
┌─────────────────┐
│  User Registers │
│ (Dev/Manager)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Uses App as     │
│ Dev/Manager     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Wants Admin     │
│ Features?       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Visit Upgrade   │
│ Page            │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Select Plan &   │
│ Pay             │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Role Upgraded   │
│ to Admin        │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Access Admin    │
│ Dashboard       │
└─────────────────┘
```

---

## Admin Features (What You Get)

### 1. **User Management**
- View all registered users
- Change user roles
- Delete users
- User performance analytics

### 2. **Project Oversight**
- View all projects across organization
- See all team members
- Change member roles in projects
- View project statistics and metrics

### 3. **Task Management**
- View all tasks with deadlines
- Edit task deadlines
- See overdue tasks
- Task completion analytics

### 4. **Analytics Dashboard**
- User statistics by role
- Task completion rates
- Project progress metrics
- Performance tracking

### 5. **Advanced Features**
- Activity logging
- Audit trails
- System-wide reports
- Priority support access

---

## FAQ

### Q: Can I get a refund?
**A:** Yes, we offer a 30-day money-back guarantee for all plans.

### Q: What payment methods do you accept?
**A:** Currently credit cards. PayPal and bank transfer coming soon.

### Q: Can I upgrade from monthly to yearly?
**A:** Yes, contact support to upgrade plans and get credit for remaining time.

### Q: Is my payment information secure?
**A:** Yes, we use 256-bit encryption and industry-standard security.

### Q: What happens if I cancel?
**A:** You keep admin access until the end of your billing period, then downgrade to previous role.

### Q: Can I try admin features before buying?
**A:** We offer a 7-day free trial (TODO: implement trial system).

---

## For Developers

### Integrating Real Payment Gateway

Current implementation uses simulated payment. To integrate real payment:

**1. Install Payment SDK (Stripe example)**
```bash
npm install stripe
```

**2. Update authController.js**
```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

exports.upgradeToAdmin = async (req, res) => {
  // Create Stripe payment intent
  const paymentIntent = await stripe.paymentIntents.create({
    amount: amount * 100, // Convert to cents
    currency: 'usd',
    metadata: { userId: req.user.id, plan },
  });
  
  // Verify payment
  if (paymentIntent.status === 'succeeded') {
    // Upgrade user
    user.role = 'admin';
    await user.save();
  }
};
```

**3. Add Environment Variables**
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
```

**4. Frontend Payment Processing**
```javascript
// Use Stripe Elements for secure card input
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
```

---

## Database Schema Addition

Consider adding a Payment/Subscription model:

```javascript
const PaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['monthly', 'yearly', 'lifetime'], required: true },
  amount: { type: Number, required: true },
  paymentMethod: { type: String, required: true },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  transactionId: String,
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  createdAt: { type: Date, default: Date.now },
});
```

---

## Testing

### Test Admin Upgrade

1. Register a new user as Developer
2. Login with that user
3. Visit `/upgrade-to-admin`
4. Select a plan
5. Enter test card: `4242 4242 4242 4242`
6. Expiry: Any future date
7. CVV: Any 3 digits
8. Click "Pay & Upgrade"
9. Verify user is now admin
10. Login at `/admin-login`
11. Access admin dashboard

---

## Security Considerations

### ⚠️ Important

1. **Never** expose secret keys in frontend code
2. Always validate payment on backend
3. Log all transactions for audit trail
4. Implement rate limiting on payment endpoints
5. Use HTTPS in production
6. Implement fraud detection
7. Store minimal payment data (PCI compliance)
8. Send email confirmations for all transactions

---

## Future Enhancements

- [ ] Free trial period (7 days)
- [ ] Coupon/discount codes
- [ ] Team/enterprise pricing
- [ ] Multiple payment methods
- [ ] Automatic subscription renewal
- [ ] Invoice generation
- [ ] Usage-based billing
- [ ] Referral program
- [ ] Admin role permissions (super admin, admin, etc.)

---

## Support

For payment issues or upgrade questions:
- Email: billing@taskman.io
- Support: /admin → Contact Support
- Documentation: /docs/admin-upgrade
