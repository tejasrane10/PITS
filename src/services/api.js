const API_BASE_URL = "http://localhost:8000/api";

const getHeaders = () => ({
  "Content-Type": "application/json",
  "Accept": "application/json",
});

const handleResponse = async (response) => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || errorData.detail || `API Error: ${response.status}`);
  }
  return response.json();
};

// ─── Issues ───────────────────────────────────────────────────────────────────

export const getIssues = async (filters = {}) => {
  try {
    let url = `${API_BASE_URL}/issues/`;
    const params = new URLSearchParams();
    if (filters.status) params.append("status", filters.status);
    if (filters.category) params.append("category", filters.category);
    if (params.toString()) url += `?${params.toString()}`;
    const response = await fetch(url, { method: "GET", headers: getHeaders() });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error fetching issues:", error);
    throw error;
  }
};

export const createIssue = async (issueData) => {
  try {
    const backendData = {
      title: issueData.title,
      description: issueData.description,
      location: issueData.area || issueData.location || "",
    };
    const response = await fetch(`${API_BASE_URL}/issues/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(backendData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error creating issue:", error);
    throw error;
  }
};

export const updateIssue = async (issueId, issueData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/issues/${issueId}/`, {
      method: "PUT",
      headers: getHeaders(),
      body: JSON.stringify(issueData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error updating issue:", error);
    throw error;
  }
};

export const patchIssue = async (issueId, issueData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/issues/${issueId}/`, {
      method: "PATCH",
      headers: getHeaders(),
      body: JSON.stringify(issueData),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error patching issue:", error);
    throw error;
  }
};

export const deleteIssue = async (issueId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/issues/${issueId}/`, {
      method: "DELETE",
      headers: getHeaders(),
    });
    if (!response.ok && response.status !== 204) throw new Error(`Delete failed: ${response.status}`);
    return response.status === 204 ? null : await response.json();
  } catch (error) {
    console.error("Error deleting issue:", error);
    throw error;
  }
};

// ─── Customers ────────────────────────────────────────────────────────────────

export const registerCustomer = async (userData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers/register/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({
        name: userData.name,
        phone: userData.phone,
        email: userData.email || "",
        password: userData.password,
        address: userData.address || "",
        city: userData.city || "",
        state: userData.state || "",
        country: userData.country || "",
        google: userData.google || false,
      }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error registering customer:", error);
    throw error;
  }
};

export const loginCustomer = async (phone, password) => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers/login/`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ phone, password }),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error logging in customer:", error);
    throw error;
  }
};

export const getCustomers = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/customers/`, {
      method: "GET",
      headers: getHeaders(),
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Error fetching customers:", error);
    throw error;
  }
};

export default { getIssues, createIssue, updateIssue, patchIssue, deleteIssue, registerCustomer, loginCustomer, getCustomers };
