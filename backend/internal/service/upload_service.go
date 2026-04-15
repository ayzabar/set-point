package service

import (
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"io"
	"path/filepath"
	"strings"

	"github.com/aws/aws-sdk-go-v2/aws"
	awsconfig "github.com/aws/aws-sdk-go-v2/config"
	"github.com/aws/aws-sdk-go-v2/credentials"
	"github.com/aws/aws-sdk-go-v2/service/s3"
)

var (
	ErrInvalidFileType = errors.New("only .png, .jpg, .jpeg, .webp files are allowed")
	ErrFileTooLarge    = errors.New("file exceeds maximum size of 10MB")
)

var allowedExtensions = map[string]string{
	".png":  "image/png",
	".jpg":  "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
}

type UploadService struct {
	client   *s3.Client
	bucket   string
	endpoint string
	region   string
}

func NewUploadService(region, accessKey, secretKey, bucket, endpoint string) *UploadService {
	cfg, _ := awsconfig.LoadDefaultConfig(context.Background(),
		awsconfig.WithRegion(region),
		awsconfig.WithCredentialsProvider(
			credentials.NewStaticCredentialsProvider(accessKey, secretKey, ""),
		),
	)

	opts := func(o *s3.Options) {
		if endpoint != "" {
			o.BaseEndpoint = aws.String(endpoint)
			o.UsePathStyle = true
		}
	}

	client := s3.NewFromConfig(cfg, opts)
	return &UploadService{client: client, bucket: bucket, endpoint: endpoint, region: region}
}

// Upload reads the file, validates it, uploads to S3, and returns the public URL.
func (s *UploadService) Upload(ctx context.Context, filename string, body io.ReadSeeker, size int64) (string, error) {
	ext := strings.ToLower(filepath.Ext(filename))
	contentType, ok := allowedExtensions[ext]
	if !ok {
		return "", ErrInvalidFileType
	}

	const maxSize = 10 << 20 // 10 MB
	if size > maxSize {
		return "", ErrFileTooLarge
	}

	// Generate a unique key based on content hash
	hash := sha256.New()
	if _, err := io.Copy(hash, body); err != nil {
		return "", fmt.Errorf("hashing file: %w", err)
	}
	// Seek back to beginning for upload
	if _, err := body.Seek(0, io.SeekStart); err != nil {
		return "", fmt.Errorf("seeking file: %w", err)
	}

	key := fmt.Sprintf("images/%x%s", hash.Sum(nil), ext)

	_, err := s.client.PutObject(ctx, &s3.PutObjectInput{
		Bucket:      aws.String(s.bucket),
		Key:         aws.String(key),
		Body:        body,
		ContentType: aws.String(contentType),
	})
	if err != nil {
		return "", fmt.Errorf("s3 upload: %w", err)
	}

	// Build public URL
	var url string
	if s.endpoint != "" {
		url = fmt.Sprintf("%s/%s/%s", strings.TrimRight(s.endpoint, "/"), s.bucket, key)
	} else {
		url = fmt.Sprintf("https://%s.s3.%s.amazonaws.com/%s", s.bucket, s.region, key)
	}

	return url, nil
}
