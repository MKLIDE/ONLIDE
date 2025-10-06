    //Acess filter search by normal searching
    //Get the normal search input
    //search the input via filter search
    
//--------------------------------- search-------------------------
//const moviesPerPage = 15; // Number of movies per page
//let moviesPerSearchPage = 20;
//let currentPageNumber = 1;

const advanceFilterContainer = document.querySelector('.advance-container');
const adsearchResults = document.querySelector('.movie-container');

// Handle user registration
const searchForm = document.getElementById('search-form');
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();

    if($('#nsearch-input').val() !== ''){
      const normalsearchinput = document.getElementById('nsearch-input').value;
      $('.search-model').fadeOut(400);
      $('.specific-switch').fadeOut(400);
      if(document.body.id === 'home'){
        const moviesLocation2 = document.querySelector('.banner-trending-container');
        moviesLocation2.innerHTML = '';
      }else {
        const breadcrumb = document.querySelector('.bread-switch');
        breadcrumb.style.display = 'block';
      }
      const moviesLocation1 = document.querySelector('.movies-gallery-container');
      moviesLocation1.innerHTML = '';
      const moviesLocation3 = document.querySelector('.normalsearchResults');
      moviesLocation3.style.display = 'block';
      displayAdvancedSearch(advanceFilterContainer,normalsearchinput);
      renderFilteredData();
    }
    scrollToTop();
});
/*function rendernsearching() {
    if($('#nsearch-input').val() !== ''){
      const normalsearchinput = document.getElementById('nsearch-input').value;
      $('.search-model').fadeOut(400);
      $('.specific-switch').fadeOut(400);
      if(document.body.id === 'home'){
        const moviesLocation2 = document.querySelector('.banner-trending-container');
        moviesLocation2.innerHTML = '';
      }else {
        const breadcrumb = document.querySelector('.bread-switch');
        breadcrumb.style.display = 'block';
      }
      const moviesLocation1 = document.querySelector('.movies-gallery-container');
      moviesLocation1.innerHTML = '';
      const moviesLocation3 = document.querySelector('.normalsearchResults');
      moviesLocation3.style.display = 'block';
      displayAdvancedSearch(advanceFilterContainer,normalsearchinput);
      renderFilteredData();
    }
    scrollToTop();
  }*/

  //----------------------- Advanced Search ----------------------------

function displayAdvancedSearch(location,normalsearchinputvalue){
    const advanced = document.createElement('div');
    advanced.innerHTML = `
    <div class = "black-box-container movies margin-top-minus-16"  >
      <div class="black-box-container">
  
      <div class=" advanced-search justify-content-center">
      <div class="filter-container">
        <div class="d-flex padding-1">
          <input type="text" id="searchInput" value="${normalsearchinputvalue}" placeholder="Search here...">
        </div>
            <div class="d-flex">
              <select id="type-filter">
                <option value="All">Type</option>
                <option value="movie">Movies</option>
                <option value="hollywoodm">Hollywood Movies</option>
                <option value="koreanm">Korean Movies</option>
                <option value="mzansim">Mzansi Movies</option>
                <option value="nollywoodm">Nollywood Movies</option>
                <option value="classicm">Classic Movies</option>
                <option value="series">Series</option>
                <option value="hollywoods">Hollywood Series</option>
                <option value="koreans">Korean Series</option>
                <option value="mzansis">Mzansi Series</option>
                <option value="nollywoods">Nollywood Series</option>
                <option value="classics">Classic Series</option>
  
                <!-- Add more options as needed -->
              </select>
              <select id="year-filter">
                <option value="All">Years</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
                <option value="2023">2023</option>
                <option value="2022">2022</option>
                <option value="2021">2021</option>
                <option value="2020">2020</option>
                <option value="2019">2019</option>
                <option value="2018">2018</option>
                <option value="2017">2017</option>
                <option value="2016">2016</option>
                <option value="2015">2015</option>
                <!-- Add more options as needed -->
              </select>
          </div>
          <div class="d-flex">
          <select id="genre-filter">
            <option value="All">Genres</option>
            <option value="Action">Action</option>
            <option value="Comedy">Comedy</option>
            <option value="drama">drama</option>
            <option value="thriller">thriller</option>
            <option value="Adventure">Adventure</option>
            <!-- Add more options as needed -->
          </select>
          <select id="country-filter">
            <option value="All">Country</option>
            <option value="usa">USA</option>
            <option value="england">England</option>
            <option value="sa">South Africa</option>
            <option value="spain">Spain</option>
            <option value="korean">Korean</option>
            <option value="naija">Nigeria</option>
            <!-- Add more options as needed -->
          </select>
          </div>
          <div class="d-flex">
          <select id="language-filter">
            <option value="All">Language</option>
            <option value="english">English</option>
            <option value="spanish">Spanish</option>
            <option value="sesotho">Sesotho</option>
            <option value="zulu">Isizulu</option>
            <option value="korean">Korean</option>
            <!-- Add more options as needed -->
          </select>
          <input type="number" id="rating-filter" placeholder="Rating">
          </div>
  
          <div class="filter-buttons-container padding-1">
          <button class="btnreset" id="resetBtn" >Reset</button>
          <button onclick="renderFilteredData()"  id="searchBtn">Search</button>
          </div>
        </div>
      </div>
    </div>
  
    </div>
    `;
    location.appendChild(advanced); 
  }
// Function to render searched movies and series
async function renderFilteredData() {
    const searchInput = document.getElementById("searchInput");
    const typeFilter = document.getElementById('type-filter');
    const yearFilter = document.getElementById('year-filter');
    const genreFilter = document.getElementById('genre-filter');
    const ratingFilter = document.getElementById('rating-filter');
    const countryFilter = document.getElementById('country-filter');
    const langFilter = document.getElementById('language-filter');
    //const searchBtn = document.getElementById('searchBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    
    const searchTerm = searchInput.value.toLowerCase();
    const selectedType = typeFilter.value;
    const selectedLang = langFilter.value;
    const selectedCountry = countryFilter.value;
    const selectedGenre = genreFilter.value;
    const selectedYear = yearFilter.value;
    const selectedRating = ratingFilter.value;
    
    await searchData(adsearchResults, searchTerm, selectedGenre, selectedYear, selectedRating, selectedType, selectedLang, selectedCountry);
    if(success){
      console.log('search is successfull');
    }
    // Event listeners for search and reset buttons
    resetBtn.addEventListener('click', () => {
        searchInput.value = '';
        typeFilter.value = 'Type';
        langFilter.value = 'Language';
        countryFilter.value = 'Coutry';
        genreFilter.value = 'Genre';
        yearFilter.value = 'Year';
        ratingFilter.value = '';

        //renderMoviesAndSeries();
    });
}

// Function to filter and search data
function filterAndSearchData(data, searchTerm, genre, year, rating, selectedType, selectedLang, selectedCountry) {
    return data.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm);
        const matchesGenre = genre ? item.genre.includes(genre) : true;
        const matchesType = selectedType ? item.type.includes(selectedType) : true;
        const matchesLang = selectedLang ? item.language.includes(selectedLang) : true;
        const matchesCountry = selectedCountry ? item.country.includes(selectedCountry) : true;
        const matchesYear = year ? item.year === year : true;
        const matchesRating = rating ? parseInt(item.rating) >= parseInt(rating) : true;

        return (matchesSearch || matchesGenre || matchesYear || matchesRating || matchesType || matchesLang || matchesCountry);
    });
}
// Function to search data
async function searchData(container, searchTerm, genre, year, rating, selectedType, selectedLang, selectedCountry) {
    
      const movies = await getAllData('movies');
      let filteredData = filterAndSearchData(movies, searchTerm, genre, year, rating, selectedType, selectedLang, selectedCountry);
      
      if(filteredData.length === 0){
          const series = await getAllData('series');
          filteredData = filterAndSearchData(series, searchTerm, genre, year, rating, selectedType, selectedLang, selectedCountry);
      }

      if(filteredData){
          filteredData.sort((a, b) => new Date(b.UpdatedAt) - new Date(a.UpdatedAt));
          await renderSearchItems(filteredData,container);
      }
    
}
async function renderSearchItems(filteredData,container){  
    
  container.innerHTML = "";
    if (filteredData.length > 0) {
        const [favorites, wishlist] = await Promise.all([
            getAllFavorites(USER_ID),
            getAllWishlist(USER_ID)
        ]);
        await displaySearchList(currentPageNumber,container,filteredData,favorites, wishlist);
        const paginationContainer = document.getElementById('searchpagination');
        paginationContainer.innerHTML = '';
        await displaySearchPaginationButtons(paginationContainer,favoriteListContainer,filteredData,favorites, wishlist);
    } else {
      const noResults = document.createElement("div");
      noResults.classList.add('noResults');
      noResults.textContent = "No results found.";
      const paginationContainer = document.getElementById('searchpagination');
      paginationContainer.innerHTML = '';
      container.appendChild(noResults);
    }
}

async function displaySearchList(page,moviesLocation,tempStorage,favorites, wishlist) {
    const startIndex = (page - 1) * moviesPerSearchPage;
    const endIndex = startIndex + moviesPerSearchPage;
    const displayedMovies = tempStorage.slice(startIndex, endIndex) || [];
    moviesLocation.innerHTML = ''; // Clear previous favorite list
    for(const movie of displayedMovies){
      await displaySmallCardsData(moviesLocation,movie,null,null,favorites, wishlist);
    } 
  }

  async function displaySearchPaginationButtons(pagenationLocation,moviesLocation,tempStorage,favorites, wishlist) {
    const totalPages = Math.ceil(tempStorage.length/moviesPerSearchPage);
    pagenationLocation.innerHTML = ''; // Clear previous pagination buttons
    for (let i = 1; i <= totalPages; i++) {
      const button = document.createElement('button');
      button.textContent = i;
      button.addEventListener('click', async function() {
        currentPageNumber = i;
        await displaySearchList(currentPageNumber,moviesLocation,tempStorage,favorites, wishlist);
        highlightCurrentPage(pagenationLocation);
        scrollToTop();
      });
      pagenationLocation.appendChild(button);
    }
    highlightCurrentPage(pagenationLocation);
  }

