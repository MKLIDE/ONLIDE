import { openIndexedDB, addItemToIndexedDB, getAllItems, storeFailedApiRequest, deleteItemFromIndexedDB } from '../js/indexedDB.js';
import { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore } from '../js/app-runner.js';
import { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore} from '../js/offline-sync.js';
import { downloadMovie } from '../js/download-manager.js';
//import { StoreIDsToFirestore, StoreFetchedIDsToFirestore, GetIDsFromFirestore, GetFetchedIDsFromFirestore, CheckIDsFromFirestore, fetchFromFirestore, addToFirestore} from '../js/fireStorage.js';
import { clearOldDownloadCaches, checkStorageUsage } from '../js/storage-manager.js';

// Function to get user's favorite data from Firestore
async function getFavorites(userId) {
    if(navigator.online){
        return fetchFromFirestore("favorites",userId)||[];
    }else{
        return await getAllItems('favorites') ||[];
    }

}

// Function to get user's download data from Firestore
async function getDownloads(userId) {
    if(navigator.online){
        return fetchFromFirestore("downloads",userId)||[];
    }else{
        return await getAllItems('wishlist') ||[];
    }
}

export { getFavorites, getDownloads };