
//import { db } from  "../firebase-config.js";
//import { collection, addDoc, getDocs, query, where } from 'firebase/firestore';

const OMDB_API_KEY = 'c33b6cbc';


//import { db } from './firebase-config.js';
//import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, where } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

// Function to store content in Firestore and local storage
async function storeInFirestore(type, id, data) {
    await addDoc(collection(db, type), data);
    //storeInLocalStorage(type, id, data);
}

function storeInLocalStorage(type, id, data) {
    let storedData = JSON.parse(localStorage.getItem(type)) || {};
    storedData[id] = data;
    localStorage.setItem(type, JSON.stringify(storedData));
}

// Function to display content on the admin page
function displayContent(type, id, data) {
    const contentList = document.getElementById('content-list');
    const item = document.createElement('div');
    item.classList.add('content-item');
    item.setAttribute('data-id', id);
    item.setAttribute('data-type', type);

    item.innerHTML = `
        <h3>${data.Title} (${type})</h3>
        <p>${data.Year}</p>
        <p>${data.Genre}</p>
        <button class="view-btn">View Details</button>
        <button class="edit-btn">Edit</button>
        <button class="delete-btn">Delete</button>
    `;

    contentList.appendChild(item);

    item.querySelector('.view-btn').addEventListener('click', () => viewDetails(type, id, data));
    item.querySelector('.edit-btn').addEventListener('click', () => editContent(type, id, data));
    item.querySelector('.delete-btn').addEventListener('click', async () => {
        await deleteContent(type, id);
        item.remove();
    });
}

// Function to view details of a content item
function viewDetails(type, id, data) {
    const modal = document.getElementById('details-modal');
    modal.querySelector('.modal-title').innerText = `${data.Title} Details`;
    modal.querySelector('.modal-body').innerHTML = `
        <p><strong>Year:</strong> ${data.Year}</p>
        <p><strong>Genre:</strong> ${data.Genre}</p>
        <p><strong>Plot:</strong> ${data.Plot}</p>
        ${type === 'series' && data.Seasons ? `<p><strong>Seasons:</strong> ${data.Seasons.length}</p>` : ''}
    `;
    modal.style.display = 'block';
    modal.querySelector('.modal-close').addEventListener('click', () => modal.style.display = 'none');
}

// Function to edit content item
function editContent(type, Id, data) {
    const modal = document.getElementById('edit-modal');
    document.getElementById('edit-title').value = data.Title;
    document.getElementById('edit-year').value = data.Year;
    document.getElementById('edit-genre').value = data.Genre;
    document.getElementById('edit-plot').value = data.Plot;

    modal.style.display = 'block';

    modal.querySelector('form').onsubmit = async (event) => {
        event.preventDefault();
        const updatedData = {
            Title: document.getElementById('edit-title').value,
            Year: document.getElementById('edit-year').value,
            Genre: document.getElementById('edit-genre').value,
            Plot: document.getElementById('edit-plot').value,
        };

        if (type === 'series') {
            updatedData.Seasons = data.Seasons || [];
        }
        
        saveToIndexedDB(type, { id: Id, ...updatedData });
        storeInLocalStorage(type, Id, updatedData);

        if (navigator.onLine) {
            const movieRef = doc(db, type, Id);
            await updateDoc(movieRef, updatedData);
            alert('Movie metadata updated online');
        } else {
            alert('You are offline. Movie metadata saved locally.');
        }

        //await updateDoc(doc(db, type, id), updatedData);
        
        modal.style.display = 'none';
        alert('Content updated successfully!');
    };

    modal.querySelector('.modal-close').addEventListener('click', () => modal.style.display = 'none');
}

// Function to delete content item
async function deleteContent(type, id) {
    //await deleteDoc(doc(db, type, id));
    let storedData = JSON.parse(localStorage.getItem(type));
    delete storedData[id];
    localStorage.setItem(type, JSON.stringify(storedData));
}

// Event listener for adding new content
document.getElementById('add-content-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const type = document.getElementById('type').value;
    const imdbID = document.getElementById('omdb-id').value;

    // Fetch data from OMDb API
    const data = await fetchDataFromOMDB(type, imdbID);
    if(data){
        
        addPendingChange(type, imdbID, data);
        saveExistingIds(imdbID, data);//acts as cvs for now
        storeInLocalStorage(type, imdbID, data);
        saveToIndexedDB(type, { id: imdbID, ...data });
        displayContent(type, imdbID, data);
       
        if (navigator.onLine) {
            // Store only the reference URL to the movie file in Firestore
            const movieData = {
                ImdbID: `${imdbID}`,
                download_url: `https://your-cloud-storage-url/${data.Title}.mp4`,
                Type: `${data.Type}`
            };
            await storeInFirestore(type, imdbID, movieData);
            alert('Movie metadata updated online');
        } else {
            alert('You are offline. Movie metadata saved locally.');
        }
    }


});
// Add pending changes to local storage
function addPendingChange(type, id, item) {
    const pendingChanges = JSON.parse(localStorage.getItem('pendingChanges')) || {};
    const key = `${type}_${id}`;
    pendingChanges[key] = item;
    localStorage.setItem('pendingChanges', JSON.stringify(pendingChanges));
}
function saveExistingIds(id, data){
    let storedData = JSON.parse(localStorage.getItem('ImdbIDsWithURLs')) || {};
    // Store only the reference URL to the movie file in Firestore
    const movieData = {
        ImdbID: `${id}`,
        download_url: `https://your-cloud-storage-url/${data.Title}.mp4`,
        Type: `${data.Type}`
    };
    storedData[id] = movieData;
    localStorage.setItem('ImdbIDsWithURLs', JSON.stringify(storedData));
    
}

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
                const seasons = await fetchSeasonsAndEpisodes(id, data.totalSeasons);
                data.Seasons = seasons;
                requestCount = data.totalSeasons;
            }
            data.Type = type,
            data.UpdatedAt = new Date().toISOString(), // Timestamp for sorting
            data.Version = 1, // Initialize version
            data.IsSynced = navigator.onLine // Check if synced with Firestore
       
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
//Fetch Seasons and Episodes
async function fetchSeasonsAndEpisodes(seriesId, totalSeasons) {
    const seasons = [];
    for (let i = 1; i <= totalSeasons; i++) {
        const response = await fetch(`https://www.omdbapi.com/?i=${seriesId}&Season=${i}&apikey=${OMDB_API_KEY}`);
        const seasonData = await response.json();
        if (seasonData.Response === 'True') {
            seasonData.Id = `${seriesId}-season-${seasonData.Season}`;
            seasonData.Type = 'season';
            seasonData.UpdatedAt = new Date().toISOString(), // Timestamp for sorting
            seasons.push(seasonData);
        }
    }
    return seasons;
}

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
        const localStorageData = JSON.parse(localStorage.getItem(type));
        data.push(localStorageData[id]);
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
        readCSV(file).then(movieIDs => {
            console.log("Movies from CSV:", movieIDs);
            // Call API for metadata based on these IDs
            fetchMoviesFromAPI(movieIDs);
        });
    }
});

// Backup content data
document.getElementById('backup-btn').addEventListener('click', async () => {
    const backupData = {};
    const types = ['movies', 'series'];

    for (const type of types) {
        const querySnapshot = await getDocs(collection(db, type));
        backupData[type] = {};
        querySnapshot.forEach((doc) => {
            backupData[type][doc.id] = doc.data();
        });
    }

    const json = JSON.stringify(backupData);
    downloadJSON(json, 'backup_data.json');
});

// Restore content data from backup
document.getElementById('restore-btn').addEventListener('change', async (event) => {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = async function(e) {
            const json = e.target.result;
            const data = JSON.parse(json);

            for (const [type, items] of Object.entries(data)) {
                for (const [id, item] of Object.entries(items)) {
                    await storeInFirestore(type, id, item);
                    storeInLocalStorage(type, id, item);
                    displayContent(type, id, item);
                }
            }

            alert('Data restored successfully!');
        };
        reader.readAsText(file);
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

// Load existing content from Firestore on page load
window.onload = function() {
    loadExistingContent();
    checkAPIStatus();
    updateCounters();
};

async function loadExistingContent() {
    const types = ['movies', 'series'];
    for (const type of types) {

        /*const querySnapshot = await getDocs(collection(db, type));
        querySnapshot.forEach((doc) => {
            const data = doc.data();
            displayContent(type, doc.id, data);
        });*/

        const localStorageMovies = JSON.parse(localStorage.getItem(type)) || {};     
        const moviesData = Object.values(localStorageMovies);
        moviesData.forEach(movie => {
            displayContent(type, movie.imdbID, movie);
        });
        

    }
}

// Update counters for API success and error requests
function updateCounters() {
    document.getElementById('success-counter').textContent = requestCount;
    document.getElementById('error-counter').textContent = errorCounter;
}

// Add event listener to reset counters
document.getElementById('reset-counters-btn').addEventListener('click', () => {
    successCounter = 0;
    errorCounter = 0;
    updateCounters();
});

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


function clearLocalStorage() {
    localStorage.clear();
    console.log('Local storage has been cleared');
}
document.getElementById('reset-storage-button').addEventListener('click', async () => {
    if (confirm('Are you sure you want to reset all data?')) {
        if (confirm('click ok to delete everything')) {
        
        //await resetFirestoreCollection('movie');
        //await resetFirestoreCollection('series');
        clearLocalStorage();
        alert('All data has been reset');
        }
    }
});

// Handle logout functionality
document.getElementById('logout-btn').addEventListener('click', () => {
    // Add your logout logic here
    alert('You have been logged out.');
});

// Sync IndexedDB to Firestore
async function syncIndexedDBToFirestore() {
    syncData('movies');
    syncData('series');
}

function syncData(type) {
    const transaction = dbIDB.transaction([type], "readonly");
    const store = transaction.objectStore(type);
    const request = store.getAll();

    request.onsuccess = async function(event) {
        const items = event.target.result;
        items.forEach(async (item) => {
            const ref = doc(db, type, item.id);
            await setDoc(ref, item);
        });
    };
}

// Listen for online/offline changes
window.addEventListener('online', handleOnlineMode);
window.addEventListener('offline', handleOfflineMode);

function handleOnlineMode() {
    alert('You are online');
    syncIndexedDBToFirestore(); // Sync any offline data with Firestore
    //displayAllItems(); // Fetch from Firestore and display items
}

function handleOfflineMode() {
    alert('You are offline');
    //displayAllItemsOffline(); // Fetch from IndexedDB and display items
}

// Schedule the API fetching process every hour (3600000ms = 1 hour)
/*setInterval(() => {
    // Fetch movie IDs from CSV and start the process
    const csvFile = document.getElementById('uploadCSV').files[0];
    if (csvFile) {
        readCSV(csvFile).then(movieIDs => {
            fetchMoviesFromAPI(movieIDs);
        });
    }
}, 3600000); // 1-hour interval*/