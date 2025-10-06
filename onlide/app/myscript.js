//scroll up button
const scrollBtn = document.getElementById('scrollButton');

// Function to show or hide scroll button based on scroll position
window.onscroll = function() {scrollFunction()};

function scrollFunction() {
    if (document.body.scrollTop > 20 || document.documentElement.scrollTop > 20) {
        scrollBtn.style.display = "block";
    } else {
        scrollBtn.style.display = "none";
    }
}

// Function to scroll to top when button is clicked
function scrollToTop() {
    document.body.scrollTop = 0; // For Safari
    document.documentElement.scrollTop = 0; // For Chrome, Firefox, IE and Opera
}

const moviesPerPage = 15; // Number of movies per page
let moviesPerSearchPage = 20;
let currentPageNumber = 1;
let episodesPerCurrentPage = ''; // Number of episode per specific episode page
let seasonsPerCurrentPage = ''; // Number of seasons per specific episode page

// Function to render items with favorite and download functionality
 
function returnSmImgIconCode(movie,season,episode,favorites, wishlist,trendIndex) {
    
    let dataId = movie.id;
    let dataType = movie.type;
    if(movie && season && episode){
      dataId = `${movie.id}-season-${season.season_number}-${episode.id}`;
      dataType = episode.type;
    }else if(movie && season){
      dataId = season.id;
      dataType = season.type;
    }
  
    let favorite = '';
    if(favorites){
      const favoriteData = favorites.find(f => f.id === dataId);
      favorite = favoriteData ? favoriteData.storedAs : '';
    }
    let download = '';
    if(wishlist){
      const downloadData = wishlist.find(d => d.id === dataId);
      download = downloadData ? downloadData.storedAs : '';
    }

    

    const element = document.createElement("div");
    element.classList.add('product_sm_container');
    element.innerHTML = `
    <div class="product_sm_container">
    <ul class="icon__hover button-icon-click-container" >
      <li><span class="icon_folder_download icon-click ${download}" data-id="${dataId}" data-type="${dataType}" data-index="${trendIndex}"></span><p class="icon-click-label" >Later downloads</p></li>
      <li><span class="icon_heart icon-click ${favorite} " data-id="${dataId}" data-type="${dataType}" data-index="${trendIndex}"></span><p class="icon-click-label" >Favorites</p></li>
        <li><span class="comment-switch icon_chat_alt icon-click"></span></li>
        <div class="comment-section">
          <h6 class="text-black" >Leave a comment<h6><br>
          <input type="text" class="name" placeholder="Enter your name">
          <input type="text" class="country" placeholder="Enter your country">
          <textarea placeholder="Write a comment..." rows="3"></textarea>
          <button class="post-comment-button">Post Comment</button>
          <div class="comments-container"></div>
        </div>
      </ul>
     `;

    return element;
}


function returnLgImgIconCode(movie,season, episode, favorites, wishlist, trendIndex) {
  
    let dataId = movie.id;
    let dataType = movie.type;

    if(movie && season && episode){
      dataId = `${movie.id}-season-${season.season_number}-${episode.id}`;
      dataType = episode.type;
    }else if(movie && season){
      dataId = season.id;
      dataType = season.type;
    }
    let favorite = '';
    if(favorites){
      const favoriteData = favorites.find(f => f.id === dataId);
      favorite = favoriteData ? favoriteData.storedAs : '';
    }
    let download = '';
    if(wishlist){
      const downloadData = wishlist.find(d => d.id === dataId);
      download = downloadData ? downloadData.storedAs : '';
    }
  
    const element = document.createElement("div");
      element.classList.add('product_mid_container');
      element.innerHTML = `
      <ul class="icon__hover " style="margin-bottom:-25px;" >
        <li><span class="icon_calendar"></span><p class="icon-text-label">${movie.year}</p></a></li>
        <li><span class="icon_download"></span><p class="icon-text-label">${movie.downloads_number}</p></a></li>
        <li><span class="mid-img-ratings-container" >
        <div class="rating">
            ${renderStars(movie.rating)}
        </div>
        <p class="rating-value stars-text-label">(${movie.votes})</p>
        </span></li>
      
        </ul >
        <!-- Display only when the user has loggedin -->
    
        <div class="button-icon-click-container" >
          <ul class="icon__hover margin-top-15" >
        <li><span class="icon_folder_download icon-click ${download}" data-id="${dataId}" data-type="${dataType}" data-index="${trendIndex}"></span><p class="icon-click-label" >Later downloads</p></li>
        <li><span class="icon_heart icon-click ${favorite}" data-id="${dataId}"data-type="${dataType}" data-index="${trendIndex}"></span><p class="icon-click-label" >Favorites</p></li>
            <li><span class="comment-switch icon_chat_alt icon-click "></span></li>
            <div class="comment-section">
              <h6 class="text-black" >Leave a comment<h6><br>
              <input type="text" class="name" placeholder="Enter your name">
              <input type="text" class="country" placeholder="Enter your country">
              <textarea placeholder="Write a comment..." rows="3"></textarea>
              <button class="post-comment-button">Post Comment</button>
              <div class="comments-container"></div>
            </div>
        </ul>
        </div>
    
      `;

      return element;
    
    }
//--------------------------------- user favorites and downloads-----------------------------

// Function to toggle favorite status
async function toggleFavorite(heartIcon, userID) {
  
  const favId = heartIcon.dataset.id;
  const favType = heartIcon.dataset.type;
  const index = heartIcon.dataset.index;
  let favorites = await getAllFavorites(userID);
  //alert(`b:${favorites.length}`);
  const favorite = favorites.find(fav => fav.id === favId);
  if (favorite) {
      storeData('userDeletes', favorite);
      deleteFavorite(userID, favorite.id);  
      heartIcon.classList.remove('favorite');
  } else {
      favorites ={id: favId, userId: userID, trend_number: index, type: favType, synced:false, storedAs: 'favorite'};
      heartIcon.classList.add('favorite');
  }
  //update favorites
  storeFavorite('favorites', favorites);
  //alert(`a:${favs.length}`); 
}

// Function to toggle download status
async function toggleDownload(downloadIcon, userID) {
  
  const wishId = downloadIcon.dataset.id;
  const wishType = downloadIcon.dataset.type;
  const index = downloadIcon.dataset.index;
  let downloads = await getAllWishlist(userID);
  //alert(`b:${downloads.length}`);
  const download = downloads.find(d => d.id === wishId);
  if (download) {
      storeData('deletes', download);   
      deleteWishlistItem(userID, download.id);
      downloadIcon.classList.remove('download');
  } else {
      downloads ={id: wishId, userId: userID,trend_number: index, type: wishType, synced:false, storedAs: 'download'};
      downloadIcon.classList.add('download');
  }
  //update wishlist
  storeWishlist('wishlist', downloads);
  //alert(`a:${wishes.length}`);  
}


//----------------stars ratings-------------------------------------

function renderStars(rating) {
  if(rating === "N/A"){
    rating = 1;
  }
  const maxStars = 5;
  const fullStars = Math.floor(rating / 2);
  const halfStars = Math.ceil((rating / 2) - fullStars);
  const emptyStars = maxStars - fullStars - halfStars;

  let starsHTML = '';
  for (let i = 0; i < fullStars; i++) {
      starsHTML += '<span>&#9733;</span>'; // Full star
  }
  if (halfStars === 1) {
      starsHTML += '<span>&#9733;</span>'; // Full star for half
  }
  for (let i = 0; i < emptyStars; i++) {
      starsHTML += '<span class="empty">&#9733;</span>'; // Empty star
  }
  return starsHTML;
}
// Function to handle URL parameters and update movie details
/*function handleParams() {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get('id');
  const type = params.get('type');

  viewDetailedInfo(movieId,type);

}*/


//-------------------------------------HTML CODE-------------------------------------------------


//-------------------------------------Footer----------------------------------

function displayfooter(){
  const footerID = document.getElementById('footerID')
  footerID.innerHTML = `
  <footer class="py-5"style="background-color:blue;">
    <div class="footer-container" style="padding:20px">
        <div class="row" >
            <div class="col-lg-2 col-md-3 col-sm-5">
                <div class="footer__widget">
                    <h6>Quick links</h6>
                    <ul>
                      <li><a href="index.html" style="color:white;">Home</a></li>
                        <li><a href="about.html" style="color:white;">About</a></li>
                        <li><a href="contact.html" style="color:white;">Contact</a></li>
                        <li><a href="faq.html" style="color:white;">FAQ</a></li>
                    </ul>
                </div>
            </div>
            <div class="col-lg-2 col-md-3 col-sm-4">
                <div class="footer__widget">
                    <h6>Account</h6>
                    <ul>
                        <li><a href="userprofile.html" style="color:white;">My Profile</a></li>
                        <li><a href="forum.html" style="color:white;">Forum</a></li>
                        <li><a href="favorites.html" style="color:white;">Favorites</a></li>
                        <li><a href="downloads.html" style="color:white;">Later downloads</a></li>
                        <li><a href="recommendations.html" style="color:white;">Recommendations</a></li>
                    </ul>
                </div>
            </div>
            <div class="col-lg-4 col-md-8 col-sm-8">
                <div class="footer__newslatter">
                    <h6>NEWSLETTER</h6>
                    <form id="Subscribe"class="d-flex" action="#">
                        <input type="text" id="email-Id" placeholder="Email">
                        <button type="submit" class="site-btn">Subscribe</button>
                    </form>
                    <div class="footer__social">
                        <a href="#"><i class="fa fa-facebook"></i></a>
                        <a href="#"><i class="fa fa-twitter"></i></a>
                        <a href="#"><i class="fa fa-youtube-play"></i></a>
                        <a href="#"><i class="fa fa-instagram"></i></a>
                        <a href="#"><i class="fa fa-pinterest"></i></a>
                    </div>
                </div>
            </div>
        </div>
        <div class="row">
            <div class="col-lg-12">
                <!-- Link back to Colorlib can't be removed. Template is licensed under CC BY 3.0. -->
                <div class="footer__copyright__text">
                    <p>&copy; <script>document.write(new Date().getFullYear());</script> ONLIDE: All rights reserved</p>
                </div>
                <!-- Link back to Colorlib can't be removed. Template is licensed under CC BY 3.0. -->
            </div>
        </div>
    </div>
  </footer>
  `;
}

//--------------------- stars + comments----------------------

function commentStarsHtmlCode(movie){
  const prod = document.createElement("div");

  prod.innerHTML = `

    <ul class="icon__hover product__stars" >
      <li><div class="ratings-container" >
      <div class="rating">
          ${renderStars(movie.rating)}
      </div>
      <p class="rating-value stars-text-label">(${movie.votes})</p>
      </div></li>
    </ul>

    <div class="comment-section">
        <div id="user-details">
            <br>
            <label for="name">Your Name:</label>
            <input type="text" id="name" placeholder="Enter your name"><br>
            <label for="country">Your Country:</label>
            <input type="text" id="country" placeholder="Enter your country">
        </div>
        <br>
        <textarea placeholder="Write a comment..." rows="3"></textarea>
        <button class="post-comment-button">Post Comment</button>
        <div class="comments-container"></div>
    </div>
  `;
  return prod;
}

//--------------------- Small Image Icons--------------------------

function returnImgIconCodeDetails(movie) {
  const prod = document.createElement("div");
  prod.classList.add('product_unclickable_container');
  prod.innerHTML = `<ul class="icon__hover">
    <li><span class="icon_calendar"></span><p class="icon-text-label">${movie.year}</p></li>
    <li><span class="icon_download"></span><p class="icon-text-label">${movie.downloads_number}</p></li>
    </ul>`;
  return prod;
}

async function displaySmallCardsData(location,movie,seasonData,episodeData, favorites, wishlist,trendIndex,isRemoveBtn){
  const li = document.createElement('div');
  li.classList.add('content-item');
  li.setAttribute('data-id', movie.id);
  li.setAttribute('data-type', movie.type);

  const line = document.createElement('hr');
  line.classList.add('blue-line');
  const flex = document.createElement('div');
  flex.classList.add('movie-card-sm-flex');
  const card = document.createElement('div');
  card.classList.add('movie-card-sm');

  if(movie && seasonData && episodeData){
    const smImgLink = document.createElement('a');
    smImgLink.classList.add('download-link');
    smImgLink.href = `?id=${movie.id}-season-${seasonData.season_number}-${episodeData.id}&type=episode&trend=${trendIndex}`;
    const smImg = document.createElement('img');
    smImg.classList.add('movie-image-sm');
    smImg.title = movie.title; 
    const [smCachedURL, midCachedURL, lgCachedURL] = await Promise.all([
        loadMoviePoster(changeImageSize(movie.poster,300)),
        loadMoviePoster(changeImageSize(movie.poster,500)),
        loadMoviePoster(changeImageSize(movie.poster,800))  
    ]);

    smImgLink.appendChild(setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,smImg));
    card.appendChild(smImgLink);
    card.appendChild(returnImgIconCodeDetails(movie));
  }else if(movie && seasonData){
    const smImgLink = document.createElement('a');
    smImgLink.classList.add('download-link');
    smImgLink.href = `?id=${movie.id}-season-${seasonData.season_number}&type=season&trend=${trendIndex}`;
    const smImg = document.createElement('img');
    smImg.classList.add('movie-image-sm');
    smImg.title = movie.title;
    const [smCachedURL, midCachedURL, lgCachedURL] = await Promise.all([
        loadMoviePoster(changeImageSize(movie.poster,300)),
        loadMoviePoster(changeImageSize(movie.poster,500)),
        loadMoviePoster(changeImageSize(movie.poster,800))  
    ]);

    smImgLink.appendChild(setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,smImg));
    card.appendChild(smImgLink); 
    card.appendChild(returnImgIconCodeDetails(movie));
  }else{
    const smImgLink = document.createElement('a');
    smImgLink.classList.add('download-link');
    smImgLink.href = `specific.html?id=${movie.id}&type=${movie.type}&trend=${trendIndex}`;
    const smImg = document.createElement('img');
    smImg.classList.add('movie-image-sm');
    smImg.title = movie.title;

    const [smCachedURL, midCachedURL, lgCachedURL] = await Promise.all([
        loadMoviePoster(changeImageSize(movie.poster,300)),
        loadMoviePoster(changeImageSize(movie.poster,500)),
        loadMoviePoster(changeImageSize(movie.poster,800))  
    ]);

    smImgLink.appendChild(setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,smImg));
    card.appendChild(smImgLink);
    card.appendChild(returnImgIconCodeDetails(movie));
  }

  const timeLabel = document.createElement('p');
  timeLabel.classList.add('movie-time-label');
  const uploadDate = new Date(movie.updatedAt);
  const timeAgoText = timeAgo(uploadDate);
  timeLabel.textContent = timeAgoText;
  card.appendChild(timeLabel);
  flex.appendChild(card);
  const labelc = document.createElement('div');

  if(movie && seasonData && episodeData){
    const midTextLink = document.createElement('a');
    midTextLink.classList.add('download-link');
    midTextLink.href = `?id=${movie.id}-season-${seasonData.season_number}-${episodeData.id}&type=episode&trend=${trendIndex}`;
    const midText = document.createElement('p');
    midText.classList.add('movie-label-sd');
    midText.textContent =`Episode ${episodeData.episode_number} - ${episodeData.title} (${episodeData.released})`; 
    midTextLink.appendChild(midText);
    labelc.appendChild(midTextLink);
  }else if(movie && seasonData){
    const smTextLink = document.createElement('a');
    smTextLink.classList.add('download-link');
    smTextLink.href = `?id=${movie.id}-season-${seasonData.season_number}&type=season&trend=${trendIndex}`;
    const smText = document.createElement('p');
    smText.classList.add('movie-label-sd');
    smText.textContent =`Season-${seasonData.season_number}`; 
    smTextLink.appendChild(smText);
    labelc.appendChild(smTextLink);
  }else{
    const midTextLink = document.createElement('a');
    midTextLink.classList.add('download-link');
    midTextLink.href = `specific.html?id=${movie.id}&type=${movie.type}&trend=${trendIndex}`;
    const midText = document.createElement('p');
    midText.classList.add('movie-label-sd');
    midText.textContent =`${movie.title} (${movie.year})`; 
    midTextLink.appendChild(midText);
    labelc.appendChild(midTextLink);
  }
  
  const labIcon = document.createElement('div')
  labIcon.classList.add('labal-block');
  labIcon.appendChild(labelc);
  if(movie && seasonData && episodeData){
    labIcon.appendChild(returnSmImgIconCode(movie,seasonData,episodeData, favorites, wishlist, trendIndex));
    labIcon.appendChild(commentStarsHtmlCode(movie));
  }else if(movie && seasonData){
    labIcon.appendChild(returnSmImgIconCode(movie,seasonData,null, favorites, wishlist, trendIndex));
    labIcon.appendChild(commentStarsHtmlCode(movie));
  }else{
    labIcon.appendChild(returnSmImgIconCode(movie,null,null, favorites, wishlist, trendIndex));
    labIcon.appendChild(commentStarsHtmlCode(movie));
  }

  flex.appendChild(labIcon);

  if(isRemoveBtn === true){
    if(movie && seasonData && episodeData){
      const spaceflex = document.createElement('div');
      spaceflex.classList.add('space-between-flex');
      spaceflex.appendChild(flex);
      if(trendIndex > 0){
        const trendNum = document.createElement('p');
        trendNum.classList.add('movie-trend-sm-label');
        trendNum.innerText = trendIndex;
        spaceflex.appendChild(trendNum);
      }
      spaceflex.appendChild(returnRemoveButton(episodeData.id));
      li.appendChild(spaceflex);
    }else if(movie && seasonData){
      const spaceflex = document.createElement('div');
      spaceflex.classList.add('space-between-flex');
      spaceflex.appendChild(flex);
      if(trendIndex > 0){
        const trendNum = document.createElement('p');
        trendNum.classList.add('movie-trend-sm-label');
        trendNum.innerText = trendIndex;
        spaceflex.appendChild(trendNum);
      }
      spaceflex.appendChild(returnRemoveButton(seasonData.id));
      li.appendChild(spaceflex);
    }else{
      const spaceflex = document.createElement('div');
      spaceflex.classList.add('space-between-flex');
      spaceflex.appendChild(flex);
      if(trendIndex > 0){
        const trendNum = document.createElement('p');
        trendNum.classList.add('movie-trend-sm-label');
        trendNum.innerText = trendIndex;
        spaceflex.appendChild(trendNum);
      }
      spaceflex.appendChild(returnRemoveButton(movie.id));
      li.appendChild(spaceflex);
    }
  }else{
    
    if(trendIndex > 0){
      const spaceflex = document.createElement('div');
      spaceflex.classList.add('space-between-flex');
      spaceflex.appendChild(flex);
      const trendNum = document.createElement('p');
      trendNum.classList.add('movie-trend-sm-label');
      trendNum.innerText = trendIndex;
      spaceflex.appendChild(trendNum);
      li.appendChild(spaceflex);
    }else{
      li.appendChild(flex); 
    }
    
  }

  //-----
  li.appendChild(line);
  location.appendChild(li);
    // Event listeners for favorite and download buttons
  li.querySelector('.icon_folder_download').addEventListener('click', (e) => {
      toggleDownload(e.target, 'user123');
  });
  li.querySelector('.icon_heart').addEventListener('click', (e) => {
      toggleFavorite(e.target, 'user123');
  });
}

//Function displaying only larger images
async function displayLargeCardsData(location,movie,seasonData,episodeData, favorites, wishlist,trendIndex,isRemoveBtn){
 
  const container = document.createElement('div');
  container.classList.add('movie-card-lg');
  container.setAttribute('data-id', movie.id);
  container.setAttribute('data-type', movie.type);

  const card = document.createElement('div');
  card.classList.add('movie-card-md');

  if(movie && seasonData && episodeData){
    const midImgLink = document.createElement('a');
    midImgLink.classList.add('download-link');
    midImgLink.href = `?id=${movie.id}-season-${seasonData.season_number}-${episodeData.id}&type=episode&trend=${trendIndex}`;
    const midImg = document.createElement('img');
    midImg.classList.add('movie-image');
    midImg.title = movie.title; 
    const [smCachedURL, midCachedURL, lgCachedURL] = await Promise.all([
        loadMoviePoster(changeImageSize(movie.poster,300)),
        loadMoviePoster(changeImageSize(movie.poster,500)),
        loadMoviePoster(changeImageSize(movie.poster,800))  
    ]);
    
    //midImg.src = changeImageSize(movie.poster,800);
    midImgLink.appendChild(setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,midImg));
    card.appendChild(midImgLink);

  }else if(movie && seasonData){
    const midImgLink = document.createElement('a');
    midImgLink.classList.add('download-link');
    midImgLink.href = `?id=${movie.id}-season-${seasonData.season_number}&type=season&trend=${trendIndex}`;
    const midImg = document.createElement('img');
    midImg.classList.add('movie-image');
    midImg.title = movie.title; 
      const [smCachedURL, midCachedURL, lgCachedURL] = await Promise.all([
        loadMoviePoster(changeImageSize(movie.poster,300)),
        loadMoviePoster(changeImageSize(movie.poster,500)),
        loadMoviePoster(changeImageSize(movie.poster,800))  
    ]);
   
    //midImg.src = changeImageSize(movie.poster,800);
    midImgLink.appendChild(setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,midImg));
    card.appendChild(midImgLink);
    //card.innerHTML = returnSeasonMidImgLink(movie,seasonData);
  }else{
    const midImgLink = document.createElement('a');
    midImgLink.classList.add('download-link');
    midImgLink.href = `specific.html?id=${movie.id}&type=${movie.type}&trend=${trendIndex}`;
    const midImg = document.createElement('img');
    midImg.classList.add('movie-image');
    midImg.title = movie.title;

    const [smCachedURL, midCachedURL, lgCachedURL] = await Promise.all([
        loadMoviePoster(changeImageSize(movie.poster,300)),
        loadMoviePoster(changeImageSize(movie.poster,500)),
        loadMoviePoster(changeImageSize(movie.poster,800))  
    ]);
     
    //midImg.src = changeImageSize(movie.poster,800);
    midImgLink.appendChild(setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,midImg));
    card.appendChild(midImgLink);
  }

  const timeLabel = document.createElement('p');
  timeLabel.classList.add('movie-time-label');
  const uploadDate = new Date(movie.updatedAt);
  const timeAgoText = timeAgo(uploadDate);
  timeLabel.textContent = timeAgoText;
  card.appendChild(timeLabel);
  if(trendIndex > 0){
    const trendNum = document.createElement('div');
    trendNum.classList.add('movie-trend-label');
    trendNum.innerText = trendIndex;
    card.appendChild(trendNum);
  }
  if(isRemoveBtn === true){
    if(movie && seasonData && episodeData){
      const removebtn = document.createElement('div');
      removebtn.classList.add('movie-trend-label');
      removebtn.appendChild(returnRemoveButton(episodeData.id));
      card.appendChild(removebtn);
    }else if(movie && seasonData){
      const removebtn = document.createElement('div');
      removebtn.classList.add('movie-trend-label');
      removebtn.appendChild(returnRemoveButton(seasonData.id));
      card.appendChild(removebtn);
    }else{
      const removebtn = document.createElement('div');
      removebtn.classList.add('movie-trend-label');
      removebtn.appendChild(returnRemoveButton(movie.id));
      card.appendChild(removebtn);
    }
  }

  const label = document.createElement('div');
  label.classList.add('mid-movie-labal');

  if(movie && seasonData && episodeData){
    const midText = document.createElement('p');
    midText.classList.add('movie-label','download-link');
    midText.textContent =`${movie.title} - ${episodeData.title}- Season ${seasonData.season_number} - Episode ${episodeData.episode_number}`; 
    label.appendChild(midText);

  }else if(movie && seasonData){
    const midText = document.createElement('p');
    midText.classList.add('movie-label','download-link');
    midText.textContent =`${movie.title}-season-${seasonData.season_number}`; 
    label.appendChild(midText);

  }else{
    const midTextLink = document.createElement('a');
    midTextLink.classList.add('download-link');
    midTextLink.href = `specific.html?id=${movie.id}&type=${movie.type}&trend=${trendIndex}`;
    const midText = document.createElement('p');
    midText.classList.add('movie-label','download-link');
    midText.textContent =`${movie.title} (${movie.year})`; 
    midTextLink.appendChild(midText);
    label.appendChild(midTextLink);

  }
  card.appendChild(label);
  container.appendChild(card);
  if(movie && seasonData && episodeData){
    container.appendChild(returnLgImgIconCode(movie,seasonData,episodeData,favorites, wishlist, trendIndex));
  }else if(movie && seasonData){ 
    container.appendChild(returnLgImgIconCode(movie,seasonData,null,favorites, wishlist, trendIndex));
  }else{
    container.appendChild(returnLgImgIconCode(movie,null,null,favorites, wishlist, trendIndex));
  }
  location.appendChild(container);
      // Event listeners for favorite and download buttons
  container.querySelector('.icon_folder_download').addEventListener('click', (e) => {
      toggleDownload(e.target, 'user123');
  });
  container.querySelector('.icon_heart').addEventListener('click', (e) => {
      toggleFavorite(e.target, 'user123');
  });

}

function changeImageSize(url, size) {
  return url.replace(/SX\d+/, `SX${size}`);
}
function isValidImage(img){
 return (typeof img === 'string' || img instanceof Blob);
}
function loadMoviePoster(posterUrl) {
  return caches.open(CACHE_NAME).then(cache => {
        return cache.match(posterUrl).then((response) => {
            if (response) {
                return response.blob();
            }
            if(navigator.online){
              return fetch(posterUrl).then(resp =>{
                if(resp.ok){
                  cache.put(posterUrl, resp.clone());
                  return resp.blob();
                }else{
                  return posterUrl;
                }
            
              }).catch((error) => {
                console.error('Failed to load movie poster:', error);
                return posterUrl;
            });
          }else{
            return posterUrl;
          }
      });
  });

}
function setResponsiveImage(smCachedURL,midCachedURL,lgCachedURL,elem){
  let srcsetString = '';
  let blobImages = [];

  if(isValidImage(smCachedURL)){
    srcsetString += `${typeof smCachedURL === 'string'? smCachedURL : URL.createObjectURL(smCachedURL)} 500w,`;
    if(smCachedURL instanceof Blob){
      const cachedURL = URL.createObjectURL(smCachedURL);    
      blobImages.push({size : 1, imgURL: cachedURL});
    }
  }
  if(isValidImage(midCachedURL)){
    srcsetString += `${typeof midCachedURL === 'string'? midCachedURL : URL.createObjectURL(midCachedURL)} 1000w,`;
    if(midCachedURL instanceof Blob){
      const cachedURL = URL.createObjectURL(midCachedURL);
      blobImages.push({size: 2,imgURL: cachedURL });
     }
  }
  if(isValidImage(lgCachedURL)){
    srcsetString += `${typeof lgCachedURL === 'string'? lgCachedURL : URL.createObjectURL(lgCachedURL)} 2000w`;
    if(lgCachedURL instanceof Blob){
      const cachedURL = URL.createObjectURL(lgCachedURL);
      blobImages.push({size: 3, imgURL: cachedURL});
     }
  }
  srcsetString = srcsetString.trim().replace(/,\s*$/, '');
  //smImg.srcset = srcsetString;
  elem.srcset = srcsetString;
  elem.sizes = '(max-width: 600px) 500px, (max-width: 1200px) 1000px, 2000px';
  const width = window.innerWidth;
  blobImages.sort((a, b) => b.size - a.size);
  //alert(`${blobImages.length}`);
  if(blobImages.length === 1){
    elem.src = blobImages[0].imgURL;   
  }else if(blobImages.length === 2){
    if(width <= 600){
      elem.src = blobImages[1].imgURL;
    }else if(width <= 1200){
      elem.dataset.src = blobImages[0].imgURL;
    }else{
      elem.src = blobImages[0].imgURL;
      //smImg.setAttribute('data-src',blobImages[0].imgURL);
    }   
  }else if(blobImages.length === 3){
   
    if(width <= 600){
      elem.src = blobImages[2].imgURL;
    }else if(width <= 1200){
      elem.src = blobImages[1].imgURL;
    }else{
      elem.src = blobImages[0].imgURL;
    }    
  }else{
    
    if(isValidImage(smCachedURL)){
        elem.src = smCachedURL;
    }else if(isValidImage(midCachedURL)){
        elem.src = midCachedURL;  
    }else 
    if(isValidImage(lgCachedURL)){
      elem.src = lgCachedURL;   
    }  
  }
  return elem;
}

//----------------------- Remove Button ------------------------------

// remove button function to remove item from list (favorites / downlist)
function returnRemoveButton(movieID){
  const removeBtn = document.createElement('span');
  removeBtn.classList.add('icon_close');
  removeBtn.dataset.id = movieID;
  return removeBtn;
}

function timeAgo(date) {
    const now = new Date();
    const secondsPast = (now.getTime() - date.getTime()) / 1000;
    if (secondsPast < 60) {
        return `${Math.round(secondsPast)}s`;
    }
    if (secondsPast < 3600) {
        return `${Math.round(secondsPast / 60)}min`;
    }
    if (secondsPast <= 86400) {
        return `${Math.round(secondsPast / 3600)}hr`;
    }
    if (secondsPast <= 2592000) {
        return `${Math.round(secondsPast / 86400)}d`;
    }
    if (secondsPast <= 31104000) {
        return `${Math.round(secondsPast / 2592000)}m`;
    }
    return `${Math.round(secondsPast / 31104000)}y`;
}

//------------RECOMMEND TOP RATED MOVIES AND SERIES------------------

function displayRecommends(data,favorites,wishlist){
    if(data.type === 'series'){
      getAllData('series').then(series=>{
        return series.filter(item => {
          const matchesSearch = item.plot.toLowerCase().includes(data.plot);
          const matchesGenre = data.genre ? item.genre.includes(data.genre) : true;  
          //const matchesLang = selectedLang ? item.language.includes(data.language) : true;
          //const matchesCountry = selectedCountry ? item.country.includes(selectedCountry) : true;
          const matchesId = data.id ? item.id !== data.id : true;
          const matchesRating = data.rating ? parseInt(item.rating) >= parseInt(data.rating) : true;
  
          return (matchesSearch || matchesGenre || matchesRating || matchesId);
        });
      }).then(recoms =>{
        if(recoms.length > 0){
          const location = document.getElementById('bgrecID');
          recoms.forEach((movie,index) =>{
            if(index <= 4){
              displaySmallCardsData(location,movie,null,null,favorites, wishlist,0,false);
            }
          });
        }
        
      }).catch((error) => console.error(error));
    }else{
      getAllData('movies').then(series=>{
        return series.filter(item => {
            const matchesSearch = item.plot.toLowerCase().includes(data.plot);
            const matchesGenre = data.genre ? item.genre.includes(data.genre) : true;
            const matchesId = data.id ? item.id !== data.id : true;
            const matchesRating = data.rating ? parseInt(item.rating) >= parseInt(data.rating) : true;
            return (matchesSearch || matchesGenre || matchesRating || matchesId);
        });
      }).then(recoms =>{
        if(recoms.length > 0){
          const location = document.getElementById('bgrecID');
          recoms.forEach((movie,index) =>{
            if(index <= 9){
              displaySmallCardsData(location,movie,null,null,favorites, wishlist,0,false);
            }
          });
        }   
      }).catch((error) => console.error(error));
    }
}

function displayPersonalisedRecoms(){
  const location = document.getElementById('bgrecID');
  const moreLocation = document.getElementById('more-bgrecID');
  const paginationLocation = document.getElementById('pagination');
  getAllFavorites('user123').then(favorites =>{
    if(favorites.length > 0){
      favorites.forEach((favorite) => {
          if(favorite.type === 'movie'){
            getData('movies', favorite.id).then((data)=>{
              getAllData('movies').then(series=>{
                return series.filter(item => {
                    const matchesSearch = item.plot.toLowerCase().includes(data.plot);
                    const matchesGenre = data.genre ? item.genre.includes(data.genre) : true;
                    const matchesId = data.id ? item.id !== data.id : true;
                    const matchesRating = data.rating ? parseInt(item.rating) >= parseInt(data.rating) : true;
                    return (matchesSearch || matchesGenre || matchesRating || matchesId);
                });
              }).then(recoms =>{
                if(recoms.length > 0){
                  recoms.forEach((movie,index) =>{
                    if(index <= 2){
                      displaySmallCardsData(location,movie,null,null,favorites,null,0,false);
                    }
                  });
                  storeData('recommendations', recoms).then(()=>{

                  }).catch((error) => {
                    alert('error storing recoms');
                  });                 
                }   
              }).catch((error) => console.error(error));
            });
          }else if(favorite.type === 'series'){
            getData('series',favorite.id).then((data)=>{
              getAllData('series').then(series=>{
                return series.filter(item => {
                  const matchesSearch = item.plot.toLowerCase().includes(data.plot);
                  const matchesGenre = data.genre ? item.genre.includes(data.genre) : true;  
                  const matchesId = data.id ? item.id !== data.id : true;
                  const matchesRating = data.rating ? parseInt(item.rating) >= parseInt(data.rating) : true;
                  return (matchesSearch || matchesGenre || matchesRating || matchesId);
                });
              }).then(recoms =>{
                if(recoms.length > 0){
                  recoms.forEach((movie,index) =>{
                    if(index <= 2){
                      displaySmallCardsData(location,movie,null,null,favorites,null,0,false);
                    }
                  });
                  storeData('recommendations', recoms);
                }
                
              }).catch((error) => console.error(error));
            });
          }     
      });
    }
    return getData('recommendations');
  }).then(recoms =>{
    if(recoms.length > 0){
      displayTempList(currentPageNumber,moreLocation,recoms, favorites, null);
      displayTempPaginationButtons(paginationLocation,moreLocation,recoms, favorites, null);
    }
  });
  
}


function displaySearchList(page,moviesLocation,tempStorage) {
  const startIndex = (page - 1) * moviesPerSearchPage;
  const endIndex = startIndex + moviesPerSearchPage;
  const displayedMovies = tempStorage.slice(startIndex, endIndex) || [];
  moviesLocation.innerHTML = ''; // Clear previous favorite list
  displayedMovies.forEach(movie => {
    displaySmallCardsData(moviesLocation,movie,null,null,0,false);

  });
}
function displaySearchPaginationButtons(pagenationLocation,moviesLocation,tempStorage) {
  const totalPages = Math.ceil(tempStorage.length/moviesPerSearchPage);
  pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
  for (let i = 1; i <= totalPages; i++) {
    const button = document.createElement('button');
    button.textContent = i;
    button.addEventListener('click', function() {
      currentPageNumber = i;
      displaySearchList(currentPageNumber,moviesLocation,tempStorage);
      highlightCurrentPage(pagenationLocation);
      scrollToTop();
    });
    pagenationLocation.appendChild(button);
  }
  highlightCurrentPage(pagenationLocation);
}
//----------------------Render only Episodes Buttons Per Episode Click ------------------------------

  function seasonButtons(movie,seasonData,index,trendIndex){
      const tempdiv = document.createElement('div');
      tempdiv.classList.add('d-flex');
      tempdiv.innerHTML = `<button class="button"onclick="window.location.href='?id=${movie.id}-season-${seasonData.season_number}&type=season&trend=${trendIndex}'">S${index}</button>`;
      return tempdiv;
   }
  function displayTempPaginationButtonsSea(pagenationLocation,data,seasonData,trendIndex) {
    pagenationLocation.innerHTML = ''; // Clear previous pagination buttons

      data.seasons.forEach((season,index) => {
        pagenationLocation.appendChild(seasonButtons(data,season,(index + 1),trendIndex));
      });
      seasonsPerCurrentPage = 'S'+ seasonData.season_number;
      highlightCurrentPageSea(pagenationLocation);
  }
  function highlightCurrentPageSea(location) {
    const buttons = location.getElementsByTagName('button');
    for (let button of buttons) {
      if (button.textContent === seasonsPerCurrentPage) {
        button.classList.add('active');
      } else {
        button.classList.remove('active');
      }
    }
  }
   function episodeButtons(movie,seasonData,episodeData,index,trendIndex){
      const tempdiv = document.createElement('div');
      tempdiv.classList.add('d-flex');
      tempdiv.innerHTML = `<button class="button" onclick="window.location.href='?id=${movie.id}-season-${seasonData.season_number}-${episodeData.id}&type=episode&trend=${trendIndex}'">EP${index}</button>`;
      return tempdiv;
   }
   function displayTempPaginationButtonsep(pagenationLocation,movie,season,episodeData,trendIndex) {
     pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
       season.episodes.forEach((episode,index) => {
         pagenationLocation.appendChild(episodeButtons(movie,season,episode,(index + 1),trendIndex));
       });
       if(episodeData){
        episodesPerCurrentPage = 'EP'+ episodeData.episode_number;
       }  
       highlightCurrentPageep(pagenationLocation);
   }


   function highlightCurrentPageep(location) {
     const buttons = location.getElementsByTagName('button');
     for (let button of buttons) {
       if (button.textContent === episodesPerCurrentPage) {
         button.classList.add('active');
       } else {
         button.classList.remove('active');
       }
     }
   }



//----------------------Render Episodes + Pagination Buttons Per Season Click ------------------------------


   function highlightCurrentPagee(location) {
     const buttons = location.getElementsByTagName('button');
     for (let button of buttons) {
       if (parseInt(button.textContent) === currentPageNumber) {
         button.classList.add('active');
       } else {
         button.classList.remove('active');
       }
     }
   }

///----------------------Render Downloads And Favorites Page----------------------------------
function displayDownloadsList(page,moviesLocation,wishlist) {
  const startIndex = (page - 1) * moviesPerPage;
  const endIndex = startIndex + moviesPerPage;
  const displayedWishes = wishlist.slice(startIndex, endIndex) || [];
  moviesLocation.innerHTML = ''; // Clear previous favorite list
  
  displayedWishes.forEach((wish) => {
    if(wish.type === 'movie'){
      getData('movies', wish.id).then((movie)=>{
        displayLargeCardsData(moviesLocation,movie,null,null,null,wishlist,0,true);
      });
    }else if(wish.type === 'series'){
      getData('series'.wish.id).then((seriesData)=>{
        displayLargeCardsData(moviesLocation,seriesData,null,null,null,wishlist,0,true);
      });
    }else if(wish.type === 'season'){
      const [seriesId, seasonNumber] = wish.id.split('-season-');
      getData('series', seriesId).then((seriesData)=>{
        if(seriesData){        
            const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
            if(season){
              displayLargeCardsData(moviesLocation,seriesData,season,null,null,wishlist,0,true);
            }     
        }  
      });
    }else if(wish.type === 'episode'){
      const [seriesId, seasonNumber, episodeId] = wish.id.split('-season-').join('-').split('-');
      getData('series', seriesId).then((seriesData) =>{  
          if(seriesData){
              const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
              if(season){
                  const episode = season.episodes.find(ep => ep.id === episodeId);
                  if(episode){
                    displayLargeCardsData(moviesLocation,seriesData,season,episode,null,wishlist,0,true);  
                  }    
              }
          }
      })
      .catch((error) => console.error('Error getting ID: ',error)); 
    }

  });
}
function displayDownloadsPaginationButtons(pagenationLocation,moviesLocation,wishlist) {
  const totalPages = Math.ceil(wishlist.length/moviesPerPage);
  pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
  for (let i = 1; i <= totalPages; i++) {
    const button = document.createElement('button');
    button.textContent = i;
    button.addEventListener('click', function() {
      currentPageNumber = i;
      displayDownloadsList(currentPageNumber,moviesLocation,wishlist);
      highlightCurrentPage(pagenationLocation);
      scrollToTop();
    });
    pagenationLocation.appendChild(button);
  }
  highlightCurrentPage(pagenationLocation);
}
function displayFavoritesList(page,moviesLocation,favorites) {
  const startIndex = (page - 1) * moviesPerPage;
  const endIndex = startIndex + moviesPerPage;
  const displayedfavorites = favorites.slice(startIndex, endIndex) || [];
  moviesLocation.innerHTML = ''; // Clear previous favorite list
  
  displayedfavorites.forEach((favorite) => {
    if(favorite.type === 'movie'){
      getData('movies', favorite.id).then((movie)=>{
        displayLargeCardsData(moviesLocation,movie,null,null,favorites,null,0,true);
      });
    }else if(favorite.type === 'series'){
      getData('series'.favorite.id).then((seriesData)=>{
        displayLargeCardsData(moviesLocation,seriesData,null,null,favorites,null,0,true);
      });
    }else if(favorite.type === 'season'){
      const [seriesId, seasonNumber] = favorite.id.split('-season-');
      getData('series', seriesId).then((seriesData)=>{
        if(seriesData){        
            const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
            if(season){
              displayLargeCardsData(moviesLocation,seriesData,season,null,favorites,null,0,true);
            }     
        }  
      });
    }else if(favorite.type === 'episode'){
      const [seriesId, seasonNumber, episodeId] = favorite.id.split('-season-').join('-').split('-');
      getData('series', seriesId).then((seriesData) =>{  
          if(seriesData){
              const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
              if(season){
                  const episode = season.episodes.find(ep => ep.id === episodeId);
                  if(episode){
                    displayLargeCardsData(moviesLocation,seriesData,season,episode,favorites,null,0,true);  
                  }    
              }
          }
      })
      .catch((error) => console.error('Error getting ID: ',error)); 
    }

  });
}
function displayFavoritesPaginationButtons(pagenationLocation,moviesLocation,tempStorage) {
  const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
  pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
  for (let i = 1; i <= totalPages; i++) {
    const button = document.createElement('button');
    button.textContent = i;
    button.addEventListener('click', function() {
      currentPageNumber = i;
      displayFavoritesList(currentPageNumber,moviesLocation,tempStorage);
      highlightCurrentPage(pagenationLocation);
      scrollToTop();
    });
    pagenationLocation.appendChild(button);
  }
  highlightCurrentPage(pagenationLocation);
}

//----------------------Render More Movies/Series + pagenation buttons: temporary Storages = [favoritesDB] [downloadsDB][recommendationsDB]------------------------------
async function displayLatestList(page,moviesLocation,storage) {
  startIndex = (page - 1) * 10;
  endIndex = startIndex + 10;
  const latestMovies = storage.slice(startIndex, endIndex) || [];
  moviesLocation.innerHTML = ''; // Clear previous favorite list 
  for(const movie of latestMovies) {
      await displayLargeCardsData(moviesLocation,movie,null,null, favorites, wishlist,0,false);      
  };
}
async function displayLatestPaginationButtons(pagenationLocation,moviesLocation,tempStorage, favorites, wishlist) {
  const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
  //pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
  for (let i = 1; i <= totalPages; i++) {
    pagenationLocation.appendChild(pagesButtons(i));
  }

  const params = new URLSearchParams(window.location.search);
  const pageId = params.get('id');
  var pageIdnumber = 1;
  if(pageId){
    pageIdnumber = pageId.replace(/Page/,'');
  }

  currentPageNumber = pageIdnumber;

  await displayLatestList(currentPageNumber,moviesLocation,tempStorage, favorites, wishlist);
  scrollToTop();
  highlightCurrentPage(pagenationLocation);
}
async function displayTrendList(page,moviesLocation,tempStorage, favorites, wishlist) {
  tempStorage.slice(0, 49).sort((a,b) => (parseFloat(b.rating) + parseInt(b.downloads_number)) - (parseFloat(a.rating) + parseInt(a.downloads_number)));
  const trendMovies = tempStorage.slice(0, 9) || [];
  trendMovies.sort((a,b) => (parseFloat(b.rating) + parseInt(b.downloads_number)) - (parseFloat(a.rating) + parseInt(a.downloads_number)));
  moviesLocation.innerHTML = ''; // Clear previous favorite list 
  let counter = 0;
  for(const movie of trendMovies) {
    counter++;
    await displayLargeCardsData(moviesLocation,movie,null,null, favorites, wishlist,counter,false);    
  };
}
async function displayTrendPaginationButtons(pagenationLocation,moviesLocation,tempStorage, favorites, wishlist) {
  const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
  //pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
  for (let i = 1; i <= totalPages; i++) {
    pagenationLocation.appendChild(pagesButtons(i));
  }

  const params = new URLSearchParams(window.location.search);
  const pageId = params.get('id');
  var pageIdnumber = 1;
  if(pageId){
    pageIdnumber = pageId.replace(/Page/,'');
  }

  currentPageNumber = pageIdnumber;

  await displayTrendList(currentPageNumber,moviesLocation,tempStorage, favorites, wishlist);
  scrollToTop();
  highlightCurrentPage(pagenationLocation);
}

function pagesButtons(index){
      const tempdiv = document.createElement('div');
      tempdiv.classList.add('d-flex');
      tempdiv.innerHTML = `<button class="button"onclick="window.location.href='?id=${'Page'+index}'">${index}</button>`;
      return tempdiv;
   }
async function displayList(locationId,moviesLocation,pagination,tempStorage, favorites, wishlist,page) {
    if(locationId === 'more-bghwmID' || locationId === 'more-bghwsID'){
        //alert('234');
      const hollywoodMovies = tempStorage.filter(item => {
          const one = item.country.toLowerCase().includes('united');
          const two = item.country.toLowerCase().includes('canada');
          return (one || two);
        });
        await displayTempList(page,moviesLocation,hollywoodMovies, favorites, wishlist);
        await displayTempPaginationButtons(pagination,moviesLocation,hollywoodMovies, favorites, wishlist);
    }else if(locationId === 'more-bgbwmID' || locationId === 'more-bgbwsID'){
      const bollywoodMovies = tempStorage.filter(item => item.country.toLowerCase().includes('india'));
        await displayTempList(page,moviesLocation,bollywoodMovies, favorites, wishlist);
        await displayTempPaginationButtons(pagination,moviesLocation,bollywoodMovies, favorites, wishlist);
    }else if(locationId === 'more-bgnwmID' || locationId === 'more-bgnwsID'){
      const nollywoodMovies = tempStorage.filter(item => item.country.toLowerCase().includes('nigeria'));
        await displayTempList(page,moviesLocation,nollywoodMovies, favorites, wishlist);
        await displayTempPaginationButtons(pagination,moviesLocation,nollywoodMovies, favorites, wishlist);
    }else if(locationId === 'more-bgmzmID' || locationId === 'more-bgmzsID'){
      const saMovies = tempStorage.filter(item => item.country.toLowerCase().includes('south africa'));
        await displayTempList(page,moviesLocation,saMovies, favorites, wishlist);
        await displayTempPaginationButtons(pagination,moviesLocation,saMovies, favorites, wishlist);
    }else if(locationId === 'more-bgknmID' || locationId === 'more-bgknsID'){
      const koreanMovies = tempStorage.filter(item => {
          const one = item.country.toLowerCase().includes('korea');
          const two = item.country.toLowerCase().includes('china');
          const three = item.country.toLowerCase().includes('japan');
          return (one || two || three);
        });
        await displayTempList(page,moviesLocation,koreanMovies, favorites, wishlist);
        await displayTempPaginationButtons(pagination,moviesLocation,koreanMovies, favorites, wishlist);
    }else if(locationId === 'more-bgcmID' || locationId === 'more-bgcsID'){
      const classicMovies = tempStorage.filter(item => parseInt(item.year) <= 2005);
        await displayTempList(page,moviesLocation,classicMovies, favorites, wishlist);
        await displayTempPaginationButtons(pagination,moviesLocation,classicMovies, favorites, wishlist);
    }  
   }
   async function displayTempList(page,moviesLocation,tempStorage, favorites, wishlist) {
      const startIndex = (page - 1) * moviesPerPage;
      const endIndex = startIndex + moviesPerPage;
      const displayedMovies = tempStorage.slice(startIndex, endIndex) || [];
      moviesLocation.innerHTML = ''; // Clear previous favorite list
      for(const movie of displayedMovies) {
        await displayLargeCardsData(moviesLocation,movie,null,null, favorites, wishlist,0,false);
      };
   }
  async function displayTempPaginationButtons(pagenationLocation,moviesLocation,tempStorage, favorites, wishlist) {
    const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
    //pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
    for (let i = 1; i <= totalPages; i++) {
      pagenationLocation.appendChild(pagesButtons(i));
    }
    const params = new URLSearchParams(window.location.search);
    const pageId = params.get('id');
    var pageIdnumber = 1;
    if(pageId){
      pageIdnumber = pageId.replace(/Page/,'');
    }

    currentPageNumber = pageIdnumber;

    await displayTempList(currentPageNumber,moviesLocation,tempStorage, favorites, wishlist);
    scrollToTop();
    highlightCurrentPage(pagenationLocation);
   }

   function highlightCurrentPage(location) {
     const buttons = location.getElementsByTagName('button');
     for (let button of buttons) {
       if (parseInt(button.textContent) === currentPageNumber) {
         button.classList.add('active');
       } else {
         button.classList.remove('active');
       }
     }
   }


// ---------------------------------------- normal search ----------------------------------

function renderSearchSmallCardsData(location,movie){
  const li = document.createElement('div');
  const line = document.createElement('hr');
  line.classList.add('blue-line');
  const flex = document.createElement('div');
  flex.classList.add('movie-card-sm-flex');
  const card = document.createElement('div');
  card.classList.add('movie-card-sm');
  const image = document.createElement('img');
  image.classList.add('movie-image-sm')
  image.src = movie.poster;
  image.title = movie.title;
  card.appendChild(image);
  const clabel = document.createElement('div');
  clabel.classList.add('movie-time-label');
  const timeLabel = document.createElement('p');
  timeLabel.textContent = movie.updatedAt;
  clabel.appendChild(timeLabel);
  card.appendChild(clabel);
  flex.appendChild(card);

  const label = document.createElement('p');
  label.classList.add('movie-label-sd');
  label.textContent = movie.movieLabel;
  const labIcon = document.createElement('div')
  labIcon.classList.add('labal-block');
  labIcon.appendChild(label);
  //return Icon html code fumction (thirdID)
  //labIcon.appendChild(returnIconCode(movie));
  flex.appendChild(labIcon);
  li.appendChild(flex);
  li.appendChild(line);
  //-----
  location.appendChild(li);
}


function createBreadCrumb() {
  // Initialize page-specific functionality based on the current page
  const currentPage = document.body.id; // Assuming each page has a unique ID
  if (currentPage === 'home') {
    document.getElementById('breaditem0').style.display = "none";
    document.getElementById('breaditem2').style.display = "none";
  } else if (currentPage === 'videos') {
    document.getElementById('breaditem2').style.display = "none";
  } else if (currentPage === 'movies') {
    document.getElementById('breaditem2').style.display = "none";
    document.getElementById('currentPageName').textContent = "Movies";
    document.getElementById('currentPageName').href = "moviesFile.html";
  } else if (currentPage === 'hollywoodm') {
    document.getElementById('currentPageName').textContent = "Hollywood";
    document.getElementById('currentPageName').href = "hollywoodm.html";
  } else if (currentPage === 'bollywoodm') {
    document.getElementById('currentPageName').textContent = "Bollywood";
    document.getElementById('currentPageName').href = "bollym.html";
  } else if (currentPage === 'nollywoodm') {
    document.getElementById('currentPageName').textContent = "Nollywood";
    document.getElementById('currentPageName').href = "nollywoodm.html";
  } else if (currentPage === 'koreanm') {
    document.getElementById('currentPageName').textContent = "Classic";
    document.getElementById('currentPageName').href = "classicm.html";
  } else if (currentPage === 'classicm') {
    document.getElementById('currentPageName').textContent = "Classic";
    document.getElementById('currentPageName').href = "classicm.html";
  } else if (currentPage === 'mzansim') {
    document.getElementById('currentPageName').textContent = "Mzansi";
    document.getElementById('currentPageName').href = "mzansim.html";
  } else if (currentPage === 'series') {
    document.getElementById('breaditem2').style.display = "none";
    document.getElementById('currentPageName').textContent = "Series";
    document.getElementById('currentPageName').href = "seriesFile.html";
  } else if (currentPage === 'hollywoods') {
    document.getElementById('currentPageName').textContent = "Hollywood";
    document.getElementById('currentPageName').href = "hollywoods.html";
  } else if (currentPage === 'bollywoods') {
    document.getElementById('currentPageName').textContent = "Bollywood";
    document.getElementById('currentPageName').href = "bollys.html";
  } else if (currentPage === 'nollywoods') {
    document.getElementById('currentPageName').textContent = "Nollywood";
    document.getElementById('currentPageName').href = "nollywoods.html";
  } else if (currentPage === 'koreans') {
    document.getElementById('currentPageName').textContent = "Korean";
    document.getElementById('currentPageName').href = "koreans.html";
  } else if (currentPage === 'classics') {
    document.getElementById('currentPageName').textContent = "Classic";
    document.getElementById('currentPageName').href = "classics.html";
  } else if (currentPage === 'mzansis') {
    document.getElementById('currentPageName').textContent = "Mzansi";
    document.getElementById('currentPageName').href = "mzansis.html";
  } else if (currentPage === 'trending') {
    document.getElementById('currentPageName').textContent = "Trending";
    document.getElementById('currentPageName').href = "trending.html";
  } else if (currentPage === 'trendingm') {
    document.getElementById('currentPageName').textContent = "Trending";
    document.getElementById('currentPageName').href = "trendingm.html";
  } else if (currentPage === 'trendings') {
    document.getElementById('currentPageName').textContent = "Trending";
    document.getElementById('currentPageName').href = "trendings.html";
  } else if (currentPage === 'trendingcm') {
    document.getElementById('currentPageName').textContent = "Trending Classic";
    document.getElementById('currentPageName').href = "trendingcm.html";
  } else if (currentPage === 'trendingcs') {
    document.getElementById('currentPageName').textContent = "Trending Classic";
    document.getElementById('currentPageName').href = "trendingcs.html";
  } else if (currentPage === 'latest') {
    document.getElementById('currentPageName').textContent = "Latest";
    document.getElementById('currentPageName').href = "latest.html";
  } else if (currentPage === 'latestm') {
    document.getElementById('currentPageName').textContent = "Latest";
    document.getElementById('currentPageName').href = "latestm.html";
  } else if (currentPage === 'latests') {
    document.getElementById('currentPageName').textContent = "Latest";
    document.getElementById('currentPageName').href = "latests.html";
  } else if (currentPage === 'profile') {
    document.getElementById('currentPageName').textContent = "Profile";
    document.getElementById('currentPageName').href = "userprofile.html";
  } else if (currentPage === 'downloads') {
    document.getElementById('currentPageName').textContent = "Downloads";
    document.getElementById('currentPageName').href = "Downloads.html";
  } else if (currentPage === 'favorites') {
    document.getElementById('currentPageName').textContent = "Favorites";
    document.getElementById('currentPageName').href = "favorites.html";
  } else if (currentPage === 'recommendations') {
    document.getElementById('currentPageName').textContent = "Recommendations";
    document.getElementById('currentPageName').href = "recommendations.html";
  } else if (currentPage === 'onforum') {
    document.getElementById('currentPageName').textContent = "Forum";
    document.getElementById('currentPageName').href = "forum.html";
  }else if (currentPage === 'articles') {
    document.getElementById('currentPageName').textContent = "Articles";
    document.getElementById('currentPageName').href = "articles.html";
  } else if (currentPage === 'trailers') {
    document.getElementById('currentPageName').textContent = "Trailers";
    document.getElementById('currentPageName').href = "trailers.html";
  } else if (currentPage === 'asearch') {
    document.getElementById('currentPageName').textContent = "Advanced Search";
    document.getElementById('currentPageName').href = "search.html";
  }

}
function seriesBreadCrumb(location,data,seasonData, episodeData,trendIndex){
  const breadcrum = document.createElement('ol');
  breadcrum.classList.add('breadcrum');
  breadcrum.innerHTML = `
      <li class="breadcrumb-item" >
        <a class="link-body-emphasis" href="index.html">
          <svg class="bi" width="16" height="16" style="fill:blue;"><use xlink:href="#homeicon"></use></svg>
          <span class="visually-hidden">Home</span>
        </a>
      </li>
      <li class="breadcrumb-item" id="breaditem0">
        <a class="link-body-emphasis fw-semibold text-decoration-none" href="videos.html">videos</a>
      </li>
      <li class="breadcrumb-item" id="breaditem1">
        <a class="link-body-emphasis fw-semibold text-decoration-none" id="movie-seriesName" href="seriesFile.html">Series</a>
      </li>
      <li class="breadcrumb-item" id="breaditem2">
        <a class="link-body-emphasis fw-semibold text-decoration-none"  href="" id="currentPageName"></a>
      </li>
      <li class="breadcrumb-item" id="breaditem3" >
        <a class="link-body-emphasis fw-semibold text-decoration-none"  href="specific.html?id=${data.id}&type=${data.type}&trend=${trendIndex}" id="SeriesName">${data.title}</a>
      </li>
      <li class="breadcrumb-item" id="breaditem4" >
        <a class="link-body-emphasis fw-semibold text-decoration-none"  href="specific.html?id=${data.id+'-season-'+seasonData.season_number}&type=season&trend=${trendIndex}" id="SeasonName">Season ${seasonData.season_number}</a>
      </li>
      <li class="breadcrumb-item active" id="breaditem5">Episode ${episodeData.episode_number}</li>
  `;
  location.appendChild(breadcrum);

}
//---------------------------- Download Link-------------------------------------
  //---------------------------- specific ------------------------------
function fillSpecificCommonDetails(data){
  document.getElementById('genres').textContent = data.genre;
  document.getElementById('releaseDate').textContent = data.released;
  document.getElementById('ratings').textContent = data.rating;
  document.getElementById('language').textContent = data.language;
  document.getElementById('country').textContent = data.country;
  document.getElementById('castCrew').textContent = data.actors;
  document.getElementById('plotSummary').textContent = data.plot;
}
//---------------------------- specific movie ------------------------------

// Function to fill in movie details
async function fillMovieDetails(data, favorites, wishlist,trendIndex) {
    renderspecific(data);
    document.getElementById('downloadButtonsID').style.display = 'block';
    fillSpecificCommonDetails(data);
    const bread = document.getElementById('breadID');
    bread.innerHTML = '';
    seriesBreadCrumb(bread,data,0,0,trendIndex);
    createBreadCrumb();//This function should be called exactly here to override!
    const breadItem = document.getElementById('movie-seriesName');
    breadItem.innerText = '';
    breadItem.innerText = "Movies";
    breadItem.src = "moviesFile.html";
    document.getElementById('breaditem2').style.display = 'none';
    document.getElementById('breaditem3').style.display = 'none';
    document.getElementById('breaditem4').style.display = 'none';
    const lastbreadItem = document.getElementById('breaditem5');
    lastbreadItem.innerText = '';
    lastbreadItem.innerText = data.title;
    const titlesection = document.getElementById('specificTitle');
    titlesection.innerHTML = '';
    await displayLargeCardsData(titlesection,data,null,null,favorites, wishlist,trendIndex,false);
    
    //recommend
    displayRecommends(data,favorites,wishlist);
}

//---------------------------- specific series ------------------------------
// Function to fill in movie details
async function fillSeriesDetails(data, favorites, wishlist,trendIndex) {
    renderspecific(null);
    fillSpecificCommonDetails(data);
    const bread = document.getElementById('breadID');
    bread.innerHTML = '';

      // when necessary.
    seriesBreadCrumb(bread,data,0,0,trendIndex);
    createBreadCrumb();//
    document.getElementById('breaditem2').style.display = 'none';
    document.getElementById('breaditem3').style.display = 'none';
    document.getElementById('breaditem4').style.display = 'none';
    const lastbreadItem = document.getElementById('breaditem5');
    lastbreadItem.innerText = '';
    lastbreadItem.innerText = data.title;
    //document.getElementById('breadcrumbMaintitle').textContent = data.seasonLabel;

    document.getElementById('blueLineID').style.display = 'block';
    document.getElementById('blueLineID').style.display = 'block';
    const titlesection = document.getElementById('specificTitle');
    titlesection.innerHTML = '';
    await displayLargeCardsData(titlesection,data,null,null, favorites, wishlist,trendIndex,false);
    
    for(const season of data.seasons){
      await displaySmallCardsData(document.getElementById('seasons-container'),data,season,null, favorites, wishlist,trendIndex,false);
    }
    //recommend
    displayRecommends(data,favorites,wishlist);

}
// Function to fill in movie details
async function fillSeasonDetails(movie,seasonData, favorites, wishlist, trendIndex) {

    renderSeason(movie,seasonData,trendIndex);
    fillSpecificCommonDetails(movie);
    const bread = document.getElementById('breadID');
    bread.innerHTML = '';
    seriesBreadCrumb(bread,movie,seasonData,0,trendIndex);
    createBreadCrumb(); //This function should be called exactly here to override the ID on TOP
                      // when necessary.
    document.getElementById('breaditem2').style.display = 'none';
    document.getElementById('breaditem3').style.display = 'block';
    document.getElementById('breaditem4').style.display = 'none';
    const lastbreadItem = document.getElementById('breaditem5');
    lastbreadItem.innerText = '';
    lastbreadItem.innerText = 'Season '+ seasonData.season_number;
    //document.getElementById('breadcrumbMaintitle').textContent = data.seasonLabel;
    document.getElementById('blueLineID').style.display = 'block';
    const titlesection = document.getElementById('specificTitle');
    titlesection.innerHTML = '';
    await displayLargeCardsData(titlesection,movie,seasonData,null, favorites, wishlist,trendIndex,false);
    if(seasonData.episodes.length > 0){
      const elementContainer = document.getElementById('seasons-container');
      elementContainer.innerHTML = ''; 
      for(const episode of seasonData.episodes){
        await displaySmallCardsData(elementContainer,movie,seasonData,episode, favorites, wishlist,trendIndex,false);
      }
    }
    $('.recommendation-switch').fadeOut(400);

}
function fillEpisodeDetails(movie,seasonData,episodeData, favorites, wishlist,trendIndex) {
    renderEpisode(movie,seasonData,episodeData);
    fillSpecificCommonDetails(movie);
    const titlesection = document.getElementById('specificTitle');
    titlesection.innerHTML = '';
    displayLargeCardsData(titlesection,movie,seasonData,episodeData, favorites, wishlist,trendIndex,false);
    document.getElementById('downloadButtonsID').style.display = 'block';
    const bread = document.getElementById('breadID');
    bread.innerHTML = '';
    seriesBreadCrumb(bread,movie,seasonData,episodeData,trendIndex);
    createBreadCrumb();//This function should be called exactly here to override the ID on TOP
    // when necessary.
    document.getElementById('breaditem2').style.display = 'none';
    $('.recommendation-switch').fadeOut(400);

}

function changeIdToInt(originalID){
  return originalID.replace(/tt/,'');
}

function renderspecific(movie) {
  //initialise
    document.getElementById('searchbreadID').innerHTML = '';
    //$('.search-model').fadeOut("fast");
    if(document.body.id !== 'home'){
        $('.bread-switch').fadeOut("fast");
    }
    //$('.page-switch').fadeOut("fast");
    //$('.normalsearchResults').fadeOut("fast");
    const specificmovielocation = document.querySelector('.movie-specific-container');
    specificmovielocation.innerHTML = '';
    if(movie){
      renderSpecificDownload(specificmovielocation,movie);
    }else{
      renderSpecificDownload(specificmovielocation,null);
    }
    

}
async function renderSeason(movie,seasonData,trendIndex) {
  //initialise
    document.getElementById('searchbreadID').innerHTML = '';
    //$('.search-model').fadeOut(400);
    if(document.body.id !== 'home'){
        //$('.bread-switch').fadeOut(400);
    }
    //$('.page-switch').fadeOut(400);
    //$('.normalsearchResults').fadeOut(400);
    const specificmovielocation = document.querySelector('.movie-specific-container');
    specificmovielocation.innerHTML = '';
    renderSpecificDownload(specificmovielocation,null);
    displayTempPaginationButtonsSea(document.getElementById('seasonsonepisodespagination'), movie, seasonData,trendIndex);
    displayTempPaginationButtonsep(document.getElementById('episodespagination'), movie, seasonData, null,trendIndex);
}
  function renderEpisode(movie,seasonData,episodeData,trendIndex) {
    //initialise
      document.getElementById('searchbreadID').innerHTML = '';
      //$('.search-model').fadeOut(400);
      if(document.body.id !== 'home'){
          //$('.bread-switch').fadeOut(400);
      }
      //$('.page-switch').fadeOut(400);
      //$('.normalsearchResults').fadeOut(400);
      
      const specificmovielocation = document.querySelector('.movie-specific-container');
      specificmovielocation.innerHTML = '';
      renderSpecificDownload(specificmovielocation,episodeData);
      displayTempPaginationButtonsSea(document.getElementById('seasonsonepisodespagination'),movie, seasonData,trendIndex);
      displayTempPaginationButtonsep(document.getElementById('episodespagination'),movie,seasonData,episodeData,trendIndex);
  }


  function renderSpecificDownload(location,data){
    if(!data){
      var newData = {
        id: '',
        download_url: '',
        subtitle_url: ''
      }
      data = newData;
    }
    location.innerHTML = `
      <!-- Display For breadcrumb less pages only [home page] -->
      <div class="fixed-model">
    <div class="specific-switch h-100 black-box-container">
    <div class="black-box-container">
      <nav aria-label="breadcrum" id="breadID">
        <!-- Render Breadcrumb Here -->
      </nav>
    </div>
    <div class = "black-box-container margin-top-minus-16"  >
    <div class="section-title-2">
        <h5 class="text-white">DOWNLOAD FILE</h5>
    </div>
      <nav class="Pagination-container">
      <ul id="seasonsonepisodespagination" class="pagination">
          <!-- Add more page links as needed -->
      </ul>
    </nav>
    <nav class="Pagination-container">
      <ul id="episodespagination" class="pagination">
          <!-- Add more page links as needed -->
      </ul>
    </nav>
        <div class="black-box-container download-gallery">
          <div class="post-1">
            <div class="top-section-container" id="specificTitle">

            </div>


          <div class="info-container">
              <div class="info-section">
                  <p class="info-label">Genres:</p>
                  <p id="genres" style="border:1px solid blue;background-color:darkblue;"></p>
              </div>
              <div class="info-section">
                  <p class="info-label">Release Date:</p>
                  <p id="releaseDate" style="border:1px solid blue;background-color:darkblue;"></p>
              </div>
              <div class="info-section">
                  <p class="info-label" >Ratings:</p>
                  <p id="ratings" style="border:1px solid blue;background-color:darkblue;"></p>
              </div>
              <div class="info-section">
                  <p class="info-label">Language:</p>
                  <p id="language" style="border:1px solid blue;background-color:darkblue;"></p>
              </div>
              <div class="info-section">
                  <p class="info-label">Country:</p>
                  <p id="country" style="border:1px solid blue;background-color:darkblue;"></p>
              </div>
              <div class="info-section">
                  <p class="info-label">Cast and Crew:</p>
                  <p id="castCrew" style="border:1px solid blue;background-color:darkblue;"></p>
              </div>
              <div class="plot-summary">
                  <p class="info-label">Plot Summary:</p>
                  <p id="plotSummary"></p>
              </div>
              <hr class="blue-line">
          </div>
          <div class="vid-container">


          <div class="trailer-container">

            <h5 class="text-white">Trailer</h5>
              <video id="trailerVideo" controls>
                  <source src="${data.trailer_url}" type="video/mp4">
                  Your browser does not support the video tag.
              </video>
              <div id="downloadButtonsID" class="download-buttons-container justify-content-center" style="display:none">
              <div class="button-more-container">
                  <button class="download-button button-more" type="button" data-id="${data.id}" data-url="${data.download_url}">
                    <span class="sr-only">Download</span>
                    DOWNLOAD
                  </button>
              </div>
              <div class="button-more-container">
                  <button class="subtitle-button button-more" type="button" data-id="${data.id}" data-url="${data.subtitle_url}" >
                    <span class="sr-only">Subtitle</span>
                    SUBTITLE
                  </button>
              </div>
              </div>
              <hr id="blueLineID" class="blue-line" style="display:none">
              <!--<div class="controls">
                  <button id="playPauseBtn">Play</button>
                  <button id="volumeBtn">Mute</button>
                  <div class="progress">
                      <div class="progress-bar" id="progressBar"></div>
                  </div>
              </div>-->
              <div class="series-seasons-container justify-content-center">
              <div class="articles-links">
                <div id="seasons-container" class="blog__sidebar__item">
                <!-- Render dynamically Added Here Series Seasons-->
                </div>
              </div>
              </div>
          </div>
          </div>
          </div>

          <div class="recommendation-switch post-2">
            <h4><a class="blue-background" href="recommendations.html">Recommended</a></h4>
              <div class="movies-card-container">
              <section  id="bgrecID" >

              </section>
          </div>
          </div>
        </div>
        </div>
      </div>
    </div>
    </div>
    <div id="footerID" class="BoxM2" >
        <!--footer--->
    </div>
    `;

if(data.type === 'movie' || data.type === 'episode'){
  // Event listener for the download button
  location.querySelector('.download-button').addEventListener('click', async (e) => {
      const movieId = e.target.dataset.id;
      const movieUrl = e.target.dataset.url;
      alert(`download:${movieId} via ${movieUrl}`);
      // Start the download process
      //await downloadMovie(movieUrl);
  });
  location.querySelector('.subtitle-button').addEventListener('click', async (e) => {
    const movieId = e.target.dataset.id;
    const movieSubUrl = e.target.dataset.url;
    alert(`subtile:${movieId} via ${movieSubUrl}`);
    // Start the download process
    //await downloadMovie(movieSubUrl);
    getData('downloads',movieId).then(item =>{
      if(item){
        item.downloads_number = parseInt(item.downloads_number) + 1;
        storeData('downloads',item);
      }else{
        storeData('downloads',{id: movieId,downloads_number: 0});
      }
    }).catch((error) => console.error(error));
    
  });
}
}

async function downloadMovie(movieUrl) {
  try {
      // Check if Service Worker is ready
      const registration = await navigator.serviceWorker.ready;
      
      // Retrieve stored download progress if exist
      const download = await getData('failedDownloads', movieUrl);
      const rangeHeader = download ? download.progress : 0;
      const headers = rangeHeader ? { 'Range': rangeHeader } : {};  
      // Use Fetch API for the download
      const response = await fetch(movieUrl, { headers });

      const reader = response.body.getReader();
      let receivedLength = 0;
      const contentLength = +response.headers.get('Content-Length');
      const chunks = [];

      // Read the stream and track download progress
      while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          receivedLength += value.byteLength;  
          console.log(`Received ${receivedLength} of ${contentLength} bytes`);
          // Optionally, update UI to show download progress
          // updateDownloadProgress(receivedLength, contentLength);
      }

      // Combine chunks into a Blob
      const blob = new Blob(chunks);
      const downloadUrl = URL.createObjectURL(blob);

      // Trigger file download
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = movieUrl.split('/').pop();
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      console.log('Download completed successfully!');
  } catch (error) {
      console.error('Download failed:', error);
      // Store the failed download in IndexedDB
      storeData('failedDownloads', { url: movieUrl, progress: receivedLength });
  }
}

function updateDownloadProgress(receivedLength, contentLength) {
    const progress = (receivedLength / contentLength) * 100;
    document.querySelector('#progress-bar').style.width = `${progress}%`;
}




//--------------- ADD TO [Favorites][Downloads] --------------------


//------------------------ js modular-----------------------------

const utils = {
  init: function(){

  //handleParams(); // Initial handling of URL parameters on page load





    scrollToTop();
    //-------------------------comments----------------------

    // Function to toggle likes
    function toggleLikes(button) {

        const likCount = button.parentElement.querySelector('.likeCount');
        if(likCount.innerText === ''){
          likCount.innerText = 0;
          likCount.innerText = parseInt(likCount.innerText) + 1;
        }else {
          likCount.innerText = parseInt(likCount.innerText) + 1;
        }
      }
    // Function to toggle dislikes
    function toggleDislikes(button) {

      const dislikCount = button.parentElement.querySelector('.dislikeCount');
      if(dislikCount.innerText === ''){
        dislikCount.innerText = 0;
        dislikCount.innerText = parseInt(dislikCount.innerText) + 1;
      }else {
        dislikCount.innerText = parseInt(dislikCount.innerText) + 1;
      }
    }
    // Function to toggle comments
    function toggleComments(button) {
      const commentSection = button.parentElement.nextElementSibling;
      commentSection.style.display = commentSection.style.display === 'block' ? 'none' : 'block';
    }

    // Function to create a new comment
    function createComment(userName, userCountry, currentTime, commentText) {
        const commentsContainer = document.createElement('div');
        commentsContainer.classList.add('comment');
        commentsContainer.innerHTML = `
        <span class="text-black">${userName} (${userCountry}) - ${currentTime}</span>
        <p class="text-black">${commentText}</p>
        <ul class="icon__hover button-icon-click-container" >
          <li>
          <div class="d-flex">
          <span class="like-button icon_like icon-click"></span>
          <span class="likeCount"></span>
          </div>
          </li>
          <li>
          <div class="d-flex">
          <span class="dislike-button icon_dislike icon-click"></span>
          <span class="dislikeCount"></span>
          </div>
          </li>
          <li><span class="comment-switch icon_chat_alt icon-click"></span></li>
          <div class="reply-section" style="display: none;">
              <br>
              <p class="parentComment-username" style="display:none">${userName}</p>
              <input type="text" class="name" placeholder="Enter your name">
              <input type="text" class="country" placeholder="Enter your country">
              <textarea placeholder="Write a reply..." rows="2"></textarea>
              <button class="post-reply-button">Post Reply</button>
              <div class="reply-container"></div>
          </div>
        </ul>

        `;
        return commentsContainer;
    }


    function commentEventHandler(target){
      if (target.classList.contains('icon_folder_download')) {
            toggleLaterDownloads(target);
      }else if (target.classList.contains('icon_heart')) {
            toggleFavorites(target);

      }else if (target.classList.contains('like-button')) {
            toggleLikes(target);
      } else if (target.classList.contains('dislike-button')) {
            toggleDislikes(target);
      } else if (target.classList.contains('comment-switch')) {
            toggleComments(target);
      } else if (target.classList.contains('post-comment-button')) {
          const nameInput = target.parentElement.querySelector('.name');
          const countryInput = target.parentElement.querySelector('.country');
          const commentInput = target.parentElement.querySelector('textarea');
          const userName = nameInput.value.trim();
          const userCountry = countryInput.value.trim();
          const commentText = commentInput.value.trim();
          if (userName !== '' && userCountry !== '' && commentText !== '') {
              const currentTime = new Date().toLocaleString();
              const newComment = createComment(userName, userCountry, currentTime, commentText);
              target.parentElement.querySelector('.comments-container').appendChild(newComment);
              console.log('Posted comment by', userName, 'from', userCountry + ':', commentText);
              commentInput.value = '';
          } else {
              console.log('Please fill in all fields');
          }
      } else if (target.classList.contains('reply-button')) {
          const replySection = target.nextElementSibling;
          replySection.style.display = 'block';
      } else if (target.classList.contains('post-reply-button')) {
          const pnameInput = target.parentElement.querySelector('.parentComment-username');
          const nameInput = target.parentElement.querySelector('.name');
          const countryInput = target.parentElement.querySelector('.country');
          const replyInput = target.previousElementSibling;
          const puserName = pnameInput.innerText.trim();
          const userName = nameInput.value.trim();
          const userCountry = countryInput.value.trim();
          const replyText = replyInput.value.trim();
          if (userName !== '' && userCountry !== '' && replyText !== '') {
              const currentTime = new Date().toLocaleString();
              const replyContainer = document.createElement('div');
              replyContainer.classList.add('reply-comment');
              replyContainer.innerHTML = `
                  <span class="text-black">${userName} (${userCountry}) - ${currentTime}</span>
                  <span style="color:dodgerblue;">@${puserName}</span>
                  <p class="text-black">${replyText}</p>
                  <ul class="icon__hover button-icon-click-container" >
                    <li>
                    <div class="d-flex">
                    <span class="like-button icon_like icon-click"></span>
                    <span class="likeCount"></span>
                    </div>
                    </li>
                    <li>
                    <div class="d-flex">
                    <span class="dislike-button icon_dislike icon-click"></span>
                    <span class="dislikeCount"></span>
                    </div>
                    </li>
                    <li><span class="comment-switch icon_chat_alt icon-click"></span></li>
                    <div class="reply-section" style="display: none;">
                        <br>
                        <p class="parentComment-username" style="display:none">${userName}</p>
                        <input type="text" class="name" placeholder="Enter your name">
                        <input type="text" class="country" placeholder="Enter your country">
                        <textarea placeholder="Write a reply..." rows="2"></textarea>
                        <button class="post-reply-button">Post Reply</button>
                        <div class="reply-container"></div>
                    </div>
                  </ul>
              `;
              //target.parentElement.appendChild(replyContainer);
              target.parentElement.querySelector('.reply-container').appendChild(replyContainer);
              console.log('Posted reply by', userName, 'from', userCountry + ':', replyText);
              replyInput.value = '';
              //target.parentElement.querySelector('.reply-container').style.display = 'none';
          } else {
              console.log('Please fill in all fields');
          }
      }
    }


    displayfooter();
    document.addEventListener('click', function(event) {
        commentEventHandler(event.target);
    });

  },
}
// Page-Specific Modules
const homePage = {
    init: function() {
        // Initialization code specific to the home page
        // Attach event listeners, initialize components, etc.
        displayHomepage();
        displaytabHomepage();

    },
    // Other page-specific functions
};

const videosPage = {
    init: function() {
        // Initialization code specific to the about page
        displayHomepage();
        displaytabHomepage();
    },
    // Other page-specific functions
};

const moviesPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayMoviepage();
    },
    // Other page-specific functions
};
const hollywoodmPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayhollywoodmpage();

    },
    // Other page-specific functions
};
const bollywoodmPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayBollywoodmpage();
    },
    // Other page-specific functions
};
const nollywoodmPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayNollywoodmpage();
        //displayNollywoodmPage();
    },
    // Other page-specific functions
};
const classicmPage = {
    init: function() {
        // Initialization code specific to the about page
       // displayClassicmpage()
    },
    // Other page-specific functions
};
const koreanmPage = {
    init: function() {
        // Initialization code specific to the about page
        displayKoreanmovies();
    },
    // Other page-specific functions
};
const mzansimPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayMzansimpage();
    },
    // Other page-specific functions
};

const seriesPage = {
    init: function() {
        // Initialization code specific to the about page
        //displaySeriespage();
    },
    // Other page-specific functions
};
const hollywoodsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayhollywoodspage();
    },
    // Other page-specific functions
};
const bollywoodsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayBollywoodspage();
    },
    // Other page-specific functions
};
const nollywoodsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayNollywoodspage();
    },
    // Other page-specific functions
};
const classicsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayClassicspage();
    },
    // Other page-specific functions
};
const koreansPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayKoreanspage();
    },
    // Other page-specific functions
};
const mzansisPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayMzansispage();
    },
    // Other page-specific functions
};

const trendingPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayTrendingpage();
    },
    // Other page-specific functions
};
const trendingmPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayTrendingmPage();
    },
    // Other page-specific functions
};
const trendingsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayTrendingsPage();
    },
    // Other page-specific functions
};
const trendingcmPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayTrendingcmPage();
    },
    // Other page-specific functions
};
const trendingcsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayTrendingcsPage();
    },
    // Other page-specific functions
};

const latestPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayLatestpage();
    },
    // Other page-specific functions
};
const latestmPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayLatestmPage();
    },
    // Other page-specific functions
};
const latestsPage = {
    init: function() {
        // Initialization code specific to the about page
        //displayLatestsPage();
    },
    // Other page-specific functions
};

const profilePage = {
    init: function() {

      //------------------------ Profile  -----------------------------
      async function displayFavoritesOrWishesList(page,location,tempStorage, favorites, wishlist) {
    
        const startIndex = (page - 1) * moviesPerPage;
         const endIndex = startIndex + moviesPerPage;
         tempStorage.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
         const favoritesOrWishes = tempStorage.slice(startIndex, endIndex) || [];
         moviesLocation.innerHTML = ''; // Clear previous favorite list
         for(const movie of favoritesOrWishes) {
           displayLargeCardFavoritesOrWishes(location,favorites,wishlist,movie);
         };
       }
      async function displayFavoritesOrWishesPaginationButtons(pagenationLocation,moviesLocation,tempStorage, favorites, wishlist) {
        const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
        //pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
        for (let i = 1; i <= totalPages; i++) {
          pagenationLocation.appendChild(pagesButtons(i));
        }
    
        const params = new URLSearchParams(window.location.search);
        const pageId = params.get('id');
        var pageIdnumber = 1;
        if(pageId){
          pageIdnumber = pageId.replace(/Page/,'');
        }
    
        currentPageNumber = pageIdnumber;
    
        await displayFavoritesOrWishesList(currentPageNumber,moviesLocation,tempStorage, favorites, wishlist);
        scrollToTop();
        highlightCurrentPage(pagenationLocation);
       }

      function displaySmallCardFavoritesOrWishes(location,favorites,wishlist,favorite){
        
        if(favorite.type === 'movie'){
          getData('movies', favorite.id).then((movie)=>{
            displaySmallCardsData(location,movie,null,null,favorites,wishlist,favorite.trend_number,true);
          });
        }else if(favorite.type === 'series'){
          getData('series',favorite.id).then((seriesData)=>{
            displaySmallCardsData(location,seriesData,null,null,favorites,wishlist,favorite.trend_number,true);
          });
        }else if(favorite.type === 'season'){
          const [seriesId, seasonNumber] = favorite.id.split('-season-');
          getData('series', seriesId).then((seriesData)=>{
            if(seriesData){        
                const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
                if(season){
                  displaySmallCardsData(location,seriesData,season,null,favorites,wishlist,favorite.trend_number,true);
                }     
            }  
          });
        }else if(favorite.type === 'episode'){
          const [seriesId, seasonNumber, episodeId] = favorite.id.split('-season-').join('-').split('-');
          getData('series', seriesId).then((seriesData) =>{  
              if(seriesData){
                  const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
                  if(season){
                      const episode = season.episodes.find(ep => ep.id === episodeId);
                      if(episode){
                        displaySmallCardsData(location,seriesData,season,episode,favorites,wishlist,favorite.trend_number,true);  
                      }    
                  }
              }
          })
          .catch((error) => console.error('Error getting ID: ',error)); 
        }
      }

      function displayLargeCardFavoritesOrWishes(location,favorites,wishlist,favorite){
        if(favorite.type === 'movie'){
          getData('movies', favorite.id).then((movie)=> {
            displayLargeCardsData(location,movie,null,null,favorites,wishlist,favorite.trend_number,true);
          });
        }else if(favorite.type === 'series'){
          getData('series',favorite.id).then((seriesData)=>{
            displayLargeCardsData(location,seriesData,null,null,favorites,wishlist,favorite.trend_number,true);
          });
        }else if(favorite.type === 'season'){
          const [seriesId, seasonNumber] = favorite.id.split('-season-');
          getData('series', seriesId).then((seriesData)=>{
            if(seriesData){        
                const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
                if(season){
                  displayLargeCardsData(location,seriesData,season,null,favorites,wishlist,favorite.trend_number,true);
                }     
            }  
          });
        }else if(favorite.type === 'episode'){
          const [seriesId, seasonNumber, episodeId] = favorite.id.split('-season-').join('-').split('-');
          getData('series', seriesId).then((seriesData) =>{  
              if(seriesData){
                  const season = seriesData.seasons.find(season => season.season_number === seasonNumber);
                  if(season){
                      const episode = season.episodes.find(ep => ep.id === episodeId);
                      if(episode){
                        displayLargeCardsData(location,seriesData,season,episode,favorites,wishlist,0,true);  
                      }    
                  }
              }
          })
          .catch((error) => console.error('Error getting ID: ',error)); 
        }
      
      }
      // Initialization code specific to the about page
        document.getElementById('btnMoreFav').addEventListener('click', function() {
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.page-switch').fadeOut(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-favorites-switch').fadeIn(400);
        });
        document.getElementById('btnMoreDown').addEventListener('click', function() {
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.page-switch').fadeOut(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-downloads-switch').fadeIn(400);
        });

        document.querySelector('.backToProfileBtn').addEventListener('click', function() {
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.bread-switch').fadeIn(400);
          $('.page-switch').fadeIn(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-favorites-switch').fadeOut(400);
          $('.more-downloads-switch').fadeOut(400);
        });
        document.querySelector('.backToProfileBtn1').addEventListener('click', function() {
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.bread-switch').fadeIn(400);
          $('.page-switch').fadeIn(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-favorites-switch').fadeOut(400);
          $('.more-downloads-switch').fadeOut(400);
        });
        
        var tempfavoriteMovies = [];
        var tempPost = [];

        function renderProfileTempFavEventHandler(target){
          if (target.classList.contains('icon_close')) {
              const movieId = target.dataset.id;
              tempfavoriteMovies = tempfavoriteMovies.filter(item => item.id !== movieId);
              renderTempFavorites();
            }
        }

        function renderTempFavorites() {
          const tempFavoritesList = document.getElementById('favoritesList');
          tempFavoritesList.innerHTML = '';
          const favorites = tempfavoriteMovies;
          favorites.forEach((favorite) => {
            displaySmallCardFavoritesOrWishes(tempFavoritesList,favorites,null,favorite);
          });
          tempFavoritesList.addEventListener('click', function(event) {
            renderProfileTempFavEventHandler(event.target);
          });
        }

        document.getElementById('shareFavorites').addEventListener('click', function() {
          getAllFavorites('user123').then(favorites =>{
            if(favorites.length > 0){
              favorites.forEach((favorite) => {
                tempfavoriteMovies.push(favorite);
              });
              renderTempFavorites();
              $('.search-model').fadeOut(400);
              $('.specific-switch').fadeOut(400);
              $('.bread-switch').fadeIn(400);
              $('.page-switch').fadeOut(400);
              $('.normalsearchResults').fadeOut(400);
              $('.more-favorites-switch').fadeOut(400);
              $('.recommend-switch').fadeIn(400);
              scrollToTop();
            }else{
              alert("You don't have any favorites to post! Please add favorites.");
            }
          }).catch((err) =>{
              console.log("error fetching favorites", err);
          });

        });

        document.getElementById('confirmTitle').addEventListener('click', function() {
          const listTitle = document.getElementById('listTitle').value.trim();
          const name = document.getElementById('name');
          if (listTitle.length > 100) {
            alert('Title should be maximum 100 characters.');
            return;
          }else if (listTitle.length === 0) {
            alert('There is no title.');
            return;
          }
          //finaltitle = listTitle;
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.bread-switch').fadeIn(400);
          $('.page-switch').fadeOut(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-favorites-switch').fadeOut(400);
          $('.recommend-switch').fadeOut(400);
          $('.recommend-list-switch').fadeIn(400);

          const listItems = document.getElementById('listItems');
          listItems.innerHTML = '';
          const recom = {
            userId: 'user123',
            title: listTitle,
            updatedAt: new Date()
          };
          recom.favorites = tempfavoriteMovies || [];
          tempPost.push(recom);
          tempPost.forEach((post) => {     
              name.innerHTML = post.userId; 
              title.innerHTML = post.title;
              const favorites = post.favorites;
              favorites.forEach((favorite) => {
                displaySmallCardFavoritesOrWishes(listItems,favorites,null,favorite);
              });     
          });
          
          $('.recommend-list-switch').fadeIn(400);
          scrollToTop();
        });

        document.getElementById('cancelFixedNavbar').addEventListener('click', function() {
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.bread-switch').fadeIn(400);
          $('.page-switch').fadeIn(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-favorites-switch').fadeOut(400);
          $('.recommend-switch').fadeOut(400);
          scrollToTop();
        });
        document.getElementById('cancelListNav').addEventListener('click', function() {
          $('.search-model').fadeOut(400);
          $('.specific-switch').fadeOut(400);
          $('.bread-switch').fadeIn(400);
          $('.page-switch').fadeOut(400);
          $('.normalsearchResults').fadeOut(400);
          $('.more-favorites-switch').fadeOut(400);
          $('.recommend-switch').fadeIn(400);
          $('.recommend-list-switch').fadeOut(400);
          scrollToTop();
        });

        function shareList() {
        //stores post items (movies/series from favorite List)
          if (tempPost.length > 0) {
            // Save the list to localStorage
            storeRecomsToRFs('rocommendations',tempPost);
            
            // Redirect to the forum page
            window.location.href = 'forum.html';
          } else {
            alert('Please enter a list before sharing.');
          }
        }
        //Forum display
        document.getElementById('shareList').addEventListener('click', function() {
          shareList();
          //tempPost = [];
          document.getElementById('listNav').classList.add('hidden');
        });
        // reset temporary favoritesList
        function rest(){
          tempfavoriteMovies = [];
          getAllFavorites('user123').then(favorites => {
            if(favorites.length > 0){
              favorites.forEach((favorite) => {
                    tempfavoriteMovies.push(favorite);
              });
            }
            });        
            renderTempFavorites();  
        }
        function renderDownloads() {
          const downloadList = document.getElementById('downloadList');
          downloadList.innerHTML = '';
          const moreDownloadList = document.getElementById('more-bgwishistID');
          moreDownloadList.innerHTML = '';
          const moreDownloadListPagination = document.getElementById('more-bgpagwishlistID');
          moreDownloadListPagination.innerHTML = '';
          getAllWishlist('user123').then(wishlist => {
            if(wishlist.length === 0){
              document.getElementById('btnMoreDown').classList.add('visually-hidden');
            }else{
              if(wishlist.length > 0){
                wishlist.forEach((wish,index) => {
                  if (index > 4) {
                    document.getElementById('btnMoreDown').classList.remove('visually-hidden');
                    //displayLargeCardFavoritesOrWishes(moreDownloadList,null,wishlist,wish);
                  }else {
                    displaySmallCardFavoritesOrWishes(downloadList,null,wishlist,wish);
                    document.getElementById('btnMoreDown').classList.add('visually-hidden');
                  }
          
                });
                displayFavoritesOrWishesList(currentPageNumber,moreDownloadList,wishlist, null, wishlist);
                displayFavoritesOrWishesPaginationButtons(moreDownloadListPagination,moreDownloadList,wishlist, null, wishlist);  
              }

            }
          });
        
          downloadList.addEventListener('click', function(event) {
            removeDownloadsEventHandler(event.target);
 
          });
          moreDownloadList.addEventListener('click', function(event) {
            removeDownloadsEventHandler(event.target);

          });
        }
        
        function renderFavorites() {
          const mainfavoritesList = document.getElementById('mainfavoritesList');
          mainfavoritesList.innerHTML = '';
          const moreMainfavoritesList = document.getElementById('more-bgfavlistID');
          moreMainfavoritesList.innerHTML = '';
          const moreMainfavoritesPagination = document.getElementById('more-bgpagfavlistID');
          moreMainfavoritesPagination.innerHTML = '';
          getAllFavorites('user123').then(favorites => {
            if(favorites.length === 0){
              document.getElementById('shareFavorites').classList.add('visually-hidden');
            }else{
              if(favorites.length > 0){
              favorites.forEach((favorite,index) => {
                if (index > 4) {
                  //displayLargeCardFavoritesOrWishes(moreMainfavoritesList,favorites,null,favorite);
                  document.getElementById('btnMoreFav').classList.remove('visually-hidden');
                }else { 
                  displaySmallCardFavoritesOrWishes(mainfavoritesList,favorites,null,favorite);       
                    document.getElementById('shareFavorites').classList.remove('visually-hidden');
                    document.getElementById('btnMoreFav').classList.add('visually-hidden');
                }
        
              });
                displayFavoritesOrWishesList(currentPageNumber,moreMainfavoritesList,favorites, favorites, null);
                displayFavoritesOrWishesPaginationButtons(moreMainfavoritesPagination,moreMainfavoritesList,favorites, favorites,null);
              }
            }
          });
          mainfavoritesList.addEventListener('click', function(event) {
            removeFavoritesEventHandler(event.target);
          });
          moreMainfavoritesList.addEventListener('click', function(event) {
            removeFavoritesEventHandler(event.target);
          });
        }

        function removeFavoritesEventHandler(target){
          if(target.classList.contains('icon_close')) {
            const favId = target.dataset.id;
            deleteFavorite('user123', favId); 
            renderFavorites();
          }

        }

        function removeDownloadsEventHandler(target){
          if (target.classList.contains('icon_close')) {
            const wishId = target.dataset.id;
            deleteWishlistItem('user123', wishId); 
            renderDownloads();
          }
        }

      renderFavorites();
      renderDownloads();
      displayPersonalisedRecoms();

    },
    // Other page-specific functions
};
const downloadsPage = {
    init: function() {
        // Initialization code specific to the about page
 
    },
    // Other page-specific functions
};
const favoritesPage = {
    init: function() {
        // Initialization code specific to the about page
        
    },
    // Other page-specific functions
};
const recommendationsPage = {
    init: function() {
        // Initialization code specific to the about page
        displayRecommendationsPage();
    },
    // Other page-specific functions
};

const myforumPage = {
    init: function() {
        // Initialization code specific to the about page
    },
    // Other page-specific functions
};

const onforumPage = {
    init: function() {
        // Initialization code specific to the about page
    },
    // Other page-specific functions
};
const trailersPage = {
    init: function() {
        // Initialization code specific to the about page
        function rederMovieTrailers(location,movie) {
            const postDiv = document.createElement('div');
            postDiv.classList.add('post');
            postDiv.innerHTML = `
                <p>Movie: ${movie.movieTitle}</p>
                <iframe width="100%" height="200" src="${movie.movieTrailerUrl}" frameborder="0" allowfullscreen></iframe>
                <p>Shared from: ${movie.userName} - ${movie.currentTime}</p>
                <ul class="icon__hover button-icon-click-container" >
                  <li>
                  <div class="d-flex">
                  <span class="like-button icon_like icon-click"></span>
                  <span class="likeCount"></span>
                  </div>
                  </li>
                  <li>
                  <div class="d-flex">
                  <span class="dislike-button icon_dislike icon-click"></span>
                  <span class="dislikeCount"></span>
                  </div>
                  </li>
                  <li><span class="comment-switch icon_chat_alt icon-click"></span></li>
                  <div class="comment-section">
                    <h6 class="text-black" >Leave a comment<h6><br>
                    <input type="text" class="name" placeholder="Enter your name">
                    <input type="text" class="country" placeholder="Enter your country">
                    <textarea placeholder="Write a comment..." rows="3"></textarea>
                    <button class="post-comment-button">Post Comment</button>
                    <div class="comments-container"></div>
                  </div>
                </ul>
            `;

            location.appendChild(postDiv);
        }


        // Example: Load some initial posts (from the database)
        // Assuming you have an array of posts with data similar to what's being created in index.html
        const postsFromDatabase = [
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" },
            {trailerID:'0',type:"trailer", userName: "Alice", userCountry: "USA", currentTime: new Date().toLocaleString(), movieTitle: "Inception", movieTrailerUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {trailerID:'0',type:"trailer", userName: "Bob", userCountry: "UK", currentTime: new Date().toLocaleString(), movieTitle: "The Dark Knight", movieTrailerUrl: "https://www.youtube.com/embed/EXeTwQWrcwY" }
        ];


        function displayTrailersList(page,moviesLocation,tempStorage) {
          const startIndex = (page - 1) * moviesPerPage;
          const endIndex = startIndex + moviesPerPage;
          const displayedMovies = tempStorage.slice(startIndex, endIndex) || [];
          moviesLocation.innerHTML = ''; // Clear previous favorite list
          displayedMovies.forEach(movie => {
            rederMovieTrailers(moviesLocation,movie);
          });
        }
        function displayTrailersPaginationButtons(pagenationLocation,moviesLocation,tempStorage) {
          const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
          pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
          for (let i = 1; i <= totalPages; i++) {
            const button = document.createElement('button');
            button.textContent = i;
            button.addEventListener('click', function() {
              currentPageNumber = i;
              displayTrailersList(currentPageNumber,moviesLocation,tempStorage);
              highlightCurrentPage(pagenationLocation);
              scrollToTop();
            });
            pagenationLocation.appendChild(button);
          }
          highlightCurrentPage(pagenationLocation);
        }

        // Create posts from database
        let trailersDB = [];
        function createTrailerDB(){
          postsFromDatabase.forEach(trailer => {
              trailersDB.push(trailer);
          });
        }

        function displayTrailers(){
          const favoriteListContainer = document.getElementById('posts-container');
          const paginationContainer = document.getElementById('pagination');
          createTrailerDB(); //adding to trendingMoviesDB
          displayTrailersList(currentPageNumber,favoriteListContainer,trailersDB);
          displayTrailersPaginationButtons(paginationContainer,favoriteListContainer,trailersDB);
        }

        function displayTrailersPage() {
          displayTrailers();
        }

        displayTrailersPage();
    },
    // Other page-specific functions
};
const articlesPage = {
    init: function() {
        // Initialization code specific to the about page
        // Function to create a new
        function rederArticles(location,article) {
            const postDiv = document.createElement('div');
            postDiv.classList.add('post');
            postDiv.innerHTML = `
                <a href="${article.linkUrl}" class="blog__feature__item">
                    <div class="blog__feature__item__pic">
                        <img width="112" height="80" src="${article.imageUrl}" alt="">
                    </div>
                    <div class="blog__feature__item__text">
                        <h6 style="color:white;">${article.briefSummary}</h6>
                        <span>${article.currentTime}</span>
                    </div>
                </a>
            `;
            location.appendChild(postDiv);
        }


        // Example: Load some initial posts (from the database)
        // Assuming you have an array of posts with data similar to what's being created in index.html
        const articlesfromDatabase = [
            {type:"article", articleID:"0", imageUrl: "images/images.jpeg", currentTime: new Date().toLocaleString(), briefSummary: "Amf Cannes Red Carpet Celebrities Kend...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"1", imageUrl: "img/blog/sidebar/fp-2.jpg", currentTime: new Date().toLocaleString(), briefSummary: " You can check on read progress, catch any errors...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"2", imageUrl: "img/blog/sidebar/fp-1.jpg", currentTime: new Date().toLocaleString(), briefSummary: "There are several ways to access external files...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"3", imageUrl: "img/blog/sidebar/fp-3.jpg", currentTime: new Date().toLocaleString(), briefSummary: "If you don’t set width and height parameters, the canvas defaults to 300 pixels wide by 150 pixels high....", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"4", imageUrl: "images/images.jpeg", currentTime: new Date().toLocaleString(), briefSummary: "Amf Cannes Red Carpet Celebrities Kend...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"5", imageUrl: "img/blog/sidebar/fp-2.jpg", currentTime: new Date().toLocaleString(), briefSummary: " You can check on read progress, catch any errors...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"6", imageUrl: "img/blog/sidebar/fp-1.jpg", currentTime: new Date().toLocaleString(), briefSummary: "There are several ways to access external files...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"7", imageUrl: "img/blog/sidebar/fp-3.jpg", currentTime: new Date().toLocaleString(), briefSummary: "If you don’t set width and height parameters, the canvas defaults to 300 pixels wide by 150 pixels high....", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"8", imageUrl: "images/images.jpeg", currentTime: new Date().toLocaleString(), briefSummary: "Amf Cannes Red Carpet Celebrities Kend...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"9", imageUrl: "img/blog/sidebar/fp-2.jpg", currentTime: new Date().toLocaleString(), briefSummary: " You can check on read progress, catch any errors...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"10", imageUrl: "img/blog/sidebar/fp-1.jpg", currentTime: new Date().toLocaleString(), briefSummary: "There are several ways to access external files...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"11", imageUrl: "img/blog/sidebar/fp-3.jpg", currentTime: new Date().toLocaleString(), briefSummary: "If you don’t set width and height parameters, the canvas defaults to 300 pixels wide by 150 pixels high....", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"12", imageUrl: "images/images.jpeg", currentTime: new Date().toLocaleString(), briefSummary: "Amf Cannes Red Carpet Celebrities Kend...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"13", imageUrl: "img/blog/sidebar/fp-2.jpg", currentTime: new Date().toLocaleString(), briefSummary: " You can check on read progress, catch any errors...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"14", imageUrl: "img/blog/sidebar/fp-1.jpg", currentTime: new Date().toLocaleString(), briefSummary: "There are several ways to access external files...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"15", imageUrl: "img/blog/sidebar/fp-3.jpg", currentTime: new Date().toLocaleString(), briefSummary: "If you don’t set width and height parameters, the canvas defaults to 300 pixels wide by 150 pixels high....", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"16", imageUrl: "images/images.jpeg", currentTime: new Date().toLocaleString(), briefSummary: "Amf Cannes Red Carpet Celebrities Kend...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"17", imageUrl: "img/blog/sidebar/fp-2.jpg", currentTime: new Date().toLocaleString(), briefSummary: " You can check on read progress, catch any errors...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"18", imageUrl: "img/blog/sidebar/fp-1.jpg", currentTime: new Date().toLocaleString(), briefSummary: "There are several ways to access external files...", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
            {type:"article", articleID:"19", imageUrl: "img/blog/sidebar/fp-3.jpg", currentTime: new Date().toLocaleString(), briefSummary: "If you don’t set width and height parameters, the canvas defaults to 300 pixels wide by 150 pixels high....", linkUrl: "https://www.youtube.com/embed/8hP9D6kZseM" },
        ];

        // Create posts from database
        let articlesDB = [];
        function createArticlesDB(){
          articlesfromDatabase.forEach(article => {
              articlesDB.push(article);
          });
        }

        function displayArticles(){
          const favoriteListContainer = document.getElementById('articles-container');
          const paginationContainer = document.getElementById('pagination');
          createArticlesDB(); //adding to trendingMoviesDB
          displayArticlesList(currentPageNumber,favoriteListContainer,articlesDB);
          displayArticlesPaginationButtons(paginationContainer,favoriteListContainer,articlesDB);
        }

        function displayArticlesPage() {
          displayArticles();
        }

        function displayArticlesList(page,moviesLocation,tempStorage) {
          const startIndex = (page - 1) * moviesPerPage;
          const endIndex = startIndex + moviesPerPage;
          const displayedMovies = tempStorage.slice(startIndex, endIndex) || [];
          moviesLocation.innerHTML = ''; // Clear previous favorite list
          displayedMovies.forEach(article => {
            rederArticles(moviesLocation,article);
          });
        }
        function displayArticlesPaginationButtons(pagenationLocation,moviesLocation,tempStorage) {
          const totalPages = Math.ceil(tempStorage.length/moviesPerPage);
          pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
          for (let i = 1; i <= totalPages; i++) {
            const button = document.createElement('button');
            button.textContent = i;
            button.addEventListener('click', function() {
              currentPageNumber = i;
              displayArticlesList(currentPageNumber,moviesLocation,tempStorage);
              highlightCurrentPage(pagenationLocation);
              scrollToTop();
            });
            pagenationLocation.appendChild(button);
          }
          highlightCurrentPage(pagenationLocation);
        }

        displayArticlesPage();

    },
    // Other page-specific functions
};
const searchPage = {
    init: function() {
        // Initialization code specific to the home page
        // Attach event listeners, initialize components, etc.
        searchMovies();
    },
    // Other page-specific functions
};


  //--------------------- Event Handling---------------------------------
  document.addEventListener('DOMContentLoaded', function() {
      // Initialize common functionality
      utils.init();


      // Initialize page-specific functionality based on the current page
      /*const currentPage = document.body.id; // Assuming each page has a unique ID
      if (currentPage === 'home') {
          homePage.init();
      } else if (currentPage === 'videos') {
          videosPage.init();
      } else if (currentPage === 'movies') {
          moviesPage.init();
      } else if (currentPage === 'hollywoodm') {
          hollywoodmPage.init();
      } else if (currentPage === 'bollywoodm') {
          bollywoodmPage.init();
      } else if (currentPage === 'nollywoodm') {
          nollywoodmPage.init();
      } else if (currentPage === 'koreanm') {
          koreanmPage.init();
      } else if (currentPage === 'classicm') {
          classicmPage.init();
      } else if (currentPage === 'mzansim') {
          mzansimPage.init();
      } else if (currentPage === 'series') {
          seriesPage.init();
      } else if (currentPage === 'hollywoods') {
          hollywoodsPage.init();
      } else if (currentPage === 'bollywoods') {
          bollywoodsPage.init();
      } else if (currentPage === 'nollywoods') {
          nollywoodsPage.init();
      } else if (currentPage === 'koreans') {
          koreansPage.init();
      } else if (currentPage === 'classics') {
          classicsPage.init();
      } else if (currentPage === 'mzansis') {
          mzansisPage.init();
      } else if (currentPage === 'trending') {
          trendingPage.init();
      } else if (currentPage === 'trendingm') {
          trendingmPage.init();
      } else if (currentPage === 'trendings') {
          trendingsPage.init();
      } else if (currentPage === 'trendingcm') {
          trendingcmPage.init();
      } else if (currentPage === 'trendingcs') {
          trendingcsPage.init();
      } else if (currentPage === 'latest') {
          latestPage.init();
      } else if (currentPage === 'latestm') {
          latestmPage.init();
      } else if (currentPage === 'latests') {
          latestsPage.init();//----------------------------------
      } else if (currentPage === 'profile') {
          profilePage.init();
      } else if (currentPage === 'downloads') {
          downloadsPage.init();
      } else if (currentPage === 'favorites') {
          favoritesPage.init();
      } else if (currentPage === 'recommendations') {
          recommendationsPage.init();
      } else if (currentPage === 'onforum') {
          onforumPage.init();
      } else if (currentPage === 'myforum') {
          myforumPage.init();
      } else if (currentPage === 'articles') {
          articlesPage.init();
      } else if (currentPage === 'trailers') {
          trailersPage.init();
      } else if (currentPage === 'asearch') {
          searchPage.init();
      }*/
      });

// Event listener for hashchange event (URL parameter change)
//window.addEventListener('hashchange', handleParams);
