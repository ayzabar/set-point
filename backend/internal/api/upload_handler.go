package api

import (
	"bytes"
	"errors"
	"net/http"

	"github.com/SetPointSaaS/backend/internal/middleware"
	"github.com/SetPointSaaS/backend/internal/service"
	"github.com/SetPointSaaS/backend/internal/util"
)

type UploadHandler struct {
	uploadSvc *service.UploadService
	tenantSvc *service.TenantService
}

func NewUploadHandler(uploadSvc *service.UploadService, tenantSvc *service.TenantService) *UploadHandler {
	return &UploadHandler{uploadSvc: uploadSvc, tenantSvc: tenantSvc}
}

// POST /api/v1/tenant/upload
func (h *UploadHandler) UploadImage(w http.ResponseWriter, r *http.Request) {
	claims := middleware.GetClaims(r.Context())
	if claims == nil || claims.TenantID == "" {
		writeError(w, http.StatusForbidden, "tenant context required")
		return
	}

	// 10 MB max
	if err := r.ParseMultipartForm(10 << 20); err != nil {
		writeError(w, http.StatusBadRequest, "file too large or invalid form data")
		return
	}

	file, header, err := r.FormFile("image")
	if err != nil {
		writeError(w, http.StatusBadRequest, "missing 'image' field")
		return
	}
	defer file.Close()

	// Read file into buffer for seeking
	buf := new(bytes.Buffer)
	if _, err := buf.ReadFrom(file); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to read file")
		return
	}
	reader := bytes.NewReader(buf.Bytes())

	scope := "tenants/" + claims.TenantID
	url, err := h.uploadSvc.Upload(r.Context(), scope, header.Filename, reader, header.Size)
	if err != nil {
		if errors.Is(err, service.ErrInvalidFileType) {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		if errors.Is(err, service.ErrFileTooLarge) {
			writeError(w, http.StatusBadRequest, err.Error())
			return
		}
		writeError(w, http.StatusInternalServerError, "upload failed")
		return
	}

	// Persist the URL to the tenant's image_url
	tenantUUID, err := util.ParseUUID(claims.TenantID)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid tenant ID")
		return
	}

	if err := h.tenantSvc.UpdateImageURL(r.Context(), tenantUUID, url); err != nil {
		writeError(w, http.StatusInternalServerError, "failed to update tenant image")
		return
	}

	writeJSON(w, http.StatusOK, map[string]string{"url": url})
}
