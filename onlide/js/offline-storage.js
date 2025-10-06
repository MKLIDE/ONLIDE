// indexedDB-manager.js
const DB_NAME = 'MoviesSeriesDB';
const DB_VERSION = 8;

/*** Open the database and return a promise with the connection.
 */

function openDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = function (event) {
            const db = event.target.result;

            // Create object stores if they don't exist
            if (!db.objectStoreNames.contains('user')) {
                db.createObjectStore('user', { keyPath: 'id' });
            } 
            if (!db.objectStoreNames.contains('movies')) {
                db.createObjectStore('movies', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('series')) {
                db.createObjectStore('series', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('wishlist')) {
                db.createObjectStore('wishlist', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('favorites')) {
                db.createObjectStore('favorites', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('fetchedIDs')) {
                db.createObjectStore('fetchedIDs', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('moviesIDs')) {
                db.createObjectStore('moviesIDs', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('updatedMovies')) {
                db.createObjectStore('updatedMovies', { keyPath: 'id'});
            }
            if (!db.objectStoreNames.contains('updatedSeries')) {
                db.createObjectStore('updatedSeries', { keyPath: 'id'});
            }
            if (!db.objectStoreNames.contains('userDeletes')) {
                db.createObjectStore('userDeletes', { keyPath: 'id'});
            }
            if (!db.objectStoreNames.contains('adminDeletes')) {
                db.createObjectStore('adminDeletes', { keyPath: 'id'});
            }      
            if (!db.objectStoreNames.contains('failedRequests')) {
                db.createObjectStore('failedRequests', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('failedDownloads')) {
                db.createObjectStore('failedDownloads', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('recommendations')) {
                db.createObjectStore('recommendations', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('moviesTrends')) {
                db.createObjectStore('moviesTrends', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('seriesTrends')) {
                db.createObjectStore('seriesTrends', { keyPath: 'id', autoIncrement: true });
            }
            if (!db.objectStoreNames.contains('downloads')) {
                db.createObjectStore('downloads', { keyPath: 'id', autoIncrement: true });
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
function useStore(storeName, callback, mode = 'readonly') {
    
    return openDB().then((db) => {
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
function storeData(storeName, data) {
    return useStore(storeName, (store) => store.put(data), 'readwrite');
}

/**
 * Get a single record from a store.
 * @param {String} storeName - The name of the store.
 * @param {String|Number} id - The ID of the record to fetch.
 */
function getData(storeName, id) {
    return useStore(storeName, (store) => store.get(id));
}

/**
 * Get all records from a store.
 * @param {String} storeName - The name of the store.
 */
function getAllData(storeName) {
    return useStore(storeName, (store) => store.getAll());
}
/**
 * Get all fetched ID's records from a store.
 * @param {String} storeName - The name of the store.
 */
function getAllFetchedIDs() {
    const storeName = 'fetchedIDs';
    return useStore(storeName, (store) => store.getAll());
}
/**
 * Delete a single record from a store.
 * @param {String|Number} id - The ID of the record to delete.
 * @param {String} storeName - The name of the store.
 */
function deleteData(storeName, id) {
    return useStore(storeName, (store) => store.delete(id), 'readwrite');
}

/**
 * Clear all records in a store.
 * @param {String} storeName - The name of the store.
 */
function clearStore(storeName) {
    return useStore(storeName, (store) => store.clear(), 'readwrite');
}

/**
 * Add or update a user's favorite movie in the favorites store.
 * @param {String|Number} userId - The ID of the user.
 * @param {Object} favoriteData - The favorite movie data to store.
 */
function storeFavorite(storeName, favoriteData) {
    return useStore(storeName, (store) => store.put(favoriteData), 'readwrite');
}

/**
 * Add or update a user's wishlist item in the wishlist store.
 * @param {String|Number} userId - The ID of the user.
 * @param {Object} wishlistData - The wishlist item data to store.
 */
function storeWishlist(storeName, wishlistData) {
    return storeData(storeName, wishlistData);
}

/**
 * Get a specific favorite movie for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the favorite movie.
 */
function getFavorite(userId, id) {
    return getData('favorites', id).then((favorite) => {
        return favorite && favorite.userId === userId ? favorite : null;
    });
}

/**
 * Get a specific wishlist item for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the wishlist item.
 */
function getWishlistItem(userId, id) {
    return getData('wishlist', id).then((wishlist) => {
        return wishlist && wishlist.userId === userId ? wishlist : null;
    });
}

/**
 * Get all favorite movies for a specific user.
 * @param {String|Number} userId - The ID of the user.
 */
function getAllFavorites(userID) {
    return getAllData('favorites').then((allFavorites) => {
        return allFavorites.filter(favorite => favorite.userId === userID);
    });
}

/**
 * Get all wishlist items for a specific user.
 * @param {String|Number} userId - The ID of the user.
 */
function getAllWishlist(userID) {
    return getAllData('wishlist').then((allWishlist) => {
        return allWishlist.filter(wishlist => wishlist.userId === userID);
    });
}

/**
 * Delete a specific favorite movie for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the favorite movie.
 */
function deleteFavorite(userId, id) {
    return getFavorite(userId, id).then((favorite) => {
        if (favorite) {
            return deleteData('favorites', id);
        }
        return Promise.reject('Favorite not found or doesn\'t belong to the user');
    });
}

/**
 * Delete a specific wishlist item for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the wishlist item.
 */
function deleteWishlistItem(userId, id) {
    return getWishlistItem(userId, id).then((wishlist) => {
        if (wishlist) {
            return deleteData('wishlist', id);
        }
        return Promise.reject('Wishlist item not found or doesn\'t belong to the user');
    });
}

/**
 * Delete all favorite movies for a user.
 * @param {String|Number} userId - The ID of the user.
 */
function deleteAllFavorites(userId) {
    return getAllFavorites(userId).then((favorites) => {
        const promises = favorites.map(favorite => deleteData('favorites', favorite.id));
        return Promise.all(promises);
    });
}

/**
 * Delete all wishlist items for a user.
 * @param {String|Number} userId - The ID of the user.
 */
function deleteAllWishlist(userId) {
    return getAllWishlist(userId).then((wishlistItems) => {
        const promises = wishlistItems.map(item => deleteData('wishlist', item.id));
        return Promise.all(promises);
    });
}