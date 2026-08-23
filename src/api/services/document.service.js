// src/api/documentService.js
import httpClient from '../httpClient';
import { ADMIN } from '../endpoints';
import { paginatedGet } from "../paginatedClient";

const documentService = {
  /**
   * Get all employees for document dropdown
   */
  async getEmployeesForDocument() {
    try {
      const response = await httpClient.get(ADMIN.DOCUMENT_GET_EMPLOYEES);
      return response;
    } catch (error) {
      console.error("Failed to fetch employees for document:", error);
      return { success: false, data: [] };
    }
  },

  /**
   * Get employees by department
   */
  async getEmployeesByDepartment(departmentId) {
    if (!departmentId) throw new Error("Department ID is required");
    try {
      const response = await httpClient.get(`${ADMIN.DOCUMENT_GET_EMPLOYEES_BY_DEPARTMENT}?departmentId=${departmentId}`);
      return response;
    } catch (error) {
      console.error("Failed to fetch employees by department:", error);
      return { success: false, data: [] };
    }
  },

  /**
   * Get all departments
   */
  async getAllDocuments() {
    try {
      const response = await httpClient.get(ADMIN.DOCUMENTS);
      return response;
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      return { success: false, data: [] };
    }
  },

  async getDocumentsPaginated(params = {}, config = {}) {
    try {
      const response = await paginatedGet(ADMIN.DOCUMENTS, params, config);
      return response;
    } catch (error) {
      console.error("Failed to fetch documents:", error);
      return { success: false, data: [] };
    }
  },

  /**
   * Get all departments
   */
  async getDepartments() {
    try {
      const response = await httpClient.get(ADMIN.DOCUMENT_GET_DEPARTMENTS);
      return response;
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      return { success: false, data: [] };
    }
  },

  /**
   * Upload document
   */
  async uploadDocument(formData) {
    try {
      const response = await httpClient.post(ADMIN.DOCUMENT_UPLOAD, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response;
    } catch (error) {
      console.error("Failed to upload document:", error);
      throw error;
    }
  },

  /**
   * Get document details by id
   */
  async getDocumentById(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.get(ADMIN.DOCUMENT_VIEW(documentId), {
        showLoader: false,
        showErrorToast: false,
        noRetry: true,
      });
      return response;
    } catch (error) {
      console.error("Failed to fetch document by id:", error);
      throw error;
    }
  },

  /**
   * View document
   */
  async viewDocument(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.get(ADMIN.DOCUMENT_VIEW(documentId));
      return response;
    } catch (error) {
      console.error("Failed to view document:", error);
      throw error;
    }
  },

  /**
   * View document as blob (for PDF preview/download)
   */
  async viewDocumentBlob(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.get(ADMIN.DOCUMENT_VIEW(documentId), {
        responseType: "blob",
        showLoader: false,
        showErrorToast: false,
        noRetry: true,
      });
      return response;
    } catch (error) {
      console.error("Failed to view document blob:", error);
      throw error;
    }
  },

  /**
   * Delete document
   */
  async deleteDocument(documentId) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.delete(ADMIN.DOCUMENT_DELETE(documentId));
      return response;
    } catch (error) {
      console.error("Failed to delete document:", error);
      throw error;
    }
  },

  /**
   * Update document
   */
  async updateDocument(documentId, formData) {
    if (!documentId) throw new Error("Document ID is required");
    try {
      const response = await httpClient.put(ADMIN.DOCUMENT_UPDATE(documentId), formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return response;
    } catch (error) {
      console.error("Failed to update document:", error);
      throw error;
    }
  },


  async viewEmployeeAllDocuments(userId) {
    if (!userId) throw new Error("User ID is required");
    try {
      const response = await httpClient.get(
        ADMIN.DOCUMENT_VIEW_EMPLOYEE_ALL(userId)
      );
      return response;
    } catch (error) {
      console.error("Failed to fetch employee documents:", error);
      throw error;
    }
  },


  async approveDocument(documentId) {
    if (!documentId) throw new Error("Document ID is required");

    const response = await httpClient.patch(
      ADMIN.DOCUMENT_APPROVE(documentId)
    );

    return response;
  },

  async rejectDocument(documentId, reason) {
    if (!documentId) throw new Error("Document ID is required");

    const response = await httpClient.patch(
      ADMIN.DOCUMENT_REJECT(documentId),
      {
        reason: reason || "Rejected",
      }
    );

    return response;
  },

};

export default documentService;
