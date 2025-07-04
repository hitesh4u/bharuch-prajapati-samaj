import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    let errorMessage = res.statusText;
    let errorDetails = '';
    
    try {
      const errorData = await res.json();
      errorMessage = errorData.message || errorData.error || errorMessage;
      errorDetails = JSON.stringify(errorData);
    } catch (e) {
      // If response is not JSON, log the actual response for debugging
      try {
        const textContent = await res.text();
        console.error("Non-JSON response:", textContent);
        errorDetails = textContent;
        
        // Check for common deployment issues
        if (textContent.includes('Cannot GET') || textContent.includes('404')) {
          errorMessage = "API endpoint not found. This may be a deployment configuration issue.";
        } else if (textContent.includes('CORS')) {
          errorMessage = "CORS policy error. This is a deployment configuration issue.";
        } else {
          errorMessage = "Server returned an invalid response. Please try again.";
        }
      } catch (textError) {
        errorMessage = "Unable to read server response. This may be a network or deployment issue.";
        errorDetails = String(textError);
      }
    }
    
    console.error(`API Error: ${res.status} - ${errorMessage}`);
    console.error(`URL: ${res.url}`);
    console.error(`Details:`, errorDetails);
    
    throw new Error(errorMessage);
  }
}

// Get the correct API base URL for the environment
function getApiBaseUrl(): string {
  // In development, use relative URLs (Vite proxy handles it)
  if (import.meta.env.DEV) {
    console.log('Development mode: Using relative URLs');
    return '';
  }
  
  // In production/deployment, use the same origin as the current page
  const baseUrl = window.location.origin;
  console.log('Production mode: Using base URL:', baseUrl);
  return baseUrl;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const baseUrl = getApiBaseUrl();
  const fullUrl = baseUrl + url;
  
  console.log(`🔄 Making ${method} request to ${fullUrl}`, 
    data ? { ...data, password: data.hasOwnProperty('password') ? '[REDACTED]' : undefined } : 'No data'
  );

  const res = await fetch(fullUrl, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Cache-Control': 'no-cache'
    },
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  console.log(`📡 Response Status: ${res.status} ${res.statusText}`);
  console.log(`📡 Response URL: ${res.url}`);
  console.log(`📡 Response Headers:`, Object.fromEntries(res.headers.entries()));
  
  // Check for HTML response (indicates frontend serving instead of API)
  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('text/html')) {
    console.error('🚨 DEPLOYMENT ISSUE: Received HTML instead of JSON!');
    console.error('🚨 This means the request is hitting the frontend instead of API routes');
    console.error('🚨 Check deployment configuration and API routing');
  }

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const baseUrl = getApiBaseUrl();
    const fullUrl = baseUrl + (queryKey[0] as string);
    
    console.log(`Making query request to ${fullUrl}`);
    const res = await fetch(fullUrl, {
      headers: {
        'Accept': 'application/json'
      },
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});