function tempStoreIDsToFirestore(movieID){
    return new Promise((resolve, reject) =>{
        let movieIDs = JSON.parse(localStorage.getItem('moviesIDs')) ||[]; 
        //Check if already exist
        if(!movieIDs.includes(movieID)){
            movieIDs.push(movieID);
            localStorage.setItem('moviesIDs',JSON.stringify(movieIDs))
            console.log(`${movieID} is stored successfully.`);
        }else{
            console.log(`${movieID} already exist.`);
        }
    });
}

function tempStoreFetchedIDsToFirestore(movieID){
    return new Promise((resolve, reject) =>{
        let movieIDs = JSON.parse(localStorage.getItem('fetchedMoviesIDs')) ||[]; 
        //Check if already exist
        if(!movieIDs.includes(movieID)){
            movieIDs.push(movieID);
            localStorage.setItem('fetchedMoviesIDs',JSON.stringify(movieIDs))
            console.log(`${movieID} is stored successfully.`);
        }else{
            console.log(`${movieID} already exist.`);
        }
    });
}

function tempGetIDsFromFirestore(){
    return Promise.resolve(JSON.parse(localStorage.getItem('moviesIDs')) ||[]);   
}
function tempGetFetchedIDsFromFirestore(){
    return Promise.resolve(JSON.parse(localStorage.getItem('fetchedMoviesIDs')) ||[]);   
}

function tempCheckIDsFromFirestore(movieID){
    let movieIDs = JSON.parse(localStorage.getItem('moviesIDs')) ||[];
    return Promise.resolve(movieIDs.includes(movieID));
}

function tempRemoveIDFromFirestore(movieID) {
    const movieIDs = JSON.parse(localStorage.getItem('moviesIDs')) || {};    
}
export { tempStoreIDsToFirestore, tempStoreFetchedIDsToFirestore, tempGetIDsFromFirestore, tempGetFetchedIDsFromFirestore, tempCheckIDsFromFirestore };
//export {getOne};