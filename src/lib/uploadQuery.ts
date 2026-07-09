export function uploadWithProgress(
  url: string,
  formData: FormData,
  onProgress: (percentage: number) => void
): Promise<any> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // Get the base URL from env or fallback
    const envUrl = import.meta.env.VITE_BASE_URL;
    let baseUrl = '/api';
    if (envUrl) {
      baseUrl = envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl;
    } else if (import.meta.env.DEV) {
      baseUrl = 'http://localhost:3071';
    }

    const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
    const fullUrl = `${baseUrl}${normalizedUrl}`;

    xhr.open('POST', fullUrl);
    xhr.withCredentials = true; // IMPORTANT: include credentials just like fetch!

    // Track upload progress
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const percentComplete = Math.round((event.loaded / event.total) * 100);
        onProgress(percentComplete);
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve(response);
        } catch (e) {
          resolve(xhr.responseText);
        }
      } else {
        let errorMessage = xhr.statusText;
        try {
          const errorData = JSON.parse(xhr.responseText);
          if (errorData && errorData.message) {
            errorMessage = errorData.message;
          }
        } catch (e) {
          // ignore
        }
        reject(new Error(errorMessage || `Request failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => {
      reject(new Error('Network Error'));
    };

    xhr.send(formData);
  });
}
