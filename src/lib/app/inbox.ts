"use client";

/**
 * The notification inbox lives on the phone, in the same IndexedDB the service worker writes to
 * when a notification arrives (public/sw.js, keepInInbox). Nothing is stored on the server.
 */
export type InboxItem = { id: number; title: string; body: string; url: string; at: number; read: boolean };

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("ma-inbox", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("items", { keyPath: "id", autoIncrement: true });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function readInbox(): Promise<InboxItem[]> {
  if (typeof indexedDB === "undefined") return [];
  const db = await open();
  const items = await new Promise<InboxItem[]>((resolve, reject) => {
    const request = db.transaction("items").objectStore("items").getAll();
    request.onsuccess = () => resolve(request.result as InboxItem[]);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return items.sort((a, b) => b.at - a.at);
}

async function write(change: (store: IDBObjectStore) => void) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("items", "readwrite");
    change(tx.objectStore("items"));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export function markAllRead(items: InboxItem[]) {
  return write((store) => items.filter((item) => !item.read).forEach((item) => store.put({ ...item, read: true })));
}

export function clearInbox() {
  return write((store) => store.clear());
}
