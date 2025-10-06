
function markAsSynced(storageName,Id){
    getData(storageName,Id).then((itemData) => {     
        if (itemData) {
            itemData.synced = true;
            storeData(storageName,itemData);
        }       
    });
}

// Sync IndexedDB to Firestore
async function syncAdminDataToFirestore(adminState) {
    getAllData('moviesIDs')
    .then((moviesIDs) => {      
        moviesIDs.forEach(movieID => {
            if (!movieID.synced) {
                storeDataToAFs('moviesIDs', movieID);
                //storeDataToFS(adminState.id, 'updatedMovies', updatedMovie);
                markAsSynced('moviesIDs', movieID.id);
            }   
        });
    })
    .catch((error) => console.error(error));
    getAllData('updatedMovies')
    .then((updatedMovies) => {      
        updatedMovies.forEach(updatedMovie => {
            if (!updatedMovie.synced) {
                storeDataToAFs('updatedMovies', updatedMovie);
                //storeDataToFS(adminState.id, 'updatedMovies', updatedMovie);
                markAsSynced('updatedMovies', updatedMovie.id);
            }
        });
    })
    .catch((error) => console.error(error));
     getAllData('updatedSeries')
    .then((updatedSeries) => {      
        updatedSeries.forEach(updatedSeriesData => {
            if (!updatedSeriesData.synced) {
                storeDataToAFs('updatedSeries', updatedSeriesData);
                //storeDataToFS(adminState.id, 'updatedSeries', updatedSeriesData);
                markAsSynced('updatedSeries', updatedSeriesData.id);
            }
        });
    })
    .catch((error) => console.error(error));

    getAllData('adminDeletes')
    .then((deletedData) => {     
        deletedData.forEach(deletedItem => {
            deleteDataFromAFs('moviesIDs',deletedItem.id);
            //deleteDataFromFS(adminState.id, 'moviesIDs', deletedItem.id);
            deleteDataFromAFs('moviesUpdates',deletedItem.id);
            //deleteDataFromFS(adminState.id, 'moviesUpdates', deletedItem.id);
            deleteDataFromAFs('seriesUpdates',deletedItem.id);
            //deleteDataFromFS(adminState.id, 'seriesUpdates', deletedItem.id);
            //store a record of deleted IDs to firestore (auto stored)
            //finally clear the ID from offline deletes storage
            deleteData('adminDeletes', deletedItem.id);     
        });
    })
    .catch((error) => console.error(error));
}
// Sync wishlist and favorites with Firestore
async function syncUserDataToFirestore(userState,userId) {
    // Sync movies
    getAllWishlist(userState.id).then((downloads) => {
        downloads.forEach((download) => {
            if (!download.synced) {
                storeWishlistToFs('wishlist', download);
                //storeDataToFS(userId, 'wishlist', dowmload);
                markAsSynced('wishlist', download.id);
            }
        });
    }).catch((error) => console.error(error));
    getAllFavorites(userState.id).then((favorites) => {
        favorites.forEach((favorite) => {
            if (!favorite.synced) {
                storeFavoriteToFs('favorites', favorite);
                //storeDataToFS(userId, 'favorites', favorite);
                markAsSynced('favorites', favorite.id);
            }
        });
    }).catch((error) => console.error(error));
    getAllData('userDeletes')
    .then((deletedData) => {     
        deletedData.forEach(deletedItem => {
            deleteWishlistItemFromFs(userState.id, deletedItem.id);
            //deleteDataFromFS(userId, 'wishlist', deletedItem.id);
            deleteFavoriteItemFromFs(userState.id, deletedItem.id);
            //deleteDataFromFS(userId, 'favorites', deletedItem.id);
            //finally clear the ID from offline deletes storage
            deleteData('userDeletes', deletedItem.id);
        });
    }).catch((error) => console.error(error));

}

//export { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore};