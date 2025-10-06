
//import { collection, getDocs, query, where } from 'firebase/firestore';
//import { db } from "../firebase-config.js";

const OMDB_API_KEY = 'c33b6cbc';


const homeMoviesIDs = ['bgtmID','tabbgtmID','bgtcmID','tabbgtcmID','bg-containerID','tabbg-containerID','bghwID','bgknmID','bgbwmID','bgmzmID','bgnwmID','bgcmID'];
const homeSeriesIDs = ['bgtsID','tabbgtsID','bgtcsID','tabbgtcsID','bglsID','tabbglsID','bghwsID','bgknsID','bgbwsID','bgmzsID','bgnwsID','bgcsID' ];

// Function to render movies and series
async function renderMoviesAndSeries() {
    const userId = 'user-id'; // Replace with the actual user ID from authentication
    for (let i = 0; i <  homeMoviesIDs.length; i++) {
        await renderData('movie', document.getElementById(homeMoviesIDs[i]),userId);   
    }
    for (let i = 0; i <  homeSeriesIDs.length; i++) {
        await renderData('series', document.getElementById(homeSeriesIDs[i]),userId);   
    }   
}

// Function to render data
async function renderData(type, container, userId) {
    const localData = getDataFromLocalStorage(type);
    if (localData && localData.length > 0) {
        //const favorites = await getFavorites(userId);
        //const downloads = await getDownloads(userId);
        localData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        renderItems(localData, container, null, null, userId);
    } else {
        const firestoreData = await getDataFromFirestore(type);
        if (firestoreData.length > 0) {
            //const favorites = await getFavorites(userId);
            //const downloads = await getDownloads(userId);
            firestoreData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
            renderItems(firestoreData, container, null, null, userId);
        } else {
            const apiData = await fetchDataFromOMDB(type);
            if (apiData) {
                storeDataInLocalStorage(apiData, type);
                await storeDataInFirestore(apiData, type);
                //const favorites = await getFavorites(userId);
                //const downloads = await getDownloads(userId);
                apiData.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
                renderItems(apiData, container, null, null, userId);
            }
        }
    }
}

// Function to handle URL parameters and update movie details
function handleParams() {
    const params = new URLSearchParams(window.location.search);
    const movieID = params.get('id');
    const selectedMovieType = params.get('type');
    renderDataInfo(movieID,selectedMovieType);

  }
function renderDataInfo(movieID,selectedMovieType){
    initDataInfo('movie',movieID,selectedMovieType);
    initDataInfo('series',movieID,selectedMovieType);
}
// Function to initialise data information
async function initDataInfo(type,movieID,selectedMovieType) {
    const localData = getDataFromLocalStorage(type);
    if (localData) {
        renderItemsInfo(localData,movieID,selectedMovieType);
    } else {
        const firestoreData = await getDataFromFirestore(type);
        if (firestoreData.length > 0) {
            renderItemsInfo(firestoreData,movieID,selectedMovieType);
        } else {
            const apiData = await fetchDataFromOMDB(type);
            if (apiData) {
                storeDataInLocalStorage(apiData, type);
                await storeDataInFirestore(apiData, type);
                renderItemsInfo(apiData,movieID,selectedMovieType);
            }
        }
    }
}


// Function to get data from local storage
function getDataFromLocalStorage(type) {
    const keys = Object.keys(localStorage).filter(key => key.startsWith(type));
    if (keys.length > 0) {
        return keys.map(key => JSON.parse(localStorage.getItem(key)));
    }
    return null;
}

// Function to get data from Firestore
async function getDataFromFirestore(type) {
    const querySnapshot = await getDocs(collection(db, type));
    const data = [];
    querySnapshot.forEach(doc => {
        data.push(doc.data());
    });
    return data;
}

// Function to fetch data from OMDB API
async function fetchDataFromOMDB(type) {
    const response = await fetch(`https://www.omdbapi.com/?s=${type === 'movie' ? 'movies' : 'series'}&apikey=${OMDB_API_KEY}`);
    const data = await response.json();
    if (data.Response === 'True') {
        return data.Search;
    }
    return null;
}

// Function to render items
function renderItems(items, location, favorites, downloads, userId) {
    let cn = 0; //counter
    items.forEach(item => {
            if (cn === 0) {
                displayLargeCardsData(location,item,null,null);
                cn++;
              }else if (cn <= 4){
                displaySmallCardsData(location,item,null,null);
                cn++;
             }

    });
}


//Display movie/series details to a specific(m/s) page
function renderItemsInfo(items,movieId,Type){

    if(Type === "movie"){
        const movie = items.find(movie => movie.imdbID === movieId);
        if(movie){
            fillMovieDetails(movie);
        }
        
    }else if (Type === 'season'){
        const [seriesId, seasonNumber] = movieId.split('-season-');
        const series = items.find(series => series.imdbID === seriesId);
        if(series){
            const season = series.Seasons.find(season => season.Season === seasonNumber);
            if(season){
                fillSeasonDetails(series, season);
            }
        }

    } else if (Type === 'episode'){
        const [seriesId, seasonNumber, episodeId] = movieId.split('-season-').join('-').split('-');
        const series = items.find(series => series.imdbID === seriesId);
        if(series){
            const season = series.Seasons.find(season => season.Season === seasonNumber);
            if(season){
                const episode = season.Episodes.find(ep => ep.imdbID === episodeId);
                if(episode){
                    fillEpisodeDetails(series,season,episode);
                }
                
            }
        }

    }
    else {
        const series = items.find(movie => movie.imdbID === movieId);
        if(series){
            if(series.type = "series"){
                fillSeriesDetails(series);
                
            }
        }

    }
    scrollToTop();

}
//--------------------------------- user favorites and downloads-----------------------------

// Function to get user's favorite data from Firestore
async function getFavorites(userId) {
    const docRef = doc(db, "favorites", userId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data().favorites : [];
}

// Function to get user's download data from Firestore
async function getDownloads(userId) {
    const docRef = doc(db, "downloads", userId);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data().downloads : [];
}
// Function to toggle favorite status
async function toggleFavorite(heartIcon, userId) {
    const itemId = heartIcon.dataset.id;
    let favorites = await getFavorites(userId);

    if (favorites.includes(itemId)) {
        favorites = favorites.filter(id => id !== itemId);
        heartIcon.classList.remove('favorite');
    } else {
        favorites.push(itemId);
        heartIcon.classList.add('favorite');
    }

    await updateFavorites(userId, favorites);
}

// Function to toggle download status
async function toggleDownload(downloadIcon, userId) {
    const itemId = downloadIcon.dataset.id;
    let downloads = await getDownloads(userId);

    if (downloads.includes(itemId)) {
        downloads = downloads.filter(id => id !== itemId);
        downloadIcon.classList.remove('downloaded');
    } else {
        downloads.push(itemId);
        downloadIcon.classList.add('downloaded');
    }

    await updateDownloads(userId, downloads);
}



// Load data on DOM content load
document.addEventListener('DOMContentLoaded', () => {
    renderMoviesAndSeries();
});

// Event listener for hashchange event (URL parameter change)
window.addEventListener('hashchange', handleParams);

