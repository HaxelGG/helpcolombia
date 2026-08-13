const DB_NAME = 'ColombiaRespondeSync';
const STORE_NAME = 'outbox';

interface OutboxItem {
  id: string;
  client_id: string;
  endpoint: string;
  payload: unknown;
  status: 'queued' | 'syncing' | 'synced' | 'failed';
  attempts: number;
  last_attempt: number;
  created: number;
}

function getDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function enqueueMessage(payload: OutboxItem) {
  const db = await getDB();
  return new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(payload);
    tx.oncomplete = () => resolve();
  });
}

export async function getOutboxMessages(): Promise<OutboxItem[]> {
  const db = await getDB();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result);
  });
}

export async function updateOutboxStatus(id: string, status: OutboxItem['status']) {
  const db = await getDB();
  return new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => {
      const item = req.result;
      if (item) {
        item.status = status;
        item.attempts = (item.attempts || 0) + 1;
        item.last_attempt = Date.now();
        tx.objectStore(STORE_NAME).put(item);
      }
    };
    tx.oncomplete = () => resolve();
  });
}

export async function removeFromOutbox(id: string) {
  const db = await getDB();
  return new Promise<void>((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
  });
}

let syncInterval: ReturnType<typeof setInterval> | null = null;

export function startSync(onSync: () => Promise<void>) {
  if (syncInterval) return;
  syncInterval = setInterval(async () => {
    if (navigator.onLine) await onSync();
  }, 30000);
  
  window.addEventListener('online', async () => {
    await onSync();
  });
}

export function stopSync() {
  if (syncInterval) { clearInterval(syncInterval); syncInterval = null; }
}

export async function syncOutbox() {
  if (!navigator.onLine) return 0;
  const items = await getOutboxMessages();
  let synced = 0;
  
  for (const item of items) {
    if (item.status === 'synced') continue;
    try {
      await updateOutboxStatus(item.id, 'syncing');
      const res = await fetch(item.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.payload),
      });
      if (res.ok) {
        await updateOutboxStatus(item.id, 'synced');
        await removeFromOutbox(item.id);
        synced++;
      } else {
        await updateOutboxStatus(item.id, 'failed');
      }
    } catch {
      await updateOutboxStatus(item.id, 'failed');
    }
  }
  return synced;
}
