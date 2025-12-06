import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import Navbar from '../components/Navbar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const UpgradeToAdmin = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState('monthly');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardDetails, setCardDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
  });

  const plans = {
    monthly: {
      name: 'Monthly Admin Access',
      price: 49.99,
      billing: 'per month',
      features: [
        'Full admin dashboard access',
        'User management capabilities',
        'Analytics and reporting',
        'Project oversight for all teams',
        'Priority support',
        'Advanced security features',
      ],
    },
    yearly: {
      name: 'Yearly Admin Access',
      price: 499.99,
      billing: 'per year',
      savings: 'Save $100/year',
      features: [
        'All monthly features included',
        'Annual billing discount',
        '2 months free',
        'Dedicated account manager',
        'Custom training session',
        'Priority feature requests',
      ],
    },
    lifetime: {
      name: 'Lifetime Admin Access',
      price: 1999.99,
      billing: 'one-time payment',
      savings: 'Best value - Pay once, use forever',
      features: [
        'All yearly features included',
        'Lifetime access guarantee',
        'No recurring payments',
        'Future feature updates included',
        'VIP support channel',
        'Early access to new features',
      ],
    },
  };

  const handleCardChange = (e) => {
    let value = e.target.value;
    
    // Format card number with spaces
    if (e.target.name === 'cardNumber') {
      value = value.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
      if (value.length > 19) return;
    }
    
    // Format expiry date
    if (e.target.name === 'expiryDate') {
      value = value.replace(/\D/g, '').replace(/(\d{2})(\d{0,2})/, '$1/$2');
      if (value.length > 5) return;
    }
    
    // Limit CVV
    if (e.target.name === 'cvv') {
      value = value.replace(/\D/g, '');
      if (value.length > 4) return;
    }
    
    setCardDetails({
      ...cardDetails,
      [e.target.name]: value,
    });
  };

  const handleUpgrade = async (e) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }

    if (user.role === 'admin') {
      toast.error('You are already an admin');
      navigate('/admin');
      return;
    }

    // Validate payment details
    if (paymentMethod === 'card') {
      if (!cardDetails.cardNumber || !cardDetails.cardName || !cardDetails.expiryDate || !cardDetails.cvv) {
        toast.error('Please fill in all card details');
        return;
      }
      
      if (cardDetails.cardNumber.replace(/\s/g, '').length !== 16) {
        toast.error('Invalid card number');
        return;
      }
    }

    setLoading(true);

    try {
      // Simulate payment processing (replace with real payment gateway)
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Process upgrade
      const response = await axios.post(
        `${API_URL}/api/v1/auth/upgrade-to-admin`,
        {
          plan: selectedPlan,
          paymentMethod,
          amount: plans[selectedPlan].price,
        },
        { withCredentials: true }
      );

      toast.success('Payment successful! Welcome to admin access.');
      toast.success('Your account has been upgraded to admin');
      
      // Reload user data
      window.location.href = '/admin';
      
    } catch (error) {
      const message = error.response?.data?.message || 'Upgrade failed. Please try again.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">Upgrade to Admin Access</h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-600">Unlock powerful features and take control of your organization</p>
        </div>

        {/* Pricing Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
          {Object.entries(plans).map(([key, plan]) => (
            <div
              key={key}
              onClick={() => setSelectedPlan(key)}
              className={`relative cursor-pointer rounded-2xl border-2 p-4 sm:p-6 lg:p-8 transition-all ${
                selectedPlan === key
                  ? 'border-primary-500 bg-primary-50 shadow-lg sm:scale-105'
                  : 'border-gray-200 bg-white hover:border-primary-300'
              }`}
            >
              {key === 'yearly' && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                    Popular
                  </span>
                </div>
              )}
              
              <div className="text-center mb-4 sm:mb-6">
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <div className="flex items-baseline justify-center">
                  <span className="text-3xl sm:text-4xl font-extrabold text-gray-900">${plan.price}</span>
                  <span className="ml-2 text-sm sm:text-base text-gray-600">/{plan.billing}</span>
                </div>
                {plan.savings && (
                  <p className="mt-2 text-green-600 font-semibold">{plan.savings}</p>
                )}
              </div>

              <ul className="space-y-2 sm:space-y-3 mb-4 sm:mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              {selectedPlan === key && (
                <div className="absolute inset-0 border-4 border-primary-500 rounded-2xl pointer-events-none"></div>
              )}
            </div>
          ))}
        </div>

        {/* Payment Form */}
        <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Payment Details</h2>

          <form onSubmit={handleUpgrade} className="space-y-6">
            {/* Payment Method Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Payment Method</label>
              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {[
                  { id: 'card', name: 'Credit Card', icon: '💳' },
                  { id: 'paypal', name: 'PayPal', icon: '🅿️' },
                  { id: 'bank', name: 'Bank Transfer', icon: '🏦' },
                ].map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setPaymentMethod(method.id)}
                    className={`p-2 sm:p-3 lg:p-4 border-2 rounded-lg transition-all ${
                      paymentMethod === method.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">{method.icon}</div>
                    <div className="text-xs sm:text-sm font-medium text-gray-900">{method.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Card Details */}
            {paymentMethod === 'card' && (
              <div className="space-y-4">
                <div>
                  <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
                    Card Number
                  </label>
                  <input
                    id="cardNumber"
                    name="cardNumber"
                    type="text"
                    placeholder="1234 5678 9012 3456"
                    className="input"
                    value={cardDetails.cardNumber}
                    onChange={handleCardChange}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="cardName" className="block text-sm font-medium text-gray-700 mb-1">
                    Cardholder Name
                  </label>
                  <input
                    id="cardName"
                    name="cardName"
                    type="text"
                    placeholder="John Doe"
                    className="input"
                    value={cardDetails.cardName}
                    onChange={handleCardChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Date
                    </label>
                    <input
                      id="expiryDate"
                      name="expiryDate"
                      type="text"
                      placeholder="MM/YY"
                      className="input"
                      value={cardDetails.expiryDate}
                      onChange={handleCardChange}
                      required
                    />
                  </div>
                  <div>
                    <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                      CVV
                    </label>
                    <input
                      id="cvv"
                      name="cvv"
                      type="text"
                      placeholder="123"
                      className="input"
                      value={cardDetails.cvv}
                      onChange={handleCardChange}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'paypal' && (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  You will be redirected to PayPal to complete your payment securely.
                </p>
              </div>
            )}

            {paymentMethod === 'bank' && (
              <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                <p className="text-sm text-gray-800 mb-2">Bank Transfer Details:</p>
                <p className="text-xs text-gray-600">
                  Account: 1234567890<br />
                  Bank: TaskMan Bank<br />
                  Reference: Your email address
                </p>
              </div>
            )}

            {/* Order Summary */}
            <div className="border-t pt-6">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-700">Selected Plan:</span>
                <span className="font-semibold text-gray-900">{plans[selectedPlan].name}</span>
              </div>
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-700">Amount:</span>
                <span className="text-2xl font-bold text-primary-600">${plans[selectedPlan].price}</span>
              </div>
            </div>

            {/* Terms */}
            <div className="flex items-start">
              <input
                type="checkbox"
                id="terms"
                required
                className="mt-1 mr-3"
              />
              <label htmlFor="terms" className="text-sm text-gray-600">
                I agree to the <a href="#" className="text-primary-600 hover:underline">Terms of Service</a> and understand that my account will be upgraded to admin access upon payment confirmation.
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 px-6 rounded-lg text-lg transition-colors disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing Payment...
                </span>
              ) : (
                `Pay $${plans[selectedPlan].price} & Upgrade to Admin`
              )}
            </button>

            {/* Security Note */}
            <div className="text-center">
              <div className="flex items-center justify-center text-sm text-gray-500">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure payment processing with 256-bit encryption
              </div>
            </div>
          </form>
        </div>

        {/* FAQ Section */}
        <div className="mt-12 max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h3>
          <div className="space-y-4">
            {[
              {
                q: 'Can I cancel my subscription anytime?',
                a: 'Yes, you can cancel your monthly or yearly subscription at any time. Lifetime purchases are non-refundable.',
              },
              {
                q: 'What happens to my data if I downgrade?',
                a: 'Your data remains intact. You will lose admin privileges but retain access as a manager or developer.',
              },
              {
                q: 'Is my payment information secure?',
                a: 'Yes, we use industry-standard encryption and never store your full card details on our servers.',
              },
              {
                q: 'Do you offer refunds?',
                a: 'We offer a 30-day money-back guarantee for all subscription plans.',
              },
            ].map((faq, index) => (
              <details key={index} className="bg-white rounded-lg p-4 shadow-sm">
                <summary className="font-semibold text-gray-900 cursor-pointer">{faq.q}</summary>
                <p className="mt-2 text-gray-600">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UpgradeToAdmin;
