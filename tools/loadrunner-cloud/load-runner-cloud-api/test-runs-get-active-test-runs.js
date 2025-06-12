import { getAuthToken } from './auth-get-token.js';

/**
 * Function to get active test runs from LoadRunner Cloud.
 *
 * @param {Object} [args] - Optional arguments for the request.
 * @param {string} [args.status] - The status of the test runs (RUNNING, INITIALIZING, CHECKING_STATUS, STOPPING, DELAYED).
 * @param {string} [args.projectIds] - The project IDs to filter the test runs (empty means all).
 * @returns {Promise<Object>} - The result of the active test runs request.
 */
const executeFunction = async ({ status = '', projectIds = '' } = {}) => {
  const baseUrl = process.env.LRC_BASE_URL;
  const tenantId = process.env.LRC_TENANT_ID;
  const token = await getAuthToken();
  try {
    // Construct the URL with query parameters
    const url = new URL(`${baseUrl}/test-runs/active`);
    url.searchParams.append('TENANTID', tenantId);
    if (status) url.searchParams.append('status', status);
    if (projectIds) url.searchParams.append('projectIds', projectIds);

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
    console.error('Error fetching active test runs:', error);
    return { error: 'An error occurred while fetching active test runs.' };
  }
};

/**
 * Tool configuration for getting active test runs from LoadRunner Cloud.
 * @type {Object}
 */
const apiTool = {
  function: executeFunction,
  definition: {
    type: 'function',
    function: {
      name: 'get_active_test_runs',
      description: 'Get active test runs from LoadRunner Cloud.',
      parameters: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            description: 'The status of the test runs (RUNNING, INITIALIZING, CHECKING_STATUS, STOPPING, DELAYED).'
          },
          projectIds: {
            type: 'string',
            description: 'The project IDs to filter the test runs (empty means all).'
          }
        },
        required: []
      }
    }
  }
};

export { apiTool };