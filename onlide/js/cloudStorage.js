import { storage } from  "../firebase-config.js";

// Upload movie files to Cloud Storage
async function uploadMovieFile(file, fileName) {
    const storageRef = ref(storage, `movies/${fileName}`);
    const snapshot = await uploadBytes(storageRef, file);
    return getDownloadURL(snapshot.ref);
}

// Example usage - Upload a movie file and get its download URL
const movieFile = document.getElementById('fileInput').files[0];
uploadMovieFile(movieFile, movieFile.name).then(downloadURL => {
    console.log('File available at', downloadURL);
});