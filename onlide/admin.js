
import { db } from "../firebase-config.js";
import { collection, addDoc, getDocs, query, where } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js";

const OMDB_API_KEY = 'c33b6cbc';

const addItemButton = document.getElementById('add-item-button' );
const searchInput = document.getElementById('search-input' );
const typeSelect = document.getElementById('type' );


async function fetchDataFromOMDB(searchValue, type) {
    let response;
    if (searchValue.startsWith('tt')) {
        response = await fetch(`https://www.omdbapi.com/?i=${searchValue}&type=${type}&apikey=${OMDB_API_KEY}`);
    } else {
        response = await fetch(`https://www.omdbapi.com/?t=${searchValue}&type=${type}&apikey=${OMDB_API_KEY}`);
    }

    const data = await response.json();
    if (data.Response === 'True') {
        if (type === 'series') {
            const seasons = await fetchSeasonsAndEpisodes(data.imdbID, data.totalSeasons);
            data.Seasons = seasons;
        }
        return data;
    }
    return null;
}

async function fetchSeasonsAndEpisodes(seriesId, totalSeasons) {
    const seasons = [];
    for (let i = 1; i <= totalSeasons; i++) {
        const response = await fetch(`https://www.omdbapi.com/?i=${seriesId}&Season=${i}&apikey=${OMDB_API_KEY}`);
        const seasonData = await response.json();
        if (seasonData.Response === 'True') {
            seasons.push(seasonData);
        }
    }
    return seasons;
}

function storeDataInLocalStorage(data, type) {
    const storageKey = `${type}_${data.imdbID}`;
    localStorage.setItem(storageKey, JSON.stringify(data));
    console.log(`${type} stored in local storage with key: `, storageKey);
}

async function storeDataInFirestore(data, type) {
    const q = query(collection(db, type), where("imdbID", "==", data.imdbID));
    const querySnapshot = await getDocs(q);
    if (querySnapshot.empty) {
        await addDoc(collection(db, type), data);
        console.log(`${type} stored in Firestore with ID: `, data.imdbID);
    } else {
        console.log(`${type} with ID: ${data.imdbID} already exists in Firestore`);
    }
}
addItemButton.addEventListener('click',async () => {
    
    const searchValue = searchInput.value;
    const type = typeSelect.value;

    if (!searchValue) {
        alert('Please enter an OMDB ID or Title');
        return;
    }

    const data = await fetchDataFromOMDB(searchValue, type);
    if (data) {
        storeDataInLocalStorage(data, type);
        //await storeDataInFirestore(data, type);
        alert('Item added successfully');
    } else {
        alert('Failed to fetch data from OMDB');
    }
});
