import React, { useState } from "react";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import toast from "react-hot-toast";

export default function StripePaymentForm({ amount, onSuccess, onBack }) {
  const stripe = useStripe();
  const elements = useElements();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.origin + "/orders" },
      redirect: "if_required",
    });

    if (error) {
      toast.error(error.message || "Payment failed");
      setSubmitting(false);
      return;
    }
    if (paymentIntent && paymentIntent.status === "succeeded") {
      onSuccess(paymentIntent);
    } else {
      toast.error("Payment not completed");
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card" style={{ maxWidth: 520, margin: "0 auto" }}>
      <h3 style={{ marginTop: 0 }}>Pay ${amount.toFixed(2)}</h3>
      <p className="muted" style={{ fontSize: "0.85rem" }}>
        Test card: <code>4242 4242 4242 4242</code> · any future date · any CVC
      </p>
      <PaymentElement />
      <div className="row" style={{ marginTop: 16, gap: 8 }}>
        <button type="button" className="btn btn-outline" onClick={onBack} disabled={submitting}>
          ← Back
        </button>
        <button className="btn btn-primary" type="submit" disabled={!stripe || submitting}>
          {submitting ? "Processing…" : `Pay $${amount.toFixed(2)}`}
        </button>
      </div>
    </form>
  );
}
