"use client";
import { useEffect, useState } from "react";

async function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("kpi-media", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveFile(file: File): Promise<string> {
  const db = await openMediaDb();
  const id = crypto.randomUUID();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(file, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
  db.close();
  return "local:" + id;
}

export function useFile(src?: string): string | undefined {
  const [resolved, setResolved] = useState<{ key: string; url: string }>();

  useEffect(() => {
    if (!src?.startsWith("local:")) return;
    let active = true;
    let url = "";
    openMediaDb()
      .then((db) => {
        const req = db
          .transaction("files")
          .objectStore("files")
          .get(src.slice(6));
        req.onsuccess = () => {
          if (active && req.result) {
            url = URL.createObjectURL(req.result);
            setResolved({ key: src, url });
          }
          db.close();
        };
        req.onerror = () => db.close();
      })
      .catch(() => {});
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);

  if (!src) return src;
  if (!src.startsWith("local:")) return src;
  return resolved?.key === src ? resolved.url : "";
}

