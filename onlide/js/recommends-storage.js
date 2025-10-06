// indexedDB-manager.js

const DBRFs_NAME = 'UsersRecommendsDB';
const DBRFs_VERSION = 1;

/**
 * Open the database and return a promise with the connection.
 */
function openRFsDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DBRFs_NAME, DBRFs_VERSION);

        request.onupgradeneeded = function (event) {
            const db = event.target.result;

            // Create object stores if they don't exist
            if (!db.objectStoreNames.contains('user')) {
                db.createObjectStore('user', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('recommendations')) {
                db.createObjectStore('recommendations', { keyPath: 'id', autoIncrement: true });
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
function useRFStore(storeName, callback, mode = 'readonly') {
    
    return openRFsDB().then((db) => {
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
function storeDataToRFs(storeName, data) {
    return useRFStore(storeName, (store) => store.put(data), 'readwrite');
}


/**
 * Get a single record from a store.
 * @param {String} storeName - The name of the store.
 * @param {String|Number} id - The ID of the record to fetch.
 */
function getDataFromRFs(storeName, id) {
    return useRFStore(storeName, (store) => store.get(id));
}

/**
 * Get all records from a store.
 * @param {String} storeName - The name of the store.
 */
function getAllDataFromRFs(storeName) {
    return useRFStore(storeName, (store) => store.getAll());
}

/**
 * Delete a single record from a store.
 * @param {String|Number} id - The ID of the record to delete.
 * @param {String} storeName - The name of the store.
 */
function deleteDataFromRFs(storeName, id) {
    return useRFStore(storeName, (store) => store.delete(id), 'readwrite');
}

/**
 * Clear all records in a store.
 * @param {String} storeName - The name of the store.
 */
function clearRFs(storeName) {
    return useRFStore(storeName, (store) => store.clear(), 'readwrite');
}
/**
 * Add or update a user's favorite movie in the favorites store.
 * @param {String|Number} userId - The ID of the user.
 * @param {Object} favoriteData - The favorite movie data to store.
 */
function storeRecomsToRFs(storeName, favoriteData) {
    return storeDataToRFs(storeName, favoriteData);
}

/**
 * Get a specific favorite movie for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the favorite movie.
 */
function getRecomsFromRFs(userId, id) {
    return getDataFromRFs('recommendations', id).then((favorite) => {
        return favorite && favorite.userId === userId ? favorite : null;
    });
}

/**
 * Get all favorite movies for a specific user.
 * @param {String|Number} userId - The ID of the user.
 */
function getAllRecomsFromRFs(userID) {
    return getAllDataFromRFs('recommendations').then((allFavorites) => {
        return allFavorites.filter(favorite => favorite.userId === userID);
    });
}

/**
 * Delete a specific favorite movie for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the favorite movie.
 */
function deleteRecomsFromFs(userId, id) {
    return getRecomsFromFs(userId, id).then((favorite) => {
        if (favorite) {
            return deleteDataFromFs('recommendations', id);
        }
        return Promise.reject('recommendations not found or doesn\'t belong to the user');
    });
}

/**
 * Delete all favorite movies for a user.
 * @param {String|Number} userId - The ID of the user.
 */
function deleteAllRecomsFromFs(userId) {
    return getAllRecomsFromFs(userId).then((favorites) => {
        const promises = favorites.map(favorite => deleteDataFromFs('recommendations', favorite.id));
        return Promise.all(promises);
    });
}

