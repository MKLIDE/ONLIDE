import { openIndexedDB, addItemToIndexedDB, getAllItems, storeFailedApiRequest, deleteItemFromIndexedDB } from '../js/indexedDB.js';
import { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore } from '../js/app-runner.js';
import { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore} from '../js/offline-sync.js';
import { StoreIDsToFirestore, StoreFetchedIDsToFirestore, GetIDsFromFirestore, GetFetchedIDsFromFirestore, CheckIDsFromFirestore, fetchFromFirestore, addToFirestore} from '../js/fireStorage.js';
import { getFavorites, getDownloads } from '../js/favorites-downloads.js';
import { clearOldDownloadCaches, checkStorageUsage } from '../js/storage-manager.js';

//This handles the resumable downloads:
// Define chunk size (in bytes)
const CHUNK_SIZE = 1024 * 1024; // 1MB per chunk

// Function to start/resume download
async function downloadMovie(url, movieId) {
    // Get the starting byte from IndexedDB (if resuming)
    const startByte = await getStartByte(movieId);

    const headers = new Headers();
    headers.append('Range', `bytes=${startByte}-`);

    // Fetch movie data in chunks
    const response = await fetch(url, { headers });

    if (response.ok && response.status === 206) { // 206: Partial content response
        const reader = response.body.getReader();
        let totalDownloadedBytes = startByte;

        const stream = new ReadableStream({
            async pull(controller) {
                const { done, value } = await reader.read();
                if (done) {
                    console.log('Download complete');
                    controller.close();
                    return;
                }

                controller.enqueue(value);

                // Save the downloaded chunk in IndexedDB
                await saveChunk(movieId, totalDownloadedBytes, value);
                totalDownloadedBytes += value.length;

                // Update UI or progress bar
                //updateDownloadProgress(movieId, totalDownloadedBytes);
            },
        });

        return new Response(stream);
    } else {
        throw new Error('Failed to fetch resource');
    }
}

// Save chunk data in IndexedDB
async function saveChunk(movieId, chunk, startByte) {
    await addItemToIndexedDB('downloads', {movieId, startByte, chunk });
}
// Get the last saved byte for resuming download
async function getStartByte(movieId) {
    const db = await openIndexedDB();
    const tx = db.transaction('downloads', 'readonly');
    const store = tx.objectStore('downloads');
    const record = await store.get(movieId);

    return record ? record.startByte : 0; // Return 0 if no record found (new download)
}

// Update the download progress in the UI (progress bar)
function updateDownloadProgress(movieId, downloadedBytes) {
    const progressBar = document.getElementById(`progress-${movieId}`);
    if (progressBar) {
        progressBar.value = downloadedBytes;
    }
}

export { downloadMovie };
