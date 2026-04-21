package service

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/SetPointSaaS/backend/internal/repository"
	"github.com/golang-jwt/jwt/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"golang.org/x/crypto/bcrypt"
)

var (
	ErrInvalidCredentials = errors.New("invalid email or password")
)

type Claims struct {
	jwt.RegisteredClaims
	Role     string `json:"role"`
	TenantID string `json:"tenant_id,omitempty"`
}

type AuthService struct {
	queries   *repository.Queries
	jwtSecret []byte
}

func NewAuthService(q *repository.Queries, secret string) *AuthService {
	return &AuthService{queries: q, jwtSecret: []byte(secret)}
}

func (s *AuthService) Register(ctx context.Context, name, email, password, phone string, role repository.UserRole, tenantID pgtype.UUID) (repository.User, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return repository.User{}, err
	}

	return s.queries.CreateUser(ctx, repository.CreateUserParams{
		Name:         name,
		Email:        email,
		PasswordHash: string(hash),
		Role:         role,
		TenantID:     tenantID,
		Phone:        phone,
	})
}

func (s *AuthService) Login(ctx context.Context, email, password string) (string, error) {
	user, err := s.queries.GetUserByEmail(ctx, email)
	if err != nil {
		return "", ErrInvalidCredentials
	}

	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(password)); err != nil {
		return "", ErrInvalidCredentials
	}

	return s.generateToken(user)
}

func (s *AuthService) generateToken(user repository.User) (string, error) {
	claims := Claims{
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   uuidToString(user.ID),
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
		Role: string(user.Role),
	}

	if user.Role == repository.UserRoleTENANT && user.TenantID.Valid {
		claims.TenantID = uuidToString(user.TenantID)
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString(s.jwtSecret)
}

func (s *AuthService) ParseToken(tokenStr string) (*Claims, error) {
	token, err := jwt.ParseWithClaims(tokenStr, &Claims{}, func(t *jwt.Token) (any, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, errors.New("unexpected signing method")
		}
		return s.jwtSecret, nil
	})
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(*Claims)
	if !ok || !token.Valid {
		return nil, errors.New("invalid token")
	}
	return claims, nil
}

type ProfileResult struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Email     string `json:"email"`
	Phone     string `json:"phone"`
	Role      string `json:"role"`
	TenantID  string `json:"tenant_id"`
	AvatarURL string `json:"avatar_url"`
}

func (s *AuthService) GetProfile(ctx context.Context, userIDStr string) (*ProfileResult, error) {
	uid, err := parseUUID(userIDStr)
	if err != nil {
		return nil, fmt.Errorf("invalid user ID: %w", err)
	}

	user, err := s.queries.GetUserByID(ctx, uid)
	if err != nil {
		return nil, fmt.Errorf("user not found: %w", err)
	}

	return &ProfileResult{
		ID:        uuidToString(user.ID),
		Name:      user.Name,
		Email:     user.Email,
		Phone:     user.Phone,
		Role:      string(user.Role),
		TenantID:  uuidToString(user.TenantID),
		AvatarURL: user.AvatarUrl,
	}, nil
}

func (s *AuthService) UpdateProfile(ctx context.Context, userIDStr, name, email, phone, password string) (*ProfileResult, error) {
	uid, err := parseUUID(userIDStr)
	if err != nil {
		return nil, fmt.Errorf("invalid user ID: %w", err)
	}

	user, err := s.queries.UpdateUser(ctx, repository.UpdateUserParams{
		ID:    uid,
		Name:  name,
		Email: email,
		Phone: phone,
	})
	if err != nil {
		return nil, fmt.Errorf("update user: %w", err)
	}

	// Optionally update password if provided
	if password != "" {
		hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
		if err != nil {
			return nil, fmt.Errorf("hash password: %w", err)
		}
		if err := s.queries.UpdateUserPassword(ctx, repository.UpdateUserPasswordParams{
			ID:           uid,
			PasswordHash: string(hash),
		}); err != nil {
			return nil, fmt.Errorf("update password: %w", err)
		}
	}

	return &ProfileResult{
		ID:        uuidToString(user.ID),
		Name:      user.Name,
		Email:     user.Email,
		Phone:     user.Phone,
		Role:      string(user.Role),
		TenantID:  uuidToString(user.TenantID),
		AvatarURL: user.AvatarUrl,
	}, nil
}

func (s *AuthService) UpdateAvatar(ctx context.Context, userIDStr, avatarURL string) error {
	uid, err := parseUUID(userIDStr)
	if err != nil {
		return fmt.Errorf("invalid user ID: %w", err)
	}

	return s.queries.UpdateUserAvatar(ctx, repository.UpdateUserAvatarParams{
		ID:        uid,
		AvatarUrl: avatarURL,
	})
}

func uuidToString(u pgtype.UUID) string {
	if !u.Valid {
		return ""
	}
	b := u.Bytes
	return fmt.Sprintf("%08x-%04x-%04x-%04x-%012x",
		b[0:4], b[4:6], b[6:8], b[8:10], b[10:16])
}
