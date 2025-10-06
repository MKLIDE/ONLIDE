// indexedDB-manager.js

const DBFs_NAME = 'UsersFirestoreDB';
const DBFs_VERSION = 2;

/**
 * Open the database and return a promise with the connection.
 */
function openFsDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DBFs_NAME, DBFs_VERSION);

        request.onupgradeneeded = function (event) {
            const db = event.target.result;

            // Create object stores if they don't exist
            if (!db.objectStoreNames.contains('user')) {
                db.createObjectStore('user', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('wishlist')) {
                db.createObjectStore('wishlist', { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('favorites')) {
                db.createObjectStore('favorites', { keyPath: 'id' });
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
function useFStore(storeName, callback, mode = 'readonly') {
    
    return openFsDB().then((db) => {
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
function storeDataToFs(storeName, data) {
    return useFStore(storeName, (store) => store.put(data), 'readwrite');
}


/**
 * Get a single record from a store.
 * @param {String} storeName - The name of the store.
 * @param {String|Number} id - The ID of the record to fetch.
 */
function getDataFromFs(storeName, id) {
    return useFStore(storeName, (store) => store.get(id));
}

/**
 * Get all records from a store.
 * @param {String} storeName - The name of the store.
 */
function getAllDataFromFs(storeName) {
    return useFStore(storeName, (store) => store.getAll());
}

/**
 * Delete a single record from a store.
 * @param {String|Number} id - The ID of the record to delete.
 * @param {String} storeName - The name of the store.
 */
function deleteDataFromFs(storeName, id) {
    return useFStore(storeName, (store) => store.delete(id), 'readwrite');
}

/**
 * Clear all records in a store.
 * @param {String} storeName - The name of the store.
 */
function clearFs(storeName) {
    return useFStore(storeName, (store) => store.clear(), 'readwrite');
}
/**
 * Add or update a user's favorite movie in the favorites store.
 * @param {String|Number} userId - The ID of the user.
 * @param {Object} favoriteData - The favorite movie data to store.
 */
function storeFavoriteToFs(storeName, favoriteData) {
    return storeDataToFs(storeName, favoriteData);
}

/**
 * Add or update a user's wishlist item in the wishlist store.
 * @param {String|Number} userId - The ID of the user.
 * @param {Object} wishlistData - The wishlist item data to store.
 */
function storeWishlistToFs(storeName, wishlistData) {
    return storeDataToFs(storeName, wishlistData);
}

/**
 * Get a specific favorite movie for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the favorite movie.
 */
function getFavoriteFromFs(userId, id) {
    return getDataFromFs('favorites', id).then((favorite) => {
        return favorite && favorite.userId === userId ? favorite : null;
    });
}

/**
 * Get a specific wishlist item for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the wishlist item.
 */
function getWishlistItemFromFs(userId, id) {
    return getDataFromFs('wishlist', id).then((wishlist) => {
        return wishlist && wishlist.userId === userId ? wishlist : null;
    });
}

/**
 * Get all favorite movies for a specific user.
 * @param {String|Number} userId - The ID of the user.
 */
function getAllFavoritesFromFs(userID) {
    return getAllDataFromFs('favorites').then((allFavorites) => {
        return allFavorites.filter(favorite => favorite.userId === userID);
    });
}

/**
 * Get all wishlist items for a specific user.
 * @param {String|Number} userId - The ID of the user.
 */
function getAllWishlistFromFs(userID) {
    return getAllDataFromFs('wishlist').then((allWishlist) => {
        return allWishlist.filter(wishlist => wishlist.userId === userID);
    });
}

/**
 * Delete a specific favorite movie for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the favorite movie.
 */
function deleteFavoriteFromFs(userId, id) {
    return getFavoriteFromFs(userId, id).then((favorite) => {
        if (favorite) {
            return deleteDataFromFs('favorites', id);
        }
        return Promise.reject('Favorite not found or doesn\'t belong to the user');
    });
}

/**
 * Delete a specific wishlist item for a user.
 * @param {String|Number} userId - The ID of the user.
 * @param {String|Number} id - The ID of the wishlist item.
 */
function deleteWishlistItemFromFs(userId, id) {
    return getWishlistItemFromFs(userId, id).then((wishlist) => {
        if (wishlist) {
            return deleteDataFromFs('wishlist', id);
        }
        return Promise.reject('Wishlist item not found or doesn\'t belong to the user');
    });
}

/**
 * Delete all favorite movies for a user.
 * @param {String|Number} userId - The ID of the user.
 */
function deleteAllFavoritesFromFs(userId) {
    return getAllFavoritesFromFs(userId).then((favorites) => {
        const promises = favorites.map(favorite => deleteDataFromFs('favorites', favorite.id));
        return Promise.all(promises);
    });
}

/**
 * Delete all wishlist items for a user.
 * @param {String|Number} userId - The ID of the user.
 */
function deleteAllWishlistFromFs(userId) {
    return getAllWishlistFromFs(userId).then((wishlistItems) => {
        const promises = wishlistItems.map(item => deleteDataFromFs('wishlist', item.id));
        return Promise.all(promises);
    });
}