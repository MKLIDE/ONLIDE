
//import { db } from  "../firebase-config.js";
//import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';
//import { displayImp } from  "./js/imprt.js";
//displayImp();


const OMDB_API_KEY = 'c33b6cbc';
const deleteOmdbIdInput = document.getElementById('delete-omdb-id');
const typeSelect = document.getElementById('typeToDelete');
const deleteItemButton = document.getElementById('delete-item-button');
const resetStorageButton = document.getElementById('reset-storage-button');


const REQUEST_LIMIT = 20; // Example: 20 requests per minute
const REQUEST_INTERVAL = 60000; // 1 minute in milliseconds

let requestCount = 0;
let errorCounter = 0;
let requestTimestamps = [];

// Function to handle API request
async function fetchDataFromOMDB(type, id) {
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
        const response = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${OMDB_API_KEY}`);
        if (!response.ok) throw new Error('Network response was not ok.');
        const data = await response.json();
        
        // Handle rate limit response
        if (data.Response === 'False' && data.Error.includes('rate limit')) {
            console.warn('Rate limit exceeded. Waiting before retrying...');
            await new Promise(resolve => setTimeout(resolve, REQUEST_INTERVAL));
            return fetchDataFromOMDB(type, id); // Retry request
        }

        if (data.Response === 'True') {
            if (type === 'series') {
                const seasons = await fetchSeasonsAndEpisodes(id, data.totalSeasons, data.Language, data.Country);
                data.Seasons = seasons;
                requestCount = data.totalSeasons;
            }
            //Add the movie download URL to the metadata
            if(type === 'movie'){              
                data.Download_url = `https://your-cloud-storage-url/${data.Title}(ONLIDE).mkv`;
                data.Subtitle_url = `https://your-cloud-storage-url/${data.Title}(ONLIDE).mkv`;
            }

            data.Type = type;
            data.UpdatedAt = new Date().toISOString(); // Timestamp for sorting
            data.Version = 1; // Initialize version
            //data.IsSynced = navigator.onLine // Check if synced with Firestore
       
            requestCount++;
            updateCounters();
            requestTimestamps.push(Date.now());
            return data;
        }
        

    } catch (error) {
        errorCounter++;
        updateCounters();
        console.error('Error fetching data:', error);
        alert('Failed to fetch data from OMDB. Please check your connection or API key.');
        //throw error; // Re-throw error to handle it later
    }
}

// Update counters for API success and error requests
function updateCounters() {
    document.getElementById('success-counter').textContent = requestCount;
    document.getElementById('error-counter').textContent = errorCounter;
}

async function fetchSeasonsAndEpisodes(seriesId, totalSeasons, language,country) {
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
            seasonData.UpdatedAt = new Date().toISOString(); // Timestamp for sorting 
            seasonData.Version = 1; // Initialize version     
            
            seasonData.Episodes.forEach((ep) => {
                ep.Type = 'episode';
                ep.UpdatedAt = new Date().toISOString(); // Timestamp for sorting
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
function displayEpisodes(series,season){
    const contentList = document.getElementById(`episodes-list-${season.id}`);
    contentList.innerHTML = '';
    const close = document.createElement('span');
    close.classList.add('modal-close');
    close.innerHTML = `&times;`;
    contentList.appendChild(close);
    season.episodes.forEach(episode =>{
        const item = document.createElement('div');
        item.classList.add('content-item');
        item.setAttribute('data-id', episode.id);
        item.setAttribute('data-type', episode.type);
    
        item.innerHTML = `
            <h3>Episode-${episode.episode_number} (${episode.type}) (${episode.id})</h3>
            <button class="view-episode-btn">View Episode-${episode.episode_number} Details</button>
            <button class="edit-episode-btn">Edit Episode-${episode.episode_number}</button>
            <button class="delete-episode-btn">Delete Episode-${episode.episode_number}</button>
        `;
        contentList.appendChild(item);
    
        item.querySelector('.view-episode-btn').addEventListener('click', () => viewDetails(episode.type, episode));
        item.querySelector('.edit-episode-btn').addEventListener('click', () => editEpisode(series,season, episode));
        item.querySelector('.delete-episode-btn').addEventListener('click', async () => {
            await deleteEpisode(series,season,episode);
            item.remove();
        });
        
    });
    contentList.style.display = 'block';  
    contentList.querySelector('.modal-close').addEventListener('click', () => contentList.style.display = 'none');
       
}
function displaySeasons(series){
    const contentList = document.getElementById(`seasons-list-${series.id}`);
    contentList.innerHTML = '';
    const close = document.createElement('span');
    close.classList.add('modal-close');
    close.innerHTML = `&times;`;
    contentList.appendChild(close);
    series.seasons.forEach(season =>{ 
        const item = document.createElement('div');
        item.classList.add('content-item');
        item.setAttribute('data-id', season.id);
        item.setAttribute('data-type', season.type);
    
        item.innerHTML = `
            <h3>Season-${season.season_number} (${season.type}) (${season.id})</h3>
            ${season.episodes ? 
            `<p><strong>Number of episodes:</strong> ${season.episodes.length}</p>
            <button class="view-episodes-btn">View Episodes</button>
            <button class="view-season-btn">View Season-${season.season_number} Details</button>
            <button class="edit-season-btn">Edit Season-${season.season_number}</button>
            <button class="delete-season-btn">Delete Season-${season.season_number}</button>
             <div id="episodes-list-${season.id}"></div>` : ''}

        `;
        contentList.appendChild(item);
        item.querySelector('.view-episodes-btn').addEventListener('click', () => displayEpisodes(series,season));
        item.querySelector('.view-season-btn').addEventListener('click', () => viewDetails(season.type, season.id, season));
        item.querySelector('.edit-season-btn').addEventListener('click', () => editSeason(series, season));
        item.querySelector('.delete-season-btn').addEventListener('click', async () => {
            await deleteSeason(series, season);
            item.remove();
        });

    });
    contentList.style.display = 'block';  
    contentList.querySelector('.modal-close').addEventListener('click', () => contentList.style.display = 'none');


}
// Function to display content on the admin page
function displayContent(type, id, data) {
    const contentList = document.getElementById(`${type}-list`);
    if(data && data !== null){   
        const item = document.createElement('div');
        item.classList.add('content-item');
        item.setAttribute('data-id', id);
        item.setAttribute('data-type', type);
    
        item.innerHTML = `
            <h3>${data.title} (${type}) (${id})</h3>
            <p>${data.year}</p>
            <p>${data.genre}</p>
            ${type === 'series' && data.seasons ? 
            `<p><strong>Number of seasons:</strong> ${data.seasons.length}</p>
             <button class="view-seasons-btn">View Seasons</button>
            <button class="view-btn">View Series Details</button>
            <button class="edit-btn">Edit Series</button>
            <button class="delete-btn">Delete Series</button>
             <div id="seasons-list-${id}"></div>` : ''}
            ${type === 'movies' || type === 'movie'? `
            <button class="view-btn">View Movie Details</button>
            <button class="edit-btn">Edit Movie</button>
            <button class="delete-btn">Delete Movie</button>` : ''}
         `;
        contentList.appendChild(item);
        if(type === 'series'){
            item.querySelector('.view-seasons-btn').addEventListener('click', () => displaySeasons(data));
        } 
        item.querySelector('.view-btn').addEventListener('click', () => viewDetails(type, data));
        item.querySelector('.edit-btn').addEventListener('click', () => editContent(type, id, data));
        item.querySelector('.delete-btn').addEventListener('click', async () => {
            await deleteContent(type, id);
            item.remove();
        });
    }else{
        const item = document.createElement('div');
        item.classList.add('content-item');
        item.innerHTML = `
            <h3>Such item does not exist. Try using item's ID<h3>
         `;
        contentList.appendChild(item); 
    }


}

// Function to view details of a content item
function viewDetails(type, data) {
    const modal = document.getElementById('details-modal');
    modal.querySelector('.modal-title').innerText = `${type === 'movies' || type === 'series' || type === 'season' ? `${data.title} Details` : `Episode-${data.episode_number} Details`}`;
    modal.querySelector('.modal-body').innerHTML = `
    ${type === 'movies' || type === 'series' ? `<img src = "${data.poster}" width='90px' height='80px'>` : ''}  
    ${type === 'movies' || type === 'series' ? `<p><strong>Year:</strong> ${data.year}</p>` : ''}
    ${type === 'movies' || type === 'series' || type === 'episode' ? `<p><strong>released date:</strong> ${data.released}</p>` : ''}
    ${type === 'movies' || type === 'series' ? `<p><strong>Genre:</strong> ${data.genre}</p>` : ''}
    ${type === 'movies' || type === 'series' ? `<p><strong>Rating:</strong> ${data.rating} (${data.votes})</p>` : ''}
    ${type === 'movies' || type === 'series' ? `<p><strong>Image-url:</strong> ${data.poster}</p>` : ''}
    ${type === 'movies' || type === 'episode' ? `<p><strong>File-url:</strong> ${data.download_url}</p>` : ''}
    ${type === 'movies' || type === 'episode' ? `<p><strong>Subtitle-url:</strong> ${data.subtitle_url}</p>` : ''}
    ${type === 'series' || type === 'series' ? `<p><strong>Plot:</strong> ${data.plot}</p>` : ''}  
    ${type === 'series' && data.seasons ? `<p><strong>Seasons:</strong> ${data.seasons.length}</p>` : ''}
    ${type === 'season' && data.episodes ? `<p><strong>Episodes:</strong> ${data.episodes.length}</p>` : ''}`;
    modal.style.display = 'block';  
    modal.querySelector('.modal-close').addEventListener('click', () => modal.style.display = 'none');

}
// Function to edit content item
function editEpisode(series,season,episode) {
    const modal = document.getElementById('edit-modal');
    document.getElementById('edit-title').value = episode.title;
    document.getElementById('edit-year').value = episode.year;
    document.getElementById('edit-updatetime').value = series.updatedAt;
    document.getElementById('edit-genre').value = series.genre;
    document.getElementById('edit-rating').value = episode.rating;
    document.getElementById('edit-type').value = episode.type;
    document.getElementById('edit-votes').value = episode.votes;
    document.getElementById('edit-actors').value = series.actors;
    document.getElementById('edit-poster').value = episode.poster;
    document.getElementById('edit-trailer').value = episode.trailer_url;
    document.getElementById('edit-download').value = episode.download_url;
    document.getElementById('edit-subtitle').value = episode.subtitle_url;
    document.getElementById('edit-plot').value = episode.plot;
    document.getElementById('edit-released').value = episode.released;
    modal.style.display = 'block';

    modal.querySelector('form').onsubmit = async (event) => {
        event.preventDefault();
        const updatedEpisode = {
            id: Id,
            episode_number: episode.episode_number,
            title: document.getElementById('edit-title').value,    
            year: document.getElementById('edit-year').value,
            released: document.getElementById('edit-released').value,  // Store released date
            actors: document.getElementById('edit-actors').value,         // Store Actors
            plot: document.getElementById('edit-plot').value,
            poster: document.getElementById('edit-poster').value,     // Store poster URL
            trailer_url: document.getElementById('edit-trailer').value,     // Store trailer URL
            download_url: document.getElementById('edit-download').value,     // Store file download URL
            subtitle_url: document.getElementById('edit-subtitle').value,     // Store file download URL
            rating: document.getElementById('edit-rating').value,
            votes: document.getElementById('edit-votes').value,
            updatedAt: document.getElementById('edit-updatetime').value,
            version: 2,
            type: document.getElementById('edit-type').value,
            synced: false  
        };
      
        if (navigator.onLine) {
            updatedEpisode.synced = true;
            episode = updatedEpisode;
            season.episodes.find(episodeToUpdate => episodeToUpdate.id === season.id) = episode;
            season.synced = true;    
            series.seasons.find(seasonToUpdate => seasonToUpdate.id === season.id) = season;
            series.synced = true;
            storeDataToAFs('updatedSeries',series);
            storeData('series',series);
            alert('season metadata updated online');
        }
        if(updatedEpisode.synced === false){
            episode = updatedEpisode;
            season.episodes.find(episodeToUpdate => episodeToUpdate.id === season.id) = episode;
            season.synced = false;    
            series.seasons.find(seasonToUpdate => seasonToUpdate.id === season.id) = season;
            series.synced = false;
            storeData('updatedSeries',series).then(upseries =>{
                alert(`UPS: ${upseries.length}`);
            }).catch((err) =>{
                alert(`error: ${err}`);
            });
            alert('You are offline. Season metadata saved locally.');
            
        } 
             
        modal.style.display = 'none';
        alert('Content updated successfully!');
    };

    modal.querySelector('.modal-close').addEventListener('click', () => modal.style.display = 'none');
}
// Function to edit content item
function editSeason(series, season) {
    const modal = document.getElementById('edit-modal');
    document.getElementById('edit-title').value = season.title;
    document.getElementById('edit-year').value = season.year;
    document.getElementById('edit-updatetime').value = series.updatedAt;
    document.getElementById('edit-genre').value = series.genre;
    document.getElementById('edit-rating').value = season.rating;
    document.getElementById('edit-type').value = season.type;
    document.getElementById('edit-votes').value = season.votes;
    document.getElementById('edit-actors').value = series.actors;
    document.getElementById('edit-poster').value = season.poster;
    document.getElementById('edit-trailer').value = season.trailer_url;
    document.getElementById('edit-download').value = season.download_url;
    document.getElementById('edit-subtitle').value = season.subtitle_url;
    document.getElementById('edit-plot').value = season.plot;
    document.getElementById('edit-released').value = season.released;
    modal.style.display = 'block';

    modal.querySelector('form').onsubmit = async (event) => {
        event.preventDefault();
        const updatedSeason = {
            id: season.id,
            season_number: season.season_number,
            episodes: season.episodes,
            title: document.getElementById('edit-title').value,    
            year: document.getElementById('edit-year').value,
            released: document.getElementById('edit-released').value,  // Store released date
            actors: document.getElementById('edit-actors').value,         // Store Actors
            plot: document.getElementById('edit-plot').value,
            poster: document.getElementById('edit-poster').value,     // Store poster URL
            trailer_url: document.getElementById('edit-trailer').value,     // Store trailer URL
            download_url: document.getElementById('edit-download').value,     // Store file download URL
            subtitle_url: document.getElementById('edit-subtitle').value,     // Store file download URL
            rating: document.getElementById('edit-rating').value,
            votes: document.getElementById('edit-votes').value,
            updatedAt: document.getElementById('edit-updatetime').value,
            version: 2,
            type: document.getElementById('edit-type').value,
            synced: false  
        };

        
        if (navigator.onLine) {
            updatedSeason.synced = true;
            season = updatedSeason;    
            series.seasons.find(seasonToUpdate => seasonToUpdate.id === season.id) = season;
            series.synced = true;
            storeDataToAFs('updatedSeries',series);
            storeData('series',series);
            alert('season metadata updated online');
        }
        if(updatedSeason.synced === false){
            season = updatedSeason;    
            series.seasons.find(seasonToUpdate => seasonToUpdate.id === season.id) = season;
            series.synced = false;
            storeData('updatedSeries',series).then(upseries =>{
                alert(`UPS: ${upseries.length}`);
            }).catch((err) =>{
                alert(`error: ${err}`);
            }); 
            alert('You are offline. Season metadata saved locally.');
            
        }
                   
        modal.style.display = 'none';
        alert('Content updated successfully!');
    };

    modal.querySelector('.modal-close').addEventListener('click', () => modal.style.display = 'none');
}

// Function to edit content item
function editContent(type, Id, data) {
    const modal = document.getElementById('edit-modal');
    document.getElementById('edit-title').value = data.title;
    document.getElementById('edit-year').value = data.year;
    document.getElementById('edit-genre').value = data.genre;
    document.getElementById('edit-rating').value = data.rating;
    document.getElementById('edit-type').value = data.type;
    document.getElementById('edit-votes').value = data.votes;
    document.getElementById('edit-poster').value = data.poster;
    document.getElementById('edit-trailer').value = data.trailer_url;
    document.getElementById('edit-download').value = data.download_url;
    document.getElementById('edit-subtitle').value = data.subtitle_url;
    document.getElementById('edit-plot').value = data.plot;
    modal.style.display = 'block';

    modal.querySelector('form').onsubmit = async (event) => {
        event.preventDefault();
        const updatedData = {
            id: Id,
            title: document.getElementById('edit-title').value,
            genre: document.getElementById('edit-genre').value,
            year: document.getElementById('edit-year').value,
            released: document.getElementById('edit-released').value,  // Store released date
            actors: document.getElementById('edit-actors').value,         // Store Actors
            plot: document.getElementById('edit-plot').value,
            poster: document.getElementById('edit-poster').value,     // Store poster URL
            trailer_url: document.getElementById('edit-trailer').value,     // Store trailer URL
            download_url: document.getElementById('edit-download').value,     // Store file download URL
            subtitle_url: document.getElementById('edit-subtitle').value,     // Store file download URL
            rating: document.getElementById('edit-rating').value,
            votes: document.getElementById('edit-votes').value,
            updatedAt: document.getElementById('edit-updatetime').value,
            version: 2,
            type: document.getElementById('edit-type').value,
            synced: false  
        };
      
        if (type === 'series') {
            updatedData.seasons = data.seasons || [];
            
            if (navigator.onLine) {
                updatedData.synced = true;
                storeDataToAFs('updatedSeries',updatedData);
                storeData('series',updatedData);
                alert('series metadata updated online');
            }
            if(updatedData.synced === false){
                storeData('updatedSeries',updatedData).then(movies =>{
                    alert(`UPM: ${movies.length}`);
                }).catch((err) =>{
                    alert(`error: ${err}`);
                });
                alert('You are offline. Series metadata saved locally.');
                
            }
             
        } else {
            updatedData.download_url = data.download_url;     // Store file download URL
            updatedData.subtitle_url = data.subtitle_url;     // Store file download URL
            
            if (navigator.onLine) {
                updatedData.synced = true;
                storeDataToAFs('updatedMovies',updatedData);
                storeData('movies',updatedData);
                alert('Movie metadata updated online');

            }
            if(updatedData.synced === false){
                storeData('updatedMovies',updatedData).then(movies =>{
                    alert(`UPM: ${movies.length}`);
                }).catch((err) =>{
                    alert(`error: ${err}`);
                });
                alert('You are offline. Movie metadata saved locally.');
            }
        }              
        modal.style.display = 'none';
        alert('Content updated successfully!');
    };

    modal.querySelector('.modal-close').addEventListener('click', () => modal.style.display = 'none');
}
// Function to delete content item
async function deleteEpisode(series, season, episodeToDelete) {   
    //remove data from offline storage
    season.episodes = season.episodes.filter(episode => episode.id !== episodeToDelete.id);
    season.synced = false;
    series.seasons.find(seasonToUpdate => seasonToUpdate.id === season.id) = season;
    series.synced = false;
    storeData('updatedSeries',series).then(upseries =>{
        alert(`UPS: ${upseries.length}`);
    }).catch((err) =>{
        alert(`error: ${err}`);
    }); 
    alert(`Episode-${episodeToDelete.episode_number} has been deleted.`);

}
// Function to delete content item
async function deleteSeason(series,seasonToDelete) {
    //remove data from offline storage
    series.seasons = series.seasons.filter(season => season.id !== seasonToDelete.id)
    series.synced = false;
    storeData('updatedSeries',series).then(upseries =>{
        alert(`UPS: ${upseries.length}`);
    }).catch((err) =>{
        alert(`error: ${err}`);
    }); 
    alert(`Season-${seasonToDelete.season_number} has been deleted.`);
}
// Function to delete content item
async function deleteContent(type, movieID) {   
    //remove data from offline storage
    deleteData(type, movieID);
    deleteData('moviesIDs', movieID);
    deleteData('fetchedIDs', movieID);
    deleteData('updtatedMovies', movieID);
    deleteData('updtatedSeries', movieID);
    deleteData('failedRequests', movieID);

    //store deleted IDs to offline deletes storage
    storeData('adminDeletes', {id: movieID,deletedAt: new Date()});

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

// Function to add or update a movie or series
async function addItem(type, newId) {
    try {
        
        const data = await fetchDataFromOMDB(type, newId);
        
        if(data){
            //store movies ID
            storeDataToAFs('moviesIDs', {id: data.imdbID, updatedAt: data.UpdatedAt, type: data.Type, synced: true})
            .then(() => {
                alert(`${newId} added to firestore`);
            })
            .catch((error) => console.error(`Error adding movie ID `, error));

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
            storeData('fechedIDs', {id: newId});          
            alert('data added to offline storage');
        }

    } catch (error) {
        console.error(`Error adding ${type} with ID ${newId}:`, error);
    }
}
// Event listener for adding new content
document.getElementById('add-content-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    getAllDataFromAFs('moviesIDs')
    .then((data) => {
        data.forEach(x =>{
            addItem(x.type, x.id);
        });
        alert('done');
    })
    .catch((error) => console.error(error));

    const omdbId = document.getElementById('omdb-id').value;
    const type = document.getElementById('type').value;
    if (!omdbId) {
        alert('Please enter an OMDB ID');
        return;
    }
    addItem(type, omdbId);
});

deleteItemButton.addEventListener('click', async () => {
    const movieID = deleteOmdbIdInput.value;
    const type = typeSelect.value;
    if (!movieID) {
        alert('Please enter an OMDB ID');
        return;
    }
    deleteContent(type, movieID);
});

resetStorageButton.addEventListener('click', async () => {
    if (confirm('Are you sure you want to reset all data?')) {
        //record all IDs that are being deleted
        const types = ['movies', 'series'];
        for (const type of types) {     
            getAllData(type)
            .then((data) => {
                console.log('All movies and series IDs fetched:');      
                data.forEach(movie => {
                    //store deleted IDs
                    storeData('adminDeletes', {id: movie.id,deletedAt: new Date()});
                });
                return getAllData('adminDeletes');
            }).then((deletedData) =>{
                deletedData.forEach(item => {
                    deleteData('series', item.id);
                    deleteData('movies', item.id);
                    deleteData('moviesIDs', item.id);
                    deleteData('fetchedIDs', item.id);
                    deleteData('updtatedMovies', item.id);
                    deleteData('updtatedSeries', item.id);
                    deleteData('failedRequests', item.id);
                });
            })
            .catch((error) => console.error(error));
        }
  
        //clear all data
        //clearStore('movies');
        //clearStore('series');
        //clearStore('moviesIDs');
        //clearStore('fetchedIDs');
        //clearStore('updtatedMovies');
        //clearStore('updtatedSeries');
        //clearStore('failedRequests');
        alert('All data has been reset');
    }
});
async function loadExistingContent() {
    const types = ['movies', 'series'];
    for (const type of types) {     
        getAllData(type)
        .then((data) => {
            console.log('All movies and series IDs fetched:');      
            data.forEach(movie => {
                displayContent(type, movie.id, movie);
            });
        })
        .catch((error) => console.error(error));
    }
}
document.getElementById('view-movies-list-btn').addEventListener('click', () => {
  document.getElementById('content-movies-listing').style.display = 'block';  
  getAllData('movies')
  .then((data) => {
      console.log('All movies and series IDs fetched:');
      document.getElementById('movies-list').innerHTML = '';      
      data.forEach(movie => {
          displayContent('movies', movie.id, movie);
      });
  })
  .catch((error) => console.error(error));
});
document.getElementById('view-series-list-btn').addEventListener('click', () => {
    document.getElementById('content-series-listing').style.display = 'block'; 
    getAllData('series')
    .then((data) => {
        console.log('All movies and series IDs fetched:');
        document.getElementById('series-list').innerHTML = '';      
        data.forEach(movie => {
            displayContent('series', movie.id, movie);
        });
    })
    .catch((error) => console.error(error));
});

document.getElementById('movies-search-form').addEventListener('submit', (e) =>{
    e.preventDefault();
    const searchResult = document.getElementById('movies-search-input').value;
    getAllData('movies').then(movies =>{
        return movies.filter(movie => {
            const matchesSearch = movie.title.toLowerCase().includes(searchResult);
            const matchesId = movie.id.includes(searchResult);
            return matchesSearch || matchesId; //|| matchesYear || matchesRating || matchesType || matchesLang || matchesCountry;
        });
    }).then(movies =>{
        document.getElementById('movies-list').innerHTML = '';
        if(movies.length > 0){
            movies.forEach(movie => {       
                displayContent('movies',movie.id, movie);
            });
            
        }else{
            displayContent('movies', null, null);
        }
        
    })
    .catch((error) => console.error('error:',error));
});
document.getElementById('series-search-form').addEventListener('submit', (e) =>{
    e.preventDefault();
    const searchResult = document.getElementById('series-search-input').value;
    getAllData('series').then(series =>{
        return series.filter(movie => {
            const matchesSearch = movie.title.toLowerCase().includes(searchResult);
            const matchesId = movie.id.includes(searchResult);
            return (matchesSearch || matchesId); //|| matchesYear || matchesRating || matchesType || matchesLang || matchesCountry;
        });
    }).then(series =>{
        document.getElementById('series-list').innerHTML = '';
        if(series.length > 0){
            series.forEach(seriesData =>{
                displayContent('series', seriesData.id, seriesData);
            });   
        }else{
            displayContent('series', null, null);
        }
        
    })
    .catch((error) => console.error('error:',error));
});

document.getElementById('content-movies-listing').querySelector('.modal-close').addEventListener('click', () => document.getElementById('content-movies-listing').style.display = 'none');
document.getElementById('content-series-listing').querySelector('.modal-close').addEventListener('click', () => document.getElementById('content-series-listing').style.display = 'none');
// Add event listener to check API status
document.getElementById('check-api-btn').addEventListener('click', checkAPIStatus);
// Check the status of the OMDb API
async function checkAPIStatus() {
    try {
        const response = await fetch(`https://www.omdbapi.com/?apikey=${OMDB_API_KEY}`);
        if (response.ok) {
            document.getElementById('api-status').textContent = 'Online';
            
        } else {
            document.getElementById('api-status').textContent = 'Error';
        }
    } catch (error) {
        document.getElementById('api-status').textContent = 'Offline';
        console.error('API check failed:', error);
    }
}

// Export content data
document.getElementById('refresh-btn').addEventListener('click', () => {
    checkAPIStatus();
    if(navigator.onLine){
        syncDeletes();
        syncIndexedDBToFirestore();
        //trigger failed tries
        retryFailedAPIRequests();
        // Fetch movie IDs from CSV and start the process
        const csvFile = document.getElementById('uploadCSV').files[0];
        if (csvFile) {
            readCSV(file).then(data => {
                getAllIDsFromAFs().then((FetchedItems) => {
                    if(!FetchedItems.includes(data.id)){
                        // Call API for metadata based on the new IDs from CSV
                        addItem(data.type, data.id);
                    }
                }).catch((err) =>{
                    console.log("error fetching Existing IDs", err);
                });
            });
        }  
    }
    updateCounters();
});

// Bulk actions
document.getElementById('bulk-delete-btn').addEventListener('click', async () => {
    const selectedItems = document.querySelectorAll('.content-item input:checked');
    for (const item of selectedItems) {
        const id = item.closest('.content-item').getAttribute('data-id');
        const type = item.closest('.content-item').getAttribute('data-type');
        await deleteContent(type, id);
        item.closest('.content-item').remove();
    }
    alert('Selected items deleted successfully!');
});

// Export content data
document.getElementById('export-btn').addEventListener('click', () => {
    const data = [];
    const items = document.querySelectorAll('.content-item');
    items.forEach(item => {
        const id = item.getAttribute('data-id');
        const type = item.getAttribute('data-type');
        getData(type,id)
        .then((movie) => {
            console.log('movie fetched:');      
            data.push(movie);      
        })
        .catch((error) => console.error(error));
    });

    const csv = convertToCSV(data);
    downloadCSV(csv, 'exported_data.csv');
});


// Function to read a CSV file and extract movie IDs or URLs
function readCSV(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = function (e) {
            const csvData = e.target.result;
            const rows = csvData.split('\n').map(row => row.split(','));
            const movieIDs = rows.map(row => row[0]); // Assume first column is movie ID or URL
            resolve(movieIDs);
        };
        reader.onerror = reject;
        reader.readAsText(file);
    });
}

// Import content data
// Admin can upload the CSV containing movie IDs
document.getElementById('import-btn').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        if(navigator.onLine){
            readCSV(file).then(data => {
                console.log("Movies from CSV:", data.id);
                getAllIDsFromAFs().then((FetchedItems) => {
                    if(!FetchedItems.includes(data.id)){
                        // Call API for metadata based on the new IDs from CSV
                        addItem(data.type, data.id);
                    }
                }).catch((err) =>{
                    console.log("error fetching Existing IDs", err);
                });
            });
        }else{
            alert('Network connection is required');
        }

    }
});

// Backup content data
document.getElementById('backup-btn').addEventListener('click', async () => {
    if(navigator.onLine){
        backupFirestoreData();
    }else{
        alert('Network connection is required for backing-up data');
    }

});

function backupFirestoreData(){
    const backupData = {};
    const types = ['updatedMovies', 'updatedSeries','moviesIDs', 'deleted'];
    for (const type of types) {    
        getAllDataFromAFs(types)
        .then((dataToBackUp) => {
            console.log('All moviesIDs and upDatated data fetched:');      
            backupData[type] = {};
            dataToBackUp.forEach((doc) => {
                backupData[type] = doc.data();
            });
        })
        .catch((error) => console.error(error));
    }
    const json = JSON.stringify(backupData);
    downloadJSON(json, 'backup_data.json');
}

// Restore content data from backup
document.getElementById('restore-btn').addEventListener('change', async (event) => {
    if(navigator.onLine){
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = async function(e) {
            const json = e.target.result;
            const data = JSON.parse(json);

            for (const [type, items] of Object.entries(data)) {
                for (const [id, item] of Object.entries(items)) {
                    getDataFromAFs(type, id).then((data) => {
                        if(!data){
                            storeDataToAFs(type, item); 
                        }
                    }).catch((err) =>{
                        console.log("error fetching Existing data", err);
                    });
                }
            }

            alert('Data restored successfully!');
        };
        reader.readAsText(file);
    }
    }else{
        alert('Network connection is required for restoring data');
    }
});

// Utility functions for CSV and JSON conversion
function convertToCSV(data) {
    const array = [Object.keys(data[0])].concat(data);
    return array.map(it => Object.values(it).toString()).join('\n');
}

function CSVtoJSON(csv) {
    const lines = csv.split('\n');
    const keys = lines[0].split(',');
    const result = [];

    for (let i = 1; i < lines.length; i++) {
        let obj = {};
        const currentline = lines[i].split(',');

        for (let j = 0; j < keys.length; j++) {
            obj[keys[j]] = currentline[j];
        }

        result.push(obj);
    }

    return result;
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    link.click();
}

function downloadJSON(json, filename) {
    const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.setAttribute('download', filename);
    link.click();
}
//import { auth } from "./login.js"; // Import the auth from login.js


function display() {
    
    let USERID;

    if(localStorage.getItem('loggedInAdminId')){
        USERID = localStorage.getItem('loggedInAdminId');
        loadLoggedInUserContent(USERID);    
    }else{
        // Redirect if not logged in as admin
        if(navaigator.onLine){
            onAuthStateChanged(auth, async (user) => {
                if (!user || user.isAnonymous) {
                    // Redirect to homepage if not logged in or guest
                    window.location.href = "index.html";
                } else {
                    // Check if the user has admin privileges (e.g., check role in Firestore)
                    console.log("Welcome Admin");
                    console.log("Logged in as:", user.email);
                    USERID = user.id;
                    localStorage.setItem('loggedInAdminId',USERID);
                    loadLoggedInUserContent(USERID);
                    // Fetch and display admin-specific content here
                }
            });
        }

    }
}
function loadLoggedInUserContent(USERID) {

    getData('user',USERID).then(userState => {
        if(userState){
            if(navigator.online){
                syncAdminDataToFirestore(userState); // Sync IndexedDB data if logged in
            }
            checkAPIStatus();
            updateCounters();
            
        }else{
            const newState = {id: USERID, preferences: {},lastViwed: []};
            storeData('user',newState);
            if(navigator.online){
                retryFailedAPIRequests();    
            }    
            checkAPIStatus();
            updateCounters();
        }
    });
}
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
        .then((registration) => {
            console.log('Service Worker registered with scope:', registration.scope);
            // Request background sync capability
            if ('sync' in registration){
                return registration.sync.register('retry-failed-API-requests');
            }
        })
        .catch((error) => {
            console.log('Service Worker registration failed:', error);
        });
    });
}

// Schedule the API fetching process every hour (3600000ms = 1 hour)
setInterval(() => {
    if(navigator.onLine){
        // Fetch movie IDs from CSV and start the process
        const csvFile = document.getElementById('uploadCSV').files[0];
        if (csvFile) {
            readCSV(file).then(data => {
                getAllIDsFromAFs().then((FetchedItems) => {
                    if(!FetchedItems.includes(data.id)){
                        // Call API for metadata based on the new IDs from CSV
                        addItem(data.type, data.id);
                    }
                }).catch((err) =>{
                    console.log("error fetching Existing IDs", err);
                });
            });
        }
    }

}, 3600000); // 1-hour interval
// Register the Service Worker
// back-up data every 24 hours
setInterval(() => {
    if (navigator.onLine) { 
        backupFirestoreData();
    }
}, 24*3600000);

function handleOnlineMode() {
    alert('You are online');
}
function handleOfflineMode() {
    alert('You are offline');
}

// Listen for online/offline changes
window.addEventListener('online', handleOnlineMode);
window.addEventListener('offline', handleOfflineMode);
// Load existing content from Firestore on page load
window.onload = function() {
    localStorage.setItem('loggedInAdminId','motlwang7makotoko@gmail.com'); 
    display();
};
window.addEventListener('online', () => {
    console.log('Back online, syncing data...');
    display();
});