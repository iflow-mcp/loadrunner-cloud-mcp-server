import { getAuthToken } from './auth-get-token.js';

/**
 * Function to get load tests for a project from LoadRunner Cloud.
 *
 * @param {Object} args - Arguments for the load tests request.
 * @param {string} args.projectId - The ID of the project.
 * @returns {Promise<Object>} - The list of load tests or an error message.
 */
const executeFunction = async ({ projectId }) => {
  const baseUrl = process.env.LRC_BASE_URL;
  const tenantId = process.env.LRC_TENANT_ID;
  const token = await getAuthToken();
  try {
    // Construct the URL with query parameters
    const url = new URL(`${baseUrl}/projects/${projectId}/load-tests`);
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
    console.error('Error retrieving load tests:', error);
    return { error: 'An error occurred while retrieving load tests.' };
  }
};

/**
 * Tool configuration for retrieving load tests for a project from LoadRunner Cloud.
 * @type {Object}
 */
const apiTool = {
  function: executeFunction,
  definition: {
    type: 'function',
    function: {
      name: 'projects_getLoadTests',
      description: 'Retrieve load tests for a project from LoadRunner Cloud.',
      parameters: {
        type: 'object',
        properties: {
          projectId: {
            type: 'string',
            description: 'The ID of the project.'
          }
        },
        required: ['projectId']
      }
    }
  }
};

export { apiTool }; 