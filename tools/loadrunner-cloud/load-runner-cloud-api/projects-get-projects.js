import { getAuthToken } from './auth-get-token.js';

/**
 * Function to get all projects in a tenant from LoadRunner Cloud.
 *
 * @returns {Promise<Object>} - The list of projects or an error message.
 */
const executeFunction = async () => {
  const baseUrl = process.env.LRC_BASE_URL;
  const tenantId = process.env.LRC_TENANT_ID;
  const token = await getAuthToken();
  try {
    // Construct the URL with query parameters
    const url = new URL(`${baseUrl}/projects`);
    url.searchParams.append('TENANTID', tenantId);

    // Set up headers for the request
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };

    // Perform the fetch request
    const response = await fetch(url.toString(), {
      method: 'GET',
      headers
    });

    // Check if the response was successful
    if (!response.ok) {
      const text = await response.text();
      try {
        const errorData = JSON.parse(text);
        throw new Error(JSON.stringify(errorData));
      } catch (jsonErr) {
        // Not JSON, log the raw text
        console.error('Non-JSON error response:', text);
        throw new Error(text);
      }
    }

    // Parse and return the response data
    const text = await response.text();
    try {
      const data = JSON.parse(text);
      return data;
    } catch (jsonErr) {
      // Not JSON, log the raw text
      console.error('Non-JSON success response:', text);
      return { error: 'Received non-JSON response from API', raw: text };
    }
  } catch (error) {
    console.error('Error retrieving projects:', error);
    return { error: 'An error occurred while retrieving projects.' };
  }
};

/**
 * Tool configuration for retrieving projects from LoadRunner Cloud.
 * @type {Object}
 */
const apiTool = {
  function: executeFunction,
  definition: {
    type: 'function',
    function: {
      name: 'get_projects',
      description: 'Retrieve all projects in a tenant.',
      parameters: {
        type: 'object',
        properties: {},
        required: []
      }
    }
  }
};

export { apiTool };