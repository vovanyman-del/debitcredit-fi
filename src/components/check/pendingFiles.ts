// Transient hand-off between routes. No File, filename or accounting data is
// placed in a URL, navigation state, local storage or a contact request.
let queue: File[] | undefined;
let expiry: number | undefined;

export function clearPendingFiles() {
  window.clearTimeout(expiry);
  expiry = undefined;
  queue = undefined;
}

export function offerFiles(files: File[]) {
  clearPendingFiles();
  queue = files;
  // Release references if the route import fails or navigation is cancelled.
  expiry = window.setTimeout(clearPendingFiles, 60_000);
}

export function pendingFiles() {
  return queue;
}
