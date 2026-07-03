import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import api from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import StripePaymentForm from "../components/StripePaymentForm";
import toast from "react-hot-toast";

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

export default function CheckoutPage() {
  const { user } = useAuth();
  const { totals, clear } = useCart();
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({
    fullName: user?.name || "",
    street: "", city: "", state: "", zip: "", country: "US", phone: "",
  });
  const [order, setOrder] = useState(null);
  const [clientSecret, setClientSecret] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (!user) {
    navigate("/login");
    return null;
  }

  const placeOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.post("/orders", {
        shippingAddress: address,
        paymentMethod: "stripe",
      });
      setOrder(data.order);
      setClientSecret(data.clientSecret);
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not place order");
    } finally {
      setLoading(false);
    }
  };

  const onPaymentSuccess = async (paymentIntent) => {
    try {
      await api.post(`/orders/${order._id}/pay`, {
        paymentIntentId: paymentIntent.id,
        status: paymentIntent.status,
        email: paymentIntent.receipt_email || user.email,
      });
      await clear();
      setStep(3);
      toast.success("Payment successful!");
      setTimeout(() => navigate(`/orders/${order._id}`), 1500);
    } catch (err) {
      toast.error("Could not finalize order");
    }
  };

  return (
    <div className="container" style={{ padding: "1.5rem 1rem 4rem" }}>
      <h1>Checkout</h1>

      {step === 1 && (
        <div className="grid cols-2" style={{ alignItems: "start" }}>
          <form className="card" onSubmit={(e) => { e.preventDefault(); placeOrder(); }}>
            <h3 style={{ marginTop: 0 }}>Shipping address</h3>
            <div className="field">
              <label>Full name</label>
              <input className="input" required value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} />
            </div>
            <div className="field">
              <label>Street</label>
              <input className="input" required value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
            </div>
            <div className="grid cols-2">
              <div className="field">
                <label>City</label>
                <input className="input" required value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
              </div>
              <div className="field">
                <label>State / Region</label>
                <input className="input" required value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
              </div>
            </div>
            <div className="grid cols-2">
              <div className="field">
                <label>ZIP / Postal</label>
                <input className="input" required value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })} />
              </div>
              <div className="field">
                <label>Country</label>
                <input className="input" required value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
              </div>
            </div>
            <div className="field">
              <label>Phone (optional)</label>
              <input className="input" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Placing order…" : "Continue to payment"}
            </button>
          </form>

          <aside className="card">
            <h3 style={{ marginTop: 0 }}>Order summary</h3>
            <p className="row between"><span>Items</span><span>${totals.itemsPrice.toFixed(2)}</span></p>
            {totals.discountAmount > 0 && <p className="row between" style={{ color: "var(--success)" }}><span>Discount</span><span>−${totals.discountAmount.toFixed(2)}</span></p>}
            <p className="row between"><span>Shipping</span><span>${totals.shippingPrice.toFixed(2)}</span></p>
            <p className="row between"><span>Tax</span><span>${totals.taxPrice.toFixed(2)}</span></p>
            <hr style={{ border: 0, borderTop: "1px solid var(--gray-200)" }} />
            <p className="row between" style={{ fontSize: "1.1rem", fontWeight: 700 }}><span>Total</span><span>${totals.totalPrice.toFixed(2)}</span></p>
          </aside>
        </div>
      )}

      {step === 2 && clientSecret && (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <StripePaymentForm
            amount={totals.totalPrice}
            onSuccess={onPaymentSuccess}
            onBack={() => setStep(1)}
          />
        </Elements>
      )}

      {step === 3 && (
        <div className="card" style={{ textAlign: "center" }}>
          <h2>✅ Thank you for your order!</h2>
          <p>Order number: <strong>{order?.orderNumber}</strong></p>
          <p>Redirecting to order details…</p>
        </div>
      )}
    </div>
  );
}
