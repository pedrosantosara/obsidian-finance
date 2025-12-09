package main

import (
    "encoding/json"
    "log"
    "net/http"
    "os"
    "path/filepath"
    "strings"
    "sync"
    "time"
)

type Transaction struct {
    ID           string  `json:"id"`
    Name         string  `json:"name"`
    Amount       float64 `json:"amount"`
    Type         string  `json:"type"`
    Category     string  `json:"category"`
    Frequency    string  `json:"frequency"`
    Installments *struct {
        Current int `json:"current"`
        Total   int `json:"total"`
    } `json:"installments,omitempty"`
    Date  string `json:"date,omitempty"`
    Color string `json:"color"`
    Icon  string `json:"icon,omitempty"`
    IsVariable bool `json:"isVariable,omitempty"`
}

type Goal struct {
    ID           string  `json:"id"`
    Name         string  `json:"name"`
    TargetAmount float64 `json:"targetAmount"`
    CurrentAmount float64 `json:"currentAmount"`
    Deadline     string  `json:"deadline,omitempty"`
    Color        string  `json:"color"`
    Icon         string  `json:"icon"`
}

type Store struct {
    mu           sync.RWMutex
    transactions []Transaction
    goals        []Goal
    dataDir      string
}

func newStore() *Store {
    dir := os.Getenv("DATA_DIR")
    if dir == "" {
        dir = filepath.Join(".", "backend", "data")
    }
    _ = os.MkdirAll(dir, 0o755)
    s := &Store{dataDir: dir}
    s.load()
    return s
}

func (s *Store) load() {
    s.mu.Lock()
    defer s.mu.Unlock()

    tPath := filepath.Join(s.dataDir, "transactions.json")
    gPath := filepath.Join(s.dataDir, "goals.json")

    if b, err := os.ReadFile(tPath); err == nil {
        _ = json.Unmarshal(b, &s.transactions)
    } else {
        s.transactions = defaultTransactions()
        s.persistTransactions()
    }

    if b, err := os.ReadFile(gPath); err == nil {
        _ = json.Unmarshal(b, &s.goals)
    } else {
        s.goals = defaultGoals()
        s.persistGoals()
    }
}

func (s *Store) persistTransactions() {
    b, _ := json.MarshalIndent(s.transactions, "", "  ")
    _ = os.WriteFile(filepath.Join(s.dataDir, "transactions.json"), b, 0o644)
}

func (s *Store) persistGoals() {
    b, _ := json.MarshalIndent(s.goals, "", "  ")
    _ = os.WriteFile(filepath.Join(s.dataDir, "goals.json"), b, 0o644)
}

func (s *Store) handleTransactions(w http.ResponseWriter, r *http.Request) {
    enableCORS(w, r)
    switch r.Method {
    case http.MethodGet:
        s.mu.RLock()
        defer s.mu.RUnlock()
        writeJSON(w, s.transactions)
    case http.MethodPost:
        var t Transaction
        if err := json.NewDecoder(r.Body).Decode(&t); err != nil { http.Error(w, "bad request", http.StatusBadRequest); return }
        if t.ID == "" { t.ID = id() }
        s.mu.Lock()
        s.transactions = append(s.transactions, t)
        s.persistTransactions()
        s.mu.Unlock()
        writeJSON(w, t)
    default:
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
    }
}

func (s *Store) handleTransactionByID(w http.ResponseWriter, r *http.Request) {
    enableCORS(w, r)
    id := strings.TrimPrefix(r.URL.Path, "/api/transactions/")
    s.mu.Lock()
    defer s.mu.Unlock()
    switch r.Method {
    case http.MethodPut:
        var t Transaction
        if err := json.NewDecoder(r.Body).Decode(&t); err != nil { http.Error(w, "bad request", http.StatusBadRequest); return }
        for i := range s.transactions {
            if s.transactions[i].ID == id {
                s.transactions[i] = t
                s.persistTransactions()
                writeJSON(w, t)
                return
            }
        }
        http.Error(w, "not found", http.StatusNotFound)
    case http.MethodDelete:
        idx := -1
        for i := range s.transactions { if s.transactions[i].ID == id { idx = i; break } }
        if idx == -1 { http.Error(w, "not found", http.StatusNotFound); return }
        s.transactions = append(s.transactions[:idx], s.transactions[idx+1:]...)
        s.persistTransactions()
        w.WriteHeader(http.StatusNoContent)
    default:
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
    }
}

func (s *Store) handleGoals(w http.ResponseWriter, r *http.Request) {
    enableCORS(w, r)
    switch r.Method {
    case http.MethodGet:
        s.mu.RLock()
        defer s.mu.RUnlock()
        writeJSON(w, s.goals)
    case http.MethodPost:
        var g Goal
        if err := json.NewDecoder(r.Body).Decode(&g); err != nil { http.Error(w, "bad request", http.StatusBadRequest); return }
        if g.ID == "" { g.ID = id() }
        s.mu.Lock()
        s.goals = append(s.goals, g)
        s.persistGoals()
        s.mu.Unlock()
        writeJSON(w, g)
    default:
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
    }
}

func (s *Store) handleGoalByID(w http.ResponseWriter, r *http.Request) {
    enableCORS(w, r)
    id := strings.TrimPrefix(r.URL.Path, "/api/goals/")
    s.mu.Lock()
    defer s.mu.Unlock()
    switch r.Method {
    case http.MethodPut:
        var g Goal
        if err := json.NewDecoder(r.Body).Decode(&g); err != nil { http.Error(w, "bad request", http.StatusBadRequest); return }
        for i := range s.goals {
            if s.goals[i].ID == id {
                s.goals[i] = g
                s.persistGoals()
                writeJSON(w, g)
                return
            }
        }
        http.Error(w, "not found", http.StatusNotFound)
    case http.MethodDelete:
        idx := -1
        for i := range s.goals { if s.goals[i].ID == id { idx = i; break } }
        if idx == -1 { http.Error(w, "not found", http.StatusNotFound); return }
        s.goals = append(s.goals[:idx], s.goals[idx+1:]...)
        s.persistGoals()
        w.WriteHeader(http.StatusNoContent)
    default:
        http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
    }
}

func writeJSON(w http.ResponseWriter, v any) {
    w.Header().Set("Content-Type", "application/json")
    _ = json.NewEncoder(w).Encode(v)
}

func enableCORS(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Access-Control-Allow-Origin", "*")
    w.Header().Set("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS")
    w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
    if r.Method == http.MethodOptions { w.WriteHeader(http.StatusNoContent) }
}

func id() string { return time.Now().Format("20060102150405") + "-" + strings.TrimSuffix(strings.ReplaceAll(time.Now().Format(".000000000"), ".", ""), "") }

func defaultTransactions() []Transaction {
    return []Transaction{
        {ID: "1", Name: "Salário Tech Corp", Amount: 8500, Type: "income", Category: "Salário", Frequency: "monthly", Color: "#0AFF64", Icon: "Briefcase", IsVariable: false},
        {ID: "2", Name: "Freelance UI/UX", Amount: 1200, Type: "income", Category: "Freelance", Frequency: "one-time", Color: "#00F0FF", Icon: "Zap", IsVariable: true},
        {ID: "3", Name: "Aluguel Cobertura", Amount: 2800, Type: "expense", Category: "Moradia", Frequency: "monthly", Color: "#FF003C", Icon: "Home"},
        {ID: "4", Name: "Financiamento Carro", Amount: 1200, Type: "expense", Category: "Transporte", Frequency: "installments", Installments: &struct{Current int "json:\"current\""; Total int "json:\"total\""}{Current: 12, Total: 48}, Color: "#BC13FE", Icon: "Car"},
        {ID: "5", Name: "Spotify Premium", Amount: 21.90, Type: "expense", Category: "Assinaturas", Frequency: "monthly", Color: "#1DB954", Icon: "Music"},
        {ID: "6", Name: "Upgrade Setup Gamer", Amount: 450, Type: "expense", Category: "Compras", Frequency: "installments", Installments: &struct{Current int "json:\"current\""; Total int "json:\"total\""}{Current: 2, Total: 10}, Color: "#E6007A", Icon: "Monitor"},
    }
}

func defaultGoals() []Goal {
    return []Goal{
        {ID: "1", Name: "Viagem Tóquio", TargetAmount: 15000, CurrentAmount: 4500, Deadline: "2025-12-01", Color: "#00F0FF", Icon: "Plane"},
        {ID: "2", Name: "Reserva de Emergência", TargetAmount: 20000, CurrentAmount: 12000, Color: "#0AFF64", Icon: "Shield"},
    }
}

func main() {
    store := newStore()
    mux := http.NewServeMux()
    mux.HandleFunc("/api/transactions", store.handleTransactions)
    mux.HandleFunc("/api/transactions/", store.handleTransactionByID)
    mux.HandleFunc("/api/goals", store.handleGoals)
    mux.HandleFunc("/api/goals/", store.handleGoalByID)
    srv := &http.Server{Addr: ":8080", Handler: mux}
    log.Println("backend running on http://localhost:8080")
    log.Fatal(srv.ListenAndServe())
}