package middleware

import (
	"net"
	"net/http"
	"sync"
	"time"
)

// IPRateLimiter is a tiny per-IP token bucket. Sized for low-traffic auth
// endpoints — on-host, per-process, no external dependency. Sufficient to
// blunt credential-stuffing while keeping legitimate users unblocked.
type IPRateLimiter struct {
	mu        sync.Mutex
	buckets   map[string]*bucket
	rate      float64       // tokens per second
	burst     float64       // max tokens
	idleTTL   time.Duration // GC threshold for idle IPs
	lastSweep time.Time
}

type bucket struct {
	tokens float64
	last   time.Time
}

// NewIPRateLimiter returns a limiter that refills at `rate` tokens/sec and
// allows short bursts up to `burst`.
func NewIPRateLimiter(rate, burst float64) *IPRateLimiter {
	return &IPRateLimiter{
		buckets:   make(map[string]*bucket),
		rate:      rate,
		burst:     burst,
		idleTTL:   10 * time.Minute,
		lastSweep: time.Now(),
	}
}

func (l *IPRateLimiter) allow(ip string, now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()

	if now.Sub(l.lastSweep) > l.idleTTL {
		for k, b := range l.buckets {
			if now.Sub(b.last) > l.idleTTL {
				delete(l.buckets, k)
			}
		}
		l.lastSweep = now
	}

	b, ok := l.buckets[ip]
	if !ok {
		b = &bucket{tokens: l.burst, last: now}
		l.buckets[ip] = b
	}

	elapsed := now.Sub(b.last).Seconds()
	b.tokens += elapsed * l.rate
	if b.tokens > l.burst {
		b.tokens = l.burst
	}
	b.last = now

	if b.tokens < 1 {
		return false
	}
	b.tokens--
	return true
}

// Middleware applies the limiter to the wrapped handler. Uses RemoteAddr
// (which the chi.RealIP middleware already normalises from X-Forwarded-For).
func (l *IPRateLimiter) Middleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		ip := clientIP(r)
		if !l.allow(ip, time.Now()) {
			w.Header().Set("Retry-After", "60")
			http.Error(w, `{"error":"too many requests"}`, http.StatusTooManyRequests)
			return
		}
		next.ServeHTTP(w, r)
	})
}

func clientIP(r *http.Request) string {
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}
