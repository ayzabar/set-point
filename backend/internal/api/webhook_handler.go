package api

import (
	"encoding/json"
	"io"
	"log"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/stripe/stripe-go/v76"
	"github.com/stripe/stripe-go/v76/webhook"
)

type WebhookHandler struct {
	bookingSvc    *service.BookingService
	webhookSecret string
}

func NewWebhookHandler(bookingSvc *service.BookingService, webhookSecret string) *WebhookHandler {
	return &WebhookHandler{bookingSvc: bookingSvc, webhookSecret: webhookSecret}
}

// POST /api/v1/webhooks/stripe
func (h *WebhookHandler) HandleStripe(w http.ResponseWriter, r *http.Request) {
	const maxBodyBytes = 65536
	r.Body = http.MaxBytesReader(w, r.Body, maxBodyBytes)

	payload, err := io.ReadAll(r.Body)
	if err != nil {
		writeError(w, http.StatusBadRequest, "unable to read request body")
		return
	}

	sigHeader := r.Header.Get("Stripe-Signature")
	event, err := webhook.ConstructEvent(payload, sigHeader, h.webhookSecret)
	if err != nil {
		log.Printf("Stripe webhook signature verification failed: %v", err)
		writeError(w, http.StatusBadRequest, "invalid signature")
		return
	}

	switch event.Type {
	case "payment_intent.succeeded":
		var pi stripe.PaymentIntent
		if err := json.Unmarshal(event.Data.Raw, &pi); err != nil {
			log.Printf("Failed to unmarshal payment intent: %v", err)
			writeError(w, http.StatusBadRequest, "invalid event data")
			return
		}

		userID := pi.Metadata["user_id"]
		courtID := pi.Metadata["court_id"]
		date := pi.Metadata["date"]
		startTime := pi.Metadata["start_time"]
		endTime := pi.Metadata["end_time"]

		if userID == "" || courtID == "" || date == "" || startTime == "" || endTime == "" {
			log.Printf("Missing metadata in payment intent %s", pi.ID)
			writeError(w, http.StatusBadRequest, "missing metadata")
			return
		}

		bookingID, err := h.bookingSvc.ConfirmBookingFromWebhook(r.Context(), event.ID, userID, courtID, date, startTime, endTime)
		if err != nil {
			log.Printf("Failed to confirm booking from webhook: %v", err)
			writeError(w, http.StatusInternalServerError, "booking confirmation failed")
			return
		}

		if bookingID == "" {
			log.Printf("Webhook event %s already processed (idempotent skip) — payment_intent: %s", event.ID, pi.ID)
		} else {
			log.Printf("Booking confirmed via webhook: %s (payment_intent: %s)", bookingID, pi.ID)
		}

	default:
		log.Printf("Unhandled Stripe event type: %s", event.Type)
	}

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
}
