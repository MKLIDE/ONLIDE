import { openIndexedDB, addItemToIndexedDB, getAllItems, storeFailedApiRequest, deleteItemFromIndexedDB } from '../js/indexedDB.js';
import { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore } from '../js/app-runner.js';
import { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore} from '../js/offline-sync.js';
import { downloadMovie } from '../js/download-manager.js';
//import { StoreIDsToFirestore, StoreFetchedIDsToFirestore, GetIDsFromFirestore, GetFetchedIDsFromFirestore, CheckIDsFromFirestore, fetchFromFirestore, addToFirestore} from '../js/fireStorage.js';
import { getFavorites, getDownloads } from '../js/favorites-downloads.js';

// storage-manager.js
export async function checkStorageUsage() {
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      const { usage, quota } = await navigator.storage.estimate();
      const usedPercentage = (usage / quota) * 100;
      if (usedPercentage > 80) {
        // Warn user or clear large files to free up space
         console.warn('Storage is over 80% full. Clearing some caches...');
         clearOldDownloadCaches(); // Clear large cached files to free up space
      }
    }
  }
  
  export function clearOldDownloadCaches() {
    caches.keys().then(cacheNames => {
      cacheNames.forEach(cache => {
        if (cache !== DOWNLOAD_CACHE) {
          caches.delete(cache);
        }
      });
    });
  }
  
  // Call storage management when necessary
  //checkStorageUsage();

  export {clearOldDownloadCaches, checkStorageUsage};