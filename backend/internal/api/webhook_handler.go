package api

import (
	"encoding/json"
	"io"
	"log/slog"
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
		slog.Warn("stripe webhook signature verification failed", "error", err)
		writeError(w, http.StatusBadRequest, "invalid signature")
		return
	}

	switch event.Type {
	case "payment_intent.succeeded":
		var pi stripe.PaymentIntent
		if err := json.Unmarshal(event.Data.Raw, &pi); err != nil {
			slog.Error("failed to unmarshal payment intent", "error", err, "event_id", event.ID)
			writeError(w, http.StatusBadRequest, "invalid event data")
			return
		}

		userID := pi.Metadata["user_id"]
		courtID := pi.Metadata["court_id"]
		date := pi.Metadata["date"]
		startTime := pi.Metadata["start_time"]
		endTime := pi.Metadata["end_time"]

		if userID == "" || courtID == "" || date == "" || startTime == "" || endTime == "" {
			slog.Warn("missing metadata in payment intent", "payment_intent_id", pi.ID)
			writeError(w, http.StatusBadRequest, "missing metadata")
			return
		}

		bookingID, err := h.bookingSvc.ConfirmBookingFromWebhook(r.Context(), event.ID, pi.ID, userID, courtID, date, startTime, endTime)
		if err != nil {
			slog.Error("failed to confirm booking from webhook", "error", err, "event_id", event.ID, "payment_intent_id", pi.ID)
			writeError(w, http.StatusInternalServerError, "booking confirmation failed")
			return
		}

		if bookingID == "" {
			slog.Info("webhook event already processed (idempotent skip)", "event_id", event.ID, "payment_intent_id", pi.ID)
		} else {
			slog.Info("booking confirmed via webhook", "booking_id", bookingID, "payment_intent_id", pi.ID)
		}

	default:
		slog.Debug("unhandled stripe event type", "type", event.Type)
	}

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
}
