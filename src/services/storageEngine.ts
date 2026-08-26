import { get, set, del, keys } from 'idb-keyval';
import { WorkspaceDocument, WorkspaceFolder, ActivityLog, ShareLink } from '../types/workspace';

const DOCS_KEY = 'docuverse_workspace_docs';
const FOLDERS_KEY = 'docuverse_workspace_folders';
const LOGS_KEY = 'docuverse_activity_logs';
const SHARES_KEY = 'docuverse_share_links';
const PDF_BLOB_PREFIX = 'docuverse_pdf_bytes_';

/**
 * Save PDF binary data in IndexedDB
 */
export async function savePdfBytesToStorage(id: string, bytes: Uint8Array): Promise<void> {
  await set(`${PDF_BLOB_PREFIX}${id}`, bytes);
}

/**
 * Retrieve PDF binary data from IndexedDB
 */
export async function getPdfBytesFromStorage(id: string): Promise<Uint8Array | null> {
  const data = await get<Uint8Array>(`${PDF_BLOB_PREFIX}${id}`);
  return data || null;
}

/**
 * Delete PDF binary data from IndexedDB
 */
export async function deletePdfBytesFromStorage(id: string): Promise<void> {
  await del(`${PDF_BLOB_PREFIX}${id}`);
}

/**
 * Save Workspace Documents metadata list
 */
export async function saveDocumentsList(docs: WorkspaceDocument[]): Promise<void> {
  await set(DOCS_KEY, docs);
}

/**
 * Get Workspace Documents metadata list
 */
export async function getDocumentsList(): Promise<WorkspaceDocument[]> {
  const docs = await get<WorkspaceDocument[]>(DOCS_KEY);
  return docs || [];
}

/**
 * Save Folders
 */
export async function saveFoldersList(folders: WorkspaceFolder[]): Promise<void> {
  await set(FOLDERS_KEY, folders);
}

/**
 * Get Folders
 */
export async function getFoldersList(): Promise<WorkspaceFolder[]> {
  const folders = await get<WorkspaceFolder[]>(FOLDERS_KEY);
  return folders || [];
}

/**
 * Save Activity Logs
 */
export async function saveActivityLogs(logs: ActivityLog[]): Promise<void> {
  await set(LOGS_KEY, logs.slice(0, 100)); // Keep latest 100
}

/**
 * Get Activity Logs
 */
export async function getActivityLogs(): Promise<ActivityLog[]> {
  const logs = await get<ActivityLog[]>(LOGS_KEY);
  return logs || [];
}

/**
 * Save Share Links
 */
export async function saveShareLinks(links: ShareLink[]): Promise<void> {
  await set(SHARES_KEY, links);
}

/**
 * Get Share Links
 */
export async function getShareLinks(): Promise<ShareLink[]> {
  const links = await get<ShareLink[]>(SHARES_KEY);
  return links || [];
}
