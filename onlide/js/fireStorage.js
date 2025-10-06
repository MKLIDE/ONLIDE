import { doc, setDoc, getDoc, deleteDoc, collection, addDoc, getDocs, query, where } from 'firebase/firestore';

/**
 * Store a movie in Firestore for a specific user.
 * @param {String} userId - The ID of the user.
 * @param {String} collectionName - The collection to store (favorites, wishlist, or moviesID).
 * @param {Object} movieData - The movie data to store.
 */
async function storeDataToFS(userId, collectionName, movieData) {
    try {
        await setDoc(doc(db, collectionName, `${userId}_${movieData.id}`), movieData);
        console.log(`${collectionName} movie stored successfully!`);
    } catch (error) {
        console.error(`Error storing ${collectionName}:`, error);
    }
}

/**
 * Get a specific movie from Firestore for a user.
 * @param {String} userId - The ID of the user.
 * @param {String} collectionName - The collection to get from (favorites, wishlist, or moviesID).
 * @param {String} movieId - The ID of the movie to retrieve.
 */
async function getDataFromFS(userId, collectionName, movieId) {
    try {
        const docSnap = await getDoc(doc(db, collectionName, `${userId}_${movieId}`));
        return docSnap.exists() ? docSnap.data() : null;
    } catch (error) {
        console.error(`Error getting ${collectionName} movie:`, error);
    }
}

/**
 * Get all movies from a collection for a specific user.
 * @param {String} userId - The ID of the user.
 * @param {String} collectionName - The collection to get from (favorites, wishlist, or moviesID).
 */
async function getAllMovies(userId, collectionName) {
    try {
        const q = query(collection(db, collectionName), where("userId", "==", userId));
        const querySnapshot = await getDocs(q);
        let movies = [];
        querySnapshot.forEach((doc) => {
            movies.push(doc.data());
        });
        return movies;
    } catch (error) {
        console.error(`Error getting all movies from ${collectionName}:`, error);
    }
}

/**
 * Delete a specific movie from Firestore and store the deleted ID in a 'deletedMovies' collection.
 * @param {String} userId - The ID of the user.
 * @param {String} collectionName - The collection to delete from (favorites, wishlist, or moviesID).
 * @param {String} movieId - The ID of the movie to delete.
 */
async function deleteDataFromFS(userId, collectionName, movieId) {
    try {
        await deleteDoc(doc(db, collectionName, `${userId}_${movieId}`));
        await storeDeletedDataToFS(userId, movieId);  // Store the deleted ID
        console.log(`${collectionName} movie deleted successfully!`);
    } catch (error) {
        console.error(`Error deleting movie from ${collectionName}:`, error);
    }
}

/**
 * Store a deleted movie ID to the 'deletedMovies' collection in Firestore.
 * @param {String} userId - The ID of the user.
 * @param {String} movieId - The ID of the deleted movie.
 */
async function storeDeletedDataToFS(userId, movieId) {
    try {
        const deletedMovie = {
            userId,
            movieId,
            deletedAt: new Date()
        };
        await addDoc(collection(db, "deletedMovies"), deletedMovie);
        console.log("Deleted movie ID stored successfully!");
    } catch (error) {
        console.error('Error storing deleted movie ID:', error);
    }
}

/**
 * Delete all movies from a collection for a user.
 * @param {String} userId - The ID of the user.
 * @param {String} collectionName - The collection to delete all from (favorites, wishlist, or moviesID).
 */
async function deleteAllMovies(userId, collectionName) {
    try {
        const movies = await getAllMovies(userId, collectionName);
        const deletePromises = movies.map(movie => deleteMovie(userId, collectionName, movie.id));
        await Promise.all(deletePromises);
        console.log(`All movies deleted from ${collectionName} successfully!`);
    } catch (error) {
        console.error(`Error deleting all movies from ${collectionName}:`, error);
    }
}
