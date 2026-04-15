package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"net/http"
	"sync"
	"time"
)

const (
	baseURL     = "http://localhost:8080/api/v1"
	concurrency = 50
)

func main() {
	fmt.Println("=== SetPoint Concurrency Stress Test ===")
	fmt.Printf("Simulating %d concurrent lock requests for the same slot\n\n", concurrency)

	// Step 1: Get a valid court_id from the API
	fmt.Println("[1/3] Fetching available courts...")
	courtID := getFirstCourtID()
	if courtID == "" {
		log.Fatal("No courts found. Seed the database first.")
	}
	fmt.Printf("  Using court_id: %s\n", courtID)

	// Step 2: Register a test user and get a JWT token
	fmt.Println("[2/3] Registering stress test user and obtaining JWT...")
	token := getToken()
	if token == "" {
		log.Fatal("Failed to obtain auth token.")
	}
	fmt.Println("  Token acquired.")

	// Step 3: Fire 50 concurrent lock requests for the same slot
	tomorrow := time.Now().Add(24 * time.Hour).Format("2006-01-02")
	startTime := "18:00"

	fmt.Printf("[3/3] Firing %d concurrent POST /bookings/lock for %s %s...\n\n", concurrency, tomorrow, startTime)

	var wg sync.WaitGroup
	results := make(chan int, concurrency)

	for i := 0; i < concurrency; i++ {
		wg.Add(1)
		go func(goroutineID int) {
			defer wg.Done()
			status := lockSlot(token, courtID, tomorrow, startTime)
			results <- status
		}(i)
	}

	wg.Wait()
	close(results)

	// Tally results
	counts := make(map[int]int)
	for code := range results {
		counts[code]++
	}

	fmt.Println("========================================")
	fmt.Println("RESULTS:")
	fmt.Println("========================================")
	for code, count := range counts {
		fmt.Printf("  HTTP %d: %d response(s)\n", code, count)
	}
	fmt.Println("========================================")

	success := counts[200]
	conflict := counts[409]

	if success == 1 && conflict == concurrency-1 {
		fmt.Println("PASS: Exactly 1 lock acquired, all others rejected.")
	} else {
		fmt.Printf("FAIL: Expected 1x200 + %dx409, got %dx200 + %dx409\n", concurrency-1, success, conflict)
	}
}

func getFirstCourtID() string {
	// Fetch tenants
	resp, err := http.Get(baseURL + "/tenants")
	if err != nil {
		log.Fatalf("Failed to fetch tenants: %v", err)
	}
	defer resp.Body.Close()

	var tenants []struct {
		ID string `json:"id"`
	}
	json.NewDecoder(resp.Body).Decode(&tenants)
	if len(tenants) == 0 {
		return ""
	}

	// Fetch courts for first tenant
	resp2, err := http.Get(baseURL + "/tenants/" + tenants[0].ID + "/courts")
	if err != nil {
		log.Fatalf("Failed to fetch courts: %v", err)
	}
	defer resp2.Body.Close()

	var courts []struct {
		ID string `json:"id"`
	}
	json.NewDecoder(resp2.Body).Decode(&courts)
	if len(courts) == 0 {
		return ""
	}

	return courts[0].ID
}

func getToken() string {
	email := fmt.Sprintf("stress-%d@test.com", time.Now().UnixNano())

	// Register
	regBody, _ := json.Marshal(map[string]string{
		"name":     "Stress Tester",
		"email":    email,
		"password": "stress123",
	})
	resp, err := http.Post(baseURL+"/auth/register", "application/json", bytes.NewReader(regBody))
	if err != nil {
		log.Printf("Register failed: %v", err)
		return ""
	}
	resp.Body.Close()

	// Login
	loginBody, _ := json.Marshal(map[string]string{
		"email":    email,
		"password": "stress123",
	})
	resp2, err := http.Post(baseURL+"/auth/login", "application/json", bytes.NewReader(loginBody))
	if err != nil {
		log.Printf("Login failed: %v", err)
		return ""
	}
	defer resp2.Body.Close()

	var result struct {
		Token string `json:"token"`
	}
	json.NewDecoder(resp2.Body).Decode(&result)
	return result.Token
}

func lockSlot(token, courtID, date, startTime string) int {
	body, _ := json.Marshal(map[string]string{
		"court_id":   courtID,
		"date":       date,
		"start_time": startTime,
	})

	req, _ := http.NewRequest("POST", baseURL+"/bookings/lock", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)

	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Printf("Request error: %v", err)
		return 0
	}
	io.Copy(io.Discard, resp.Body)
	resp.Body.Close()

	return resp.StatusCode
}
