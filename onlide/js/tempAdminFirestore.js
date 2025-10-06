//import { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore } from '../js/app-runner.js';
//import { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore} from '../js/offline-sync.js';
//import { downloadMovie } from '../js/download-manager.js';
//import { StoreIDsToFirestore, StoreFetchedIDsToFirestore, GetIDsFromFirestore, GetFetchedIDsFromFirestore, CheckIDsFromFirestore, fetchFromFirestore, addToFirestore} from '../js/fireStorage.js';
//import { getFavorites, getDownloads } from '../js/favorites-downloads.js';
//import { clearOldDownloadCaches, checkStorageUsage } from '../js/storage-manager.js';

// IndexedDB Setup

const DBAFs_NAME = 'AdminsFirestoreDB';
const DBAFs_VERSION = 3;


/**
 * Open the database and return a promise with the connection.
 */
function openAFsDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DBAFs_NAME, DBAFs_VERSION);

        request.onupgradeneeded = function (event) {
            const db = event.target.result;

            // Create object stores if they don't exist
            if (!db.objectStoreNames.contains('user')) {
                db.createObjectStore('user', { keyPath: 'id'});
            }    
            if (!db.objectStoreNames.contains('moviesIDs')) {
                db.createObjectStore('moviesIDs', { keyPath: 'id'});
            }
            if (!db.objectStoreNames.contains('updatedMovies')) {
                db.createObjectStore('updatedMovies', { keyPath: 'id'});
            }
            if (!db.objectStoreNames.contains('updatedSeries')) {
                db.createObjectStore('updatedSeries', { keyPath: 'id'});
            }
            if (!db.objectStoreNames.contains('deleted')) {
                db.createObjectStore('deleted', { keyPath: 'id'});
            }

        };

        request.onsuccess = function (event) {
            resolve(event.target.result);
        };

        request.onerror = function (event) {
            reject(`Error opening database: ${event.target.errorCode}`);
        };
    });
}

/**
 * General method to perform read/write operations on object stores.
 * @param {String} storeName - The name of the object store.
 * @param {Function} callback - A function that receives the store as a parameter to perform actions (get, put, delete, etc.).
 * @param {String} mode - Either 'readonly' or 'readwrite'.
 */
function useAFStore(storeName, callback, mode = 'readonly') {
    
    return openAFsDB().then((db) => {
        return new Promise((resolve, reject) => {
            const transaction = db.transaction([storeName], mode);
            const objectStore = transaction.objectStore(storeName);

            // Call the callback function (e.g., get/put/delete)
            const request = callback(objectStore);
            
            request.onsuccess = function (event) {
                resolve(event.target.result);
            };

            request.onerror = function (event) {
                reject(`Error in ${mode} operation: ${event.target.errorCode}`);
            };
        });
    });
}

/**
 * Add or update data in a store.
 * @param {String} storeName - The name of the store.
 * @param {Object} data - The data to store.
 */
function storeDataToAFs(storeName, data) {
    return useAFStore(storeName, (store) => store.put(data), 'readwrite');

}

/**
 * Get a single record from a store.
 * @param {String} storeName - The name of the store.
 * @param {String|Number} id - The ID of the record to fetch.
 */
function getDataFromAFs(storeName, id) {
    return useAFStore(storeName, (store) => store.get(id));
}

/**
 * Get all records from a store.
 * @param {String} storeName - The name of the store.
 */
function getAllDataFromAFs(storeName) {
    return useAFStore(storeName, (store) => store.getAll());
}

/**
 * Get all records from a store.
 * @param {String} storeName - The name of the store.
 */
function getAllIDsFromAFs() {
    const storeName = 'moviesIDs';
    return useAFStore(storeName, (store) => store.getAll());
}


/**
 * Delete a single record from a store.
 * @param {String|Number} id - The ID of the record to delete.
 * @param {String} storeName - The name of the store.
 */
function deleteDataFromAFs(storeName, id) {
    return useAFStore(storeName, (store) => store.delete(id), 'readwrite');
}

/**
 * Clear all records in a store.
 * @param {String} storeName - The name of the store.
 */
function clearAFs(storeName) {
    return useAFStore(storeName, (store) => store.clear(), 'readwrite');
}