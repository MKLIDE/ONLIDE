
//import { collection, getDocs, query, where } from 'firebase/firestore';
//import { db } from "../firebase-config.js";
//import { openIndexedDB, addItemToIndexedDB, getAllItems, storeFailedApiRequest,deleteItemFromIndexedDB, GetFetchedIDsFromIndexedDB, getAllMoviesFromIndexedDB, getAllSeriesFromIndexedDB } from '../js/indexedDB.js';
//import { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore } from '../js/app-runner.js';
//import { updateDownloads, updateFavorites, markAsSynced, syncDataToFirestore} from '../js/offline-sync.js';
//import { downloadMovie } from "../js/download-manager";
//import { StoreIDsToFirestore, StoreFetchedIDsToFirestore, GetIDsFromFirestore, GetFetchedIDsFromFirestore, CheckIDsFromFirestore, fetchFromFirestore, addToFirestore} from '../js/fireStorage.js';
//import { getFavorites, getDownloads } from '../js/favorites-downloads.js';
//import { clearOldDownloadCaches, checkStorageUsage } from '../js/storage-manager.js';
//|| [];
// tm = trending-movies
// ttm = tablet-trending-movies
// tcm = trending-classic-series
// ttcm = tablet-trending-classic-movies
// lm = latest-series
// tlm = tablet-latest-movies
//'hm'= hollywood-movies
//'km'= korean-movies
//'bm'= bollywood-movies
//'mm'= mzansi-movies
//'nm'= naija-movies
//'cm'= classic-movies

// ts = trending-series
// tts = tablet-trending-series
// tcs = trending-classic-series
// ttcs = tablet-trending-classic-series
// ls = latest-series
// tls = tablet-latest-series
//'hs'= hollywood-series
//'ks'= korean-series
//'bs'= bollywood-series
//'ms'= mzansi-series
//'ns'= naija-series
//'cs= classic-series
//console.log('Back online, syncing data...');
// guest-content.js
function showLoginPrompt() {
    const promptElement = document.createElement('div');
    promptElement.className = 'optional-login-prompt';
    promptElement.innerHTML = `<span class="modal-close">&times;</span>
        <p>Log in to save your watchlist, favorites and recieve a consistent recommendations based of on your preferences!</p>
        <button onclick="redirectToLogin()">Log In</button>
    `;
    
    document.body.appendChild(promptElement);
    promptElement.querySelector('.modal-close').addEventListener('click', () => promptElement.style.display = 'none');
}

function redirectToLogin() {
    window.location.href = 'register.html';
}

// ask user login every after 5 days of not logging in
setInterval(() => {
    if (navigator.onLine) { 
        showLoginPrompt();
    }
}, 5*24*3600000);
// Check auth state to determine user status (anonymous, Google user, email user, or admin)
function display() { 
    let USERID;

    if(localStorage.getItem('loggedInUserId')){
        USERID = localStorage.getItem('loggedInUserId');
        loadLoggedInUserContent(USERID);    
    }else{
        if(localStorage.getItem('userId')){
            USERID = localStorage.getItem('userId');
            loadReturningUserContent(USERID);    
        }else{

            if(navigator.onLine){
                // Listen for authentication changes
                onAuthStateChanged(auth, async (user) => {
                    if (user) {
                        if (user.isAnonymous) {
                            console.log("Guest browsing as anonymous user.");
                            loadGuestContent();
                        } else {
                            console.log("Logged in as:", user.email);
                            USERID = user.id;
                            localStorage.setItem('loggedInUserId',USERID);
                            loadLoggedInUserContent(USERID);         
                        }
                    } else {
                        console.log("Not logged in.");
                        loadGuestContent();
                    }
                });
            }else{
                console.log("Not logged in.");
                loadGuestContent();   
            }

        }
    }   


}
function loadLoggedInUserContent(userId) {

    let USERID;
    if(localStorage.getItem('userId')){
        USERID = localStorage.getItem('userId');
    }else{
        USERID = userId;
        localStorage.setItem('userId',USERID);
    }
    getData('user',USERID).then(userState => {
        if(userState){
            if(navigator.online){
                updateOfflineData(userState);
                displayData(userState);
                syncUserDataToFirestore(userState,userId); // Sync IndexedDB data if logged in
            }else{
                displayData(userState);
            }      
            handleParams(userState);
            //update the anonymous state to existing state
            userState.id = userId;
            storeData('user',userState);
        }else{
            const newState = {id: USERID, preferences: {},lastViwed: []};
            storeData('user',newState);
            if(navigator.online){
                updateOfflineData(newState); 
            }    
            displayData(newState);
            handleParams(newState);
        }
    });
}
function loadReturningUserContent(USERID) {

    getData('user',USERID).then(userState => {
        if(userState){
            if(navigator.online){
                updateOfflineData(userState);
                displayData(userState);
                syncUserDataToFirestore(userState,userId); // Sync IndexedDB data if logged in
            }else{
                displayData(userState);
            }      
            handleParams(userState);

        }else{
            const newState = {id: USERID, preferences: {},lastViwed: []};
            storeData('user',newState);
            if(navigator.online){
                updateOfflineData(newState); 
            }    
            displayData(newState);
            handleParams(newState);
        }
    });
}
function loadGuestContent() {
    let USERID;
    if(localStorage.getItem('userId')){
        USERID = localStorage.getItem('userId');
    }else{
        USERID = generateRandomString(10);
        localStorage.setItem('userId',USERID);
        //ask first time visitors to login
        showLoginPrompt();
    }

    getData('user',USERID).then(userState => {
        if(userState){ 
            if(navigator.online){
                updateOfflineData(userState);
            }      
            displayData(userState);
            handleParams(userState);
        }else{
            const newState = {id: USERID, preferences: {},lastViwed: []};
            storeData('user',newState);
            if(navigator.online){
                updateOfflineData(newState);                 
            }
            displayData(newState);
            handleParams(newState);
        }
    });
}

const OMDB_API_KEY = 'c33b6cbc';

const USER_ID = 'user123'; // Replace with the actual user ID from authentication
const moviesIDs = ['bghwmID','bgknmID','bgbwmID','bgmzmID','bgnwmID','bgcmID'];
const seriesIDs = ['bghwsID','bgknsID','bgbwsID','bgmzsID','bgnwsID','bgcsID'];
const latestMoviesIDs = ['bglmID','tabbglmID'];
const latestSeriesIDs = ['bglsID','tabbglsID'];
const trendMoviesIDs = ['bgtmID','tabbgtmID','bgtcmID','tabbgtcmID'];
const trendSeriesIDs = ['bgtsID','tabbgtsID','bgtcsID','tabbgtcsID'];

function generateRandomString(length){
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for(let i = 0; i < length; i++){
        const randomIndex = Math.floor(Math.random() * characters.length);
        result += characters.charAt(randomIndex);
    }
    return result;
}
async function loadMoreTrends(trends,favorites,wishlist,locationId,userState) {   
    const container = document.getElementById(locationId);
    const pagination = document.getElementById('pagination');   
    if(pagination && container){
        await displayTrendList(currentPageNumber,container,trends, favorites, wishlist);
        //await displayTrendPaginationButtons(pagination,container,trends, favorites, wishlist);
    }            
}
// Function to render movies
async function loadMoreLatest(data,favorites,wishlist,locationId,userState) {
    const container = document.getElementById(locationId);
    const pagination = document.getElementById('pagination');   
    if(pagination && container){
        await displayLatestList(currentPageNumber,container,data, favorites, wishlist);
        //await displayLatestPaginationButtons(pagination,container,data, favorites, wishlist);
    }            
}
// Function to render movies
async function loadMore(data,favorites,wishlist,locationId,userState) {
    const location = document.getElementById(locationId);
    const pagination = document.getElementById('pagination');   
    if(pagination && location){
        await displayList(locationId,location,pagination,data, favorites, wishlist,currentPageNumber);
    }            
} 

async function renderTrendMovies(trendMovies,favorites, wishlist) { 
    const counters = {};
    trendMovies.slice(0, 49).sort((a,b) => (parseFloat(b.rating) + parseInt(b.downloads_number)) - (parseFloat(a.rating) + parseInt(a.downloads_number)));
    const movies = trendMovies.slice(0, 9) || [];
    movies.sort((a,b) => (parseFloat(b.rating) + parseInt(b.downloads_number)) - (parseFloat(a.rating) + parseInt(a.downloads_number)));
    for(const item of movies) {
        if(item.type === 'movie'){              
            if(parseInt(item.year) <= 2005){
                await renderTrendItem('bgtcmID',item,counters,favorites,wishlist);
                //await renderTrendItem('tabbgtcmID',item,counters,favorites,wishlist);
            }else{
                await renderTrendItem('bgtmID',item,counters,favorites,wishlist);
                //await renderTrendItem('tabbgtmID',item,counters,favorites,wishlist);
            } 
        }
    };
}
async function renderTrendSeries(trendSeries,favorites, wishlist) { 
    const counters = {};
    trendSeries.slice(0, 49).sort((a,b) => (parseFloat(b.rating) + parseInt(b.downloads_number)) - (parseFloat(a.rating) + parseInt(a.downloads_number)));
    const series = trendSeries.slice(0, 9) || [];
    series.sort((a,b) => (parseFloat(b.rating) + parseInt(b.downloads_number)) - (parseFloat(a.rating) + parseInt(a.downloads_number)));
    for(const item of series) {
        //alert(`${series.length}`);
        if(item.type === 'series'){                     
            if(parseInt(item.year) <= 2005){
                await renderTrendItem('bgtcsID',item,counters,favorites,wishlist);
                //await renderTrendItem('tabbgtcsID',item,counters,favorites,wishlist);
            }else{
                await renderTrendItem('bgtsID',item,counters,favorites,wishlist);
                //await renderTrendItem('tabbgtsID',item,counters,favorites,wishlist);
            } 
        }
    };
}
async function renderTrendItem(locationID,item,counters,favorites,wishlist){
    const location = document.getElementById(locationID); 
    if(location){
        if(!counters[locationID]){
            counters[locationID] = 0;
        }
        if(counters[locationID] < 5){
            if(counters[locationID] === 0) {
                const counter = parseInt(counters[locationID]) + 1;
                await displayLargeCardsData(location,item,null,null,favorites, wishlist,counter,false);
            }else{
                const counter = parseInt(counters[locationID]) + 1;
                await displaySmallCardsData(location,item,null,null,favorites, wishlist,counter,false);
            } 
            counters[locationID]++;
        }

    }
}
// Function to render movies
async function loadLatestMovies(movies,favorites,wishlist,userState) {
    const counters = {};
    const latestData = movies.slice(0, 9);
    for (let i = 0; i < latestMoviesIDs.length; i++) {
        for(const item of latestData) {
            if(item.type === 'movie'){
                await renderItem(latestMoviesIDs[i],item,counters,favorites,wishlist);
            }
        };             
    } 
}

// Function to render series
async function loadLatestSeries(series,favorites,wishlist,userState) {
    const counters = {};
    const latestData = series.slice(0, 9); 
    for (let i = 0; i < latestSeriesIDs.length; i++) {
        for(const item of latestData) {
            if(item.type === 'series'){
                await renderItem(latestSeriesIDs[i],item,counters,favorites,wishlist);
            }
        };            
    }   
}

// Function to render items
async function renderMovies(movies, favorites, wishlist,userState) {
    const counters = {}; //Ensure that only are 5 movies 
    for(const item of movies) {
        if(item.type === 'movie'){
            if(item.country.toLowerCase().includes('united') || item.country.toLowerCase().includes('canada')){
                await renderItem('bghwmID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('south africa')){
                await renderItem('bgmzmID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('india')){
                await renderItem('bgbwmID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('korea')){
                await renderItem('bgknmID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('nigeria')){
                await renderItem('bgnwmID',item,counters,favorites,wishlist);
            }
            //movie to classics
            if(parseInt(item.year) <= 2005){
                await renderItem('bgcmID',item,counters,favorites,wishlist);
            } 
        }
    };
}

async function renderSeries(series,favorites, wishlist,userState) { 
    const counters = {};
    for(const item of series) {
        if(item.type === 'series'){
            if(item.country.toLowerCase().includes('united') || item.country.toLowerCase().includes('canada')){
                await renderItem('bghwsID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('south africa')){
                await renderItem('bgmzsID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('india')){
                await renderItem('bgbwsID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('korea')){
                await renderItem('bgknsID',item,counters,favorites,wishlist);
            }else if(item.country.toLowerCase().includes('nigeria')){
                await renderItem('bgnwsID',item,counters,favorites,wishlist);
            }
            //display series to classics also if qualifies.
            if(parseInt(item.year) <= 2005){
                await renderItem('bgcsID',item,counters,favorites,wishlist);
            } 
        }
    };
}
async function renderItem(locationID,item,counters,favorites,wishlist){
    const location = document.getElementById(locationID); 
    if(location){
        if(!counters[locationID]){
            counters[locationID] = 0;
        }
        if(counters[locationID] < 5){
            if (counters[locationID] === 0) {
                await displayLargeCardsData(location,item,null,null,favorites, wishlist,0,false);
            }else{
                await displaySmallCardsData(location,item,null,null,favorites, wishlist,0,false);
            } 
            counters[locationID]++;
        }

    }
}
function getFirstFiveOfType(storage,type){
    const result = [];
    for(const item of storage){
        if(item.type === type){
            result.push(item);
            if(result.length === 5) break;
        }
    }
    return result;
}

// Function to handle URL parameters and update movie details
async function handleParams(userState) {
    const params = new URLSearchParams(window.location.search);
    const movieID = params.get('id');
    const type = params.get('type');
    const trendIndex = parseInt(params.get('trend'));
    await showDataInfo(movieID,type,trendIndex,userState);   
}
async function createTrends(){
    const [movies, series] = await Promise.all([
        getAllData('movies'),
        getAllData('series')
    ]);
    //update trends
    
    for(const movie of movies){
        const item = await getData('downloads',movie.id);
            if(item){
                if(parseInt(movie.votes) >= 5000 && parseInt(movie.rating) >= 7 && parseInt(item.downloads_number) > 0){               
                    movie.trend = true;
                    movie.downloads_number = item.downloads_number;
                    storeData('moviesTrends',movie);
                    storeData('movies',movie);
                    alert('item 1');
                }else{
                    movie.trend = false;
                    movie.downloads_number = item.downloads_number;
                    storeData('movies',movie);
                    alert('item 2'); 
                }
                //alert('item');
            }else{
                if(parseInt(movie.votes) >= 100 && parseInt(movie.rating) >= 3){               
                    //alert(`${movie.country}`);
                    movie.trend = true;
                    movie.downloads_number = 0;
                    storeData('moviesTrends',movie);
                    storeData('movies',movie);
                }else{
                    //alert('item 12');
                    movie.trend = false;
                    movie.downloads_number = 0;
                    storeData('movies',movie); 
                }
            }
    };
    for(const seriesData of series){
        const item = await getData('downloads',seriesData.id);
        if(item){
            if(parseInt(seriesData.votes) >= 5000 && parseInt(seriesData.rating) >= 7 && parseInt(item.downloads_number) > 0){     
                seriesData.trend = true;
                seriesData.downloads_number = item.downloads_number;
                storeData('seriesTrends',seriesData);
                storeData('series',seriesData);
                
            }else{
                seriesData.trend = false;
                seriesData.downloads_number = item.downloads_number;
                storeData('series',seriesData); 
            }
        }else{
            if(parseInt(seriesData.votes) >= 200 && parseInt(seriesData.rating) >= 5 ){     
                seriesData.trend = true;
                seriesData.downloads_number = 0;
                storeData('seriesTrends',seriesData);
                storeData('series',seriesData);
                
            }else{
                seriesData.trend = false;
                seriesData.downloads_number = 0;
                storeData('series',seriesData); 
            } 
        }
    };
}
// Function to fetch data from Firestore and local storage
async function displayData(userState) {
    //updateOfflineData();
    await createTrends();
    const [movies, series,favorites, wishlist, moviesTrends, seriesTrends] = await Promise.all([
        getAllData('movies'),
        getAllData('series'),
        getAllFavorites(userState.id),
        getAllWishlist(userState.id),
        getAllData('moviesTrends'),
        getAllData('seriesTrends')
    ]);
    //alert(`${seriesTrends.length}`);
    series.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    movies.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    // Initialize page-specific functionality based on the current page
    const currentPage = document.body.id;
    if (currentPage === 'home') {
        //alert('offline 4');
        moviesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        seriesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        renderTrendMovies(moviesTrends,favorites,wishlist); 
        renderTrendSeries(seriesTrends,favorites,wishlist); 
        loadLatestMovies(movies,favorites,wishlist,userState);
        loadLatestSeries(series,favorites,wishlist,userState);
        renderMovies(movies,favorites,wishlist,userState);
        renderSeries(series,favorites,wishlist,userState);
    } else if (currentPage === 'videos') {
        moviesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        seriesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        renderTrendMovies(moviesTrends,favorites,wishlist); 
        renderTrendSeries(seriesTrends,favorites,wishlist);
        loadLatestMovies(movies,favorites,wishlist,userState);
        loadLatestSeries(series,favorites,wishlist,userState);
        renderMovies(movies,favorites,wishlist,userState);
        renderSeries(series,favorites,wishlist,userState);
    } else if (currentPage === 'movies') {
        renderMovies(movies,favorites,wishlist,userState);
    } else if (currentPage === 'hollywoodm') {
        loadMore(movies,favorites,wishlist,'more-bghwmID',userState);
    } else if (currentPage === 'bollywoodm') {
        loadMore(movies,favorites,wishlist,'more-bgbwmID',userState);
    } else if (currentPage === 'nollywoodm') {
        loadMore(movies,favorites,wishlist,'more-bgnwmID',userState);
    } else if (currentPage === 'koreanm') {
        loadMore(movies,favorites,wishlist,'more-bgknmID',userState);
    } else if (currentPage === 'classicm') {
        loadMore(movies,favorites,wishlist,'more-bgcmID',userState);
    } else if (currentPage === 'mzansim') {
        loadMore(movies,favorites,wishlist,'more-bgmzmID',userState);
    } else if (currentPage === 'series') {
        renderSeries(series,favorites,wishlist,userState);
    } else if (currentPage === 'hollywoods') {
        loadMore(series,favorites,wishlist,'more-bghwsID',userState);
    } else if (currentPage === 'bollywoods') {
        loadMore(series,favorites,wishlist,'more-bgbwsID',userState);
    } else if (currentPage === 'nollywoods') {
        loadMore(series,favorites,wishlist,'more-bgnwsID',userState);
    } else if (currentPage === 'koreans') {
        loadMore(series,favorites,wishlist,'more-bgknsID',userState);
    } else if (currentPage === 'classics') {
        loadMore(series,favorites,wishlist,'more-bgcsID',userState);
    } else if (currentPage === 'mzansis') {
        loadMore(series,favorites,wishlist,'more-bgmzsID',userState);
    } else if (currentPage === 'trending') {
        moviesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        seriesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        renderTrendMovies(moviesTrends,favorites,wishlist); 
        renderTrendSeries(seriesTrends,favorites,wishlist);
    } else if (currentPage === 'trendingm') {
        moviesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        loadMoreTrends(moviesTrends,favorites,wishlist,'more-bgtmID',userState);
    } else if (currentPage === 'trendings') {
        seriesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        loadMoreTrends(seriesTrends,favorites,wishlist,'more-bgtsID',userState);
    } else if (currentPage === 'trendingcm') {
        moviesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        loadMoreTrends(moviesTrends,favorites,wishlist,'more-bgtcmID',userState);
    } else if (currentPage === 'trendingcs') {
        seriesTrends.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        loadMoreTrends(seriesTrends,favorites,wishlist,'more-bgtcsID',userState);
    } else if (currentPage === 'latest') {
        loadLatestMovies(movies,favorites,wishlist,userState);
        loadLatestSeries(series,favorites,wishlist,userState);
    } else if (currentPage === 'latestm') {
        loadMoreLatest(movies,favorites,wishlist,'more-bglmID',userState);
    } else if (currentPage === 'latests') {
        loadMoreLatest(series,favorites,wishlist,'more-bglsID',userState);
    } else if (currentPage === 'profile') {
        profilePage.init();    
    } else if (currentPage === 'downloads') {
        //downloadsPage.init();
    } else if (currentPage === 'favorites') {
        //favoritesPage.init();
    } else if (currentPage === 'recommendations') {
        displayPersonalisedRecoms();
    } else if (currentPage === 'onforum') {
        onforumPage.init();
    } else if (currentPage === 'myforum') {
        myforumPage.init();
    } else if (currentPage === 'articles') {
        articlesPage.init();
    } else if (currentPage === 'trailers') {
        trailersPage.init();
    } else if (currentPage === 'asearch') {
        //searchPage.init();
    }  
}

// Function to fetch updated data online
async function updateOfflineData(userState) {

    const [newUpdatedIDs, prevFetchedIDs] = await Promise.all([
        getAllIDsFromAFs(),
        getAllFetchedIDs()
    ]);

   
    const newIDs = newUpdatedIDs.filter(item => !prevFetchedIDs.includes(item.id));
    //alert(`newIDs: ${newIDs.length}`);
    const batchSize = 10;
    for(let i = 0; i < newIDs.length; i += batchSize){
        const batch = newIDs.slice(i,i + batchSize);
        //fetch metadata
        await Promise.all(batch.map(async (newId) => {
            try{
                //alert(`ID:${newId.type},${newId.id},${newId.updatedAt}`);
                const data = fetchDataFromAPI(newId.type,newId.id,newId.updatedAt);
                if(data){
                    if(data.Type === 'series'){
                    //IndexedDB for offline display
                    storeData('series', stractureAPIData(data))
                    .then(() => { 
                        //re-write data with manual updated data
                        getDataFromAFs('updatedSeries', data.imdbID).then(seriesData =>{ 
                            if(seriesData){
                                storeData('series',seriesData);
                            }         
                        })
                        .catch((error) => console.error(error));    
                    })
                    .catch((error) => console.error(error));

                    }else{
                        //IndexedDB for offline display
                        storeData('movies', stractureAPIData(data))
                        .then(() => { 
                            //re-write data with manual updated data
                            getDataFromAFs('updatedMovies', data.imdbID).then(movie =>{
                                if(movie){
                                    storeData('movies',movie);
                                }       
                            })
                            .catch((error) => console.error(error));    
                        })
                        .catch((error) => console.error(error));

                    }
                    //mark as fetched
                    storeData('fechedIDs', {id:newId.id});
                }
            }catch (error){
                console.error(`could not fetch ID: ${newId.id} from API`,error);
                alert(`could not fetch ID: ${newId.id} from API`);
            }
        }));
    }

    getAllFavoritesFromFs(userState.id).then(favorites =>{
        if(favorites && favorites.length > 0){
            favorites.forEach(fav =>{
                storeData('favorites',fav);
            });
        }

    }).catch((error) => console.error(error)); 

    getAllWishlistFromFs(userState.id).then(wishes =>{
        if(wishes && wishes.length > 0){
            wishes.forEach(wish =>{
                storeData('wishlist',wish);
            });
        }

    }).catch((error) => console.error(error));

}

const REQUEST_LIMIT = 40; // Example: 20 requests per minute
const REQUEST_INTERVAL = 60000; // 1 minute in milliseconds

let requestCount = 0;
let errorCounter = 0;
let requestTimestamps = [];

// Function to handle API request
async function fetchDataFromAPI(type,id,updatedAt) {
    // Check rate limit
    if (requestCount >= REQUEST_LIMIT) {
        // Wait for the next interval if limit exceeded
        await new Promise(resolve => setTimeout(resolve, REQUEST_INTERVAL));
        requestCount = 0;
        requestTimestamps = [];
    }
    
    const now = Date.now();
    requestTimestamps = requestTimestamps.filter(timestamp => now - timestamp < REQUEST_INTERVAL);
    requestCount = requestTimestamps.length;

    // Perform API request
    try {

        //alert('fetch');
        const response = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${OMDB_API_KEY}`);
        if (!response.ok) throw new Error('Network response was not ok.');
        const data = await response.json();
        
        // Handle rate limit response
        if (data.Response === 'False' && data.Error.includes('rate limit')) {
            console.warn('Rate limit exceeded. Waiting before retrying...');
            await new Promise(resolve => setTimeout(resolve, REQUEST_INTERVAL));
            return fetchDataFromAPI(type,id,updatedAt); // Retry request
        }

        if (data.Response === 'True') {
            if (type === 'series') {
                const seasons = await fetchSeasonsAndEpisodes(id,data.totalSeasons,updatedAt,data.Language, data.Country);
                data.Seasons = seasons;
                requestCount = data.totalSeasons;
            }
            //Add the movie download URL to the metadata
            if(data.Type === 'movies'){              
                data.Download_url = `https://your-cloud-storage-url/${data.Title}(ONLIDE).mkv`;
                data.Subtitle_url = `https://your-cloud-storage-url/${data.Title}(ONLIDE).mkv`;
            }
            data.Type = type;
            data.UpdatedAt = updatedAt; // Timestamp for sorting
            data.Version = 1; // Initialize version
            //data.IsSynced = navigator.onLine; // Check if synced with Firestore
       
            requestCount++;
            //updateCounters();
            requestTimestamps.push(Date.now());
            return data;
        }
        
    } catch (error) {
        errorCounter++;
        //updateCounters();
        console.error('Error fetching data:', error);
        //alert('Failed to fetch data from OMDB. Please check your connection or API key.');
        //throw error; // Re-throw error to handle it later
    }
}
//Fetch Seasons and Episodes
async function fetchSeasonsAndEpisodes(seriesId, totalSeasons, updatedAt, language, country) {
    const seasons = [];
    for (let i = 1; i <= totalSeasons; i++) {
        const response = await fetch(`https://www.omdbapi.com/?i=${seriesId}&Season=${i}&apikey=${OMDB_API_KEY}`);
        const seasonData = await response.json();
        const episodes = [];
        if (seasonData.Response === 'True') {
            seasonData.Id = `${seriesId}-season-${seasonData.Season}`;
            seasonData.Title = `Season-${seasonData.Season}`;
            seasonData.Type = 'season';
            seasonData.Language = language;
            seasonData.Country = country;
            seasonData.UpdatedAt = updatedAt; // Timestamp for sorting
            seasonData.Version = 1; // Initialize version     
            
            seasonData.Episodes.forEach((ep) => {
                ep.Type = 'episode';
                ep.UpdatedAt = updatedAt; //Timestamp for sorting 
                ep.Language = language;
                ep.Country = country;
                //Add each ep's download URL to the metadata              
                ep.Download_url = `https://your-cloud-storage-url/${ep.Title}(ONLIDE).mkv`;
                ep.Subtitle_url = `https://your-cloud-storage-url/${ep.Title}(ONLIDE).mkv`;
                ep.Version = 1; // Initialize version 
                episodes.push(stractureAPIEpisodeData(ep));
            });

            seasonData.Episodes = episodes;
            seasons.push(stractureAPISeasonData(seasonData));
        }
    }
    return seasons;
}



async function showMovieDetails(movieID,favorites, wishlist,trendIndex){
    const movie = await getData('movies', movieID);
    if(movie){
        if(movie.type === "series"){
            await fillSeriesDetails(movie, favorites, wishlist,trendIndex);     
        }else{
            await fillMovieDetails(movie, favorites, wishlist,trendIndex);
        } 
    }
}
async function showSeriesDetails(movieID,favorites, wishlist,trendIndex){
    const seriesData = await getData('series', movieID);
    if(seriesData){
        if(seriesData.type === "movie"){
           await fillMovieDetails(seriesData, favorites, wishlist,trendIndex);           
        }else{
            await fillSeriesDetails(seriesData, favorites, wishlist,trendIndex);
        }
    }
    
}
async function showSeasonDetails(movieID,favorites, wishlist,trendIndex){
    const [seriesId, seasonNumber] = movieID.split('-season-');
    const seriesData = await getData('series', seriesId);
    if(seriesData){        
        const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
        if(season){
            await fillSeasonDetails(seriesData, season, favorites, wishlist,trendIndex);
        }     
    }    
}
function showEpisodeDetails(movieID,favorites, wishlist,trendIndex){
    const [seriesId, seasonNumber, episodeId] = movieID.split('-season-').join('-').split('-');
    getData('series', seriesId)
    .then((seriesData) =>{  
        if(seriesData){
            const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
            if(season){
                const episode = season.episodes.find(ep => ep.id === episodeId);
                if(episode){
                    fillEpisodeDetails(seriesData,season,episode, favorites, wishlist,trendIndex);
                }    
            }
        }
    })
    .catch((error) => console.error('Error getting ID: ',error));    
}
//Display movie/series details to a specific(m/s) page
async function showDataInfo(movieID,Type,trendIndex,userState){   
    const [favorites, wishlist] = await Promise.all([
        getAllFavorites(userState.id),
        getAllWishlist(userState.id)
    ]);

    if(Type === 'movie'){
        await showMovieDetails(movieID,favorites, wishlist, trendIndex);
    }else if(Type === 'series'){
        await showSeriesDetails(movieID,favorites, wishlist, trendIndex);
    }else if(Type === 'season'){
        await showSeasonDetails(movieID,favorites, wishlist, trendIndex);
    } else if (Type === 'episode'){
        showEpisodeDetails(movieID,favorites, wishlist, trendIndex);
    } 
    scrollToTop();
}

function saveData(){
    const localStorageMovies = JSON.parse(localStorage.getItem('movies')) || {};
    const localStorageSeries = JSON.parse(localStorage.getItem('series')) || {};
    
    const moviesData = Object.values(localStorageMovies);
    const seriesData = Object.values(localStorageSeries);
    
    moviesData.sort((a, b) => new Date(b.UpdatedAt) - new Date(a.UpdatedAt));
    seriesData.sort((a, b) => new Date(b.UpdatedAt) - new Date(a.UpdatedAt));
    //testFS();
    //testOS();
 
    /*moviesData.forEach((movieData) => {
        storeDataToAFs('moviesIDs', {id: movieData.imdbID, updatedAt: movieData.UpdatedAt, type: movieData.Type, synced: true})
            .then((m) => {
                alert(`Movie added: ${movieData.imdbID}`);
            })
            .catch((error) => console.error(`Error adding movie `, error));
        
    });
    seriesData.forEach((movieData) => {  
        // Prepare data for storage
        storeDataToAFs('moviesIDs', {id: movieData.imdbID, updatedAt: movieData.UpdatedAt, type: movieData.Type, synced: true})
            .then((m) => {
                alert(`series added: ${movieData.imdbID}`);
            })
            .catch((error) => console.error(`Error adding movie `, error));
        
    });
    alert('all the data IDs are saved');*/

    getAllData('movies')
    .then((data) => {
        data.forEach((movie,i) => {
            if(i === 1){
              //displayURL(movie.poster);
            }
        });          
    })
    .catch((error) => console.error(error));
    
}

function stractureAPIData(movieData){
    // Prepare data for storage
    const dataToStore = {
        id: movieData.imdbID,         // Ensure ID is unique
        title: movieData.Title,       // Store title
        genre: movieData.Genre,       // Store genre
        year: movieData.Year,         // Store year
        released: movieData.Released,         // Store released date
        actors: movieData.Actors,         // Store Actors
        plot: movieData.Plot,         // Store plot
        poster: movieData.Poster,     // Store poster URL
        trailer_url: '',     // Store trailer URL
        download_url: '',     // Store file download URL
        subtitle_url: '',     // Store file download URL
        rating: movieData.imdbRating,  // Store IMDb rating
        votes: movieData.imdbVotes,  // Store IMDb rating votes
        updatedAt: movieData.UpdatedAt,  // Store IMDb rating
        version: movieData.Version, // store the update version
        language: movieData.Language, // movie language
        country: movieData.Country, // movie country
        type: movieData.Type  // Store Type
    };

    if(dataToStore.type === 'series'){
        dataToStore.seasons = movieData.Seasons || []; // Store Type
    }else{
        dataToStore.download_url = movieData.Download_url;     // Store file download URL
        dataToStore.subtitle_url = movieData.Subtitle_url;     // Store file download URL
    }

    return dataToStore;
}
function stractureAPISeasonData(movieData){
    // Prepare data for storage
    const dataToStore = {
        id: movieData.Id,         // Ensure ID is unique
        title: movieData.Title,       // Store title
        season_number: movieData.Season,
        released: '',
        episodes: movieData.Episodes,
        year: '',         // Store year
        actors: '',         // Store Actors
        poster: '',     // Store poster URL
        trailer_url: '',     // Store trailer URL
        rating: '',  // Store IMDb rating
        votes: '',  // Store IMDb rating votes
        updatedAt: movieData.UpdatedAt,  // Store IMDb rating
        version: movieData.Version, // store the update version
        language: movieData.Language, // movie language
        country: movieData.Country, // movie country
        type: movieData.Type  // Store Type
    };
    return dataToStore;
}
function stractureAPIEpisodeData(movieData){
    // Prepare data for storage
    const dataToStore = {
        id: movieData.imdbID,
        episode_number: movieData.Episode,         // Ensure ID is unique
        title: movieData.Title,       // Store title
        year: '',         // Store year
        released: movieData.Released,         // Store released date
        actors: '',         // Store Actors
        plot: '',         // Store plot
        poster: '',     // Store poster URL
        trailer_url: '',     // Store trailer URL
        download_url: movieData.Download_url,     // Store file download URL
        subtitle_url: movieData.Subtitle_url,     // Store file download URL
        rating: '',  // Store IMDb rating
        votes: '',  // Store IMDb rating votes
        updatedAt: movieData.UpdatedAt,  // Store IMDb rating
        version: movieData.Version, // store the update version
        language: movieData.Language, // movie language
        country: movieData.Country, // movie country
        type: movieData.Type  // Store Type
    };
    return dataToStore;
}

// Register the Service Worker
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
        .then((registration) => {
            console.log('Service Worker registered with scope:', registration.scope);
            // Request background sync capability
            if ('sync' in registration){
                return registration.sync.register('retry-failed-requests');
            }
        })
        .catch((error) => {
            console.log('Service Worker registration failed:', error);
        });
    });

}
document.addEventListener('DOMContentLoaded', function() {
    //console.log('Back online, syncing data...');
    display();     
});
// Event listener for hashchange event (URL parameter change)
window.addEventListener('hashchange', () =>{
    display();   
});
// Listen for online/offline changes
window.addEventListener('online', handleOnlineMode);
window.addEventListener('offline', handleOfflineMode);

function handleOnlineMode() {
    alert('You are accessing ONLIDE online');
}
function handleOfflineMode() {
    alert('You are accessing ONLIDE offline');
}
// Update new data every hour
setInterval(() => {
    if (navigator.onLine) {
        display();       
    }
}, 3600000);

// Initialize the display and sync process

// Detect when user is online and sync wishlist/favorites
window.addEventListener('online', () => {
    console.log('Back online, syncing data...');
    display()
    retryFailedRequests();
});



