
//import { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore } from '../js/app-runner.js';
//import { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore} from '../js/offline-sync.js';
//import { downloadMovie } from '../js/download-manager.js';
//import { StoreIDsToFirestore, StoreFetchedIDsToFirestore, GetIDsFromFirestore, GetFetchedIDsFromFirestore, CheckIDsFromFirestore, fetchFromFirestore, addToFirestore} from '../js/fireStorage.js';
//import { getFavorites, getDownloads } from '../js/favorites-downloads.js';
//import { clearOldDownloadCaches, checkStorageUsage } from '../js/storage-manager.js';

// IndexedDB Setup
function openIndexedDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('mediaDatabase', 1);

        request.onupgradeneeded = function (event) {
            const db = event.target.result;

            // Create object stores if they don't exist
            if (!db.objectStoreNames.contains('movies')) {
                db.createObjectStore('movies', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('series')) {
                db.createObjectStore('series', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('failedRequests')) {
                db.createObjectStore('failedRequests', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('PreviouslyFechedImdbIDsfromAPI')) {
                db.createObjectStore('PreviouslyFechedImdbIDsfromAPI', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('wishlist')) {
                db.createObjectStore('wishlist', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('favorites')) {
                db.createObjectStore('favorites', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('downloads')) {
                db.createObjectStore('downloads', { keyPath: 'id', autoIncrement: true });
            }
        };

        request.onsuccess = function (event) {
            const db = event.target.result;
            resolve(db);
        };

        request.onerror = function (event) {
            console.error("Error opening IndexedDB:", event.target.error);
            reject(event.target.error);
        };
    });
}

// Save failedRequest, movie or series in IndexedDB

function addItemToIndexedDB(storeName, data) {
    alert('2343');
    return openIndexedDB().then(db => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);
        alert('2343');
        return new Promise((resolve, reject) => {
            const request = store.add(data);
            
            request.onsuccess = () => {
                console.log(`Added data to ${storeName}`, data);
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                console.error(`Error adding data to ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}
function addIdToIndexedDB(storeName, id) {
    return openIndexedDB().then(db => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        return new Promise((resolve, reject) => {
            const request = store.add(id);
            
            request.onsuccess = () => {
                console.log(`Added ID to ${storeName}`, id);
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                console.error(`Error adding ID to ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}
// Fetch all data from IndexedDB
function getAllItems(storeName) {
    return openIndexedDB().then(db => {
        const transaction = db.transaction(storeName, 'readonly');
        const store = transaction.objectStore(storeName);

        return new Promise((resolve, reject) => {
            const request = store.getAll();
            
            request.onsuccess = () => {
                console.log(`All data from ${storeName}:`, request.result);
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                console.error(`Error retrieving all data from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

function getAllMoviesFromIndexedDB(){
    return getAllItems('movies');
}
function getAllSeriesFromIndexedDB(){
    return  getAllItems('series');
}

function GetFetchedIDsFromIndexedDB(){
    return  getAllItems('PreviouslyFechedImdbIDsfromAPI')
}

// Function to store failed API request in IndexedDB
async function storeFailedApiRequest(url, method, headers, body) {
    await addItemToIndexedDB('failedRequests',{ id: Date.now(), url, method, headers, body });   
}


function deleteItemFromIndexedDB(storeName, id) {
    return openIndexedDB().then(db => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            
            request.onsuccess = () => {
                console.log(`Deleted data from ${storeName} for ID ${id}`);
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                console.error(`Error deleting data from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}

function restIndexedDB(storeName) {
    return openIndexedDB().then(db => {
        const transaction = db.transaction(storeName, 'readwrite');
        const store = transaction.objectStore(storeName);

        return new Promise((resolve, reject) => {
            const request = store.delete();
            
            request.onsuccess = () => {
                console.log(`Deleted all data from ${storeName}`);
                resolve(request.result);
            };
            
            request.onerror = (event) => {
                console.error(`Error deleting all data from ${storeName}:`, event.target.error);
                reject(event.target.error);
            };
        });
    });
}
function testMI(){
    alert('indexedDB');
}
//export { openIndexedDB, addItemToIndexedDB, getAllItems, storeFailedApiRequest,deleteItemFromIndexedDB, GetFetchedIDsFromIndexedDB, getAllMoviesFromIndexedDB, getAllSeriesFromIndexedDB }; 

