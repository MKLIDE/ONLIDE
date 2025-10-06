/*  ---------------------------------------------------
Template Name: Ashion
Description: Ashion ecommerce template
Author: Colorib
Author URI: https://colorlib.com/
Version: 1.0
Created: Colorib
---------------------------------------------------------  */

'use strict';

(function ($) {

    /*------------------
        Preloader
    --------------------*/
    $(window).on('load', function () {
        $(".loader").fadeOut();
        $("#preloder").delay(200).fadeOut("slow");

        /*------------------
            Product filter
        --------------------*/
        $('.filter__controls li').on('click', function () {
            $('.filter__controls li').removeClass('active');
            $(this).addClass('active');
        });
        if ($('.property__gallery').length > 0) {
            var containerEl = document.querySelector('.property__gallery');
            var mixer = mixitup(containerEl);
        }
    });


    /*------------------
        Background Set
    --------------------*/
    $('.set-bg').each(function () {
        var bg = $(this).data('setbg');
        $(this).css('background-image', 'url(' + bg + ')');
    });
    //advanced Search Switch
    $('.asearch-switch').on('click', function () {
        $('.searchbar-container').fadeIn(400);
    });
    $('.asearch-close-switch').on('click', function () {
        $('.searchbar-container').fadeOut(400, function () {
            $('#searchInput').val('');
            $('#type-filter').val('All');
            $('#year-filter').val('All');
            $('#genre-filter').val('All');
            $('#country-filter').val('All');
            $('#language-filter').val('All');
            $('#rating-filter').val('');
        });
    });

    //Search Switch
    $('.search-switch').on('click', function () {
        $('.search-model').fadeIn(400);
    });

    $('.search-close-switch').on('click', function () {
        $('.search-model').fadeOut(400, function () {
            $('#nsearch-input').val('');
        });
    });
    /*comment Switch
    $('.icon_chat_alt, .icon-click,.comment-switch').on('click', function () {
        $('.comment-section').fadeIn(400);
    });

    /*$('.comment-button').on('click', function () {
        $('.comment-section').fadeOut(400, function () {
            //$('#nsearch-input').val('');
        });
    });*/

    //login Switch
    $('.login-switch').on('click', function () {
        //$('.login-model').fadeIn(400);
        window.location.href = 'login.html';
    });

    $('.login-close-switch').on('click', function () {
        $('.login-model').fadeOut(400, function () {
            $('#login-username').val('');
            $('#login-userpassword').val('');
        });
    });
    //Rister Switch
    $('.register-switch').on('click', function () {
      //  $('.register-model').fadeIn(400);
        window.location.href = 'formsignin.html';
    });

    $('.register-close-switch').on('click', function () {
        $('.register-model').fadeOut(400, function () {
            $('#register-username').val('');
            $('#register-email').val('');
            $('#register-userpassword').val('');
        });
    });

    //Canvas Menu
    $(".canvas__open").on('click', function () {
        $(".offcanvas-menu-wrapper").addClass("active");
        $(".offcanvas-menu-overlay").addClass("active");
    });


    $(".offcanvas-menu-overlay, .offcanvas__close, .offcanvas__close2").on('click', function () {
        $(".offcanvas-menu-wrapper").removeClass("active");
        $(".offcanvas-menu-overlay").removeClass("active");
    });

    /*------------------
		Navigation
	--------------------*/
    $(".header__menu").slicknav({
        prependTo: '#mobile-menu-wrap',
        allowParentLinks: true
    });

    /*------------------
        Accordin Active
    --------------------*/
    $('.collapse').on('shown.bs.collapse', function () {
        $(this).prev().addClass('active');
    });

    $('.collapse').on('hidden.bs.collapse', function () {
        $(this).prev().removeClass('active');
    });

    /*--------------------------
        Banner Slider
    ----------------------------*/
    $(".banner__slider__ads").owlCarousel({
        loop: true,
        margin: 0,
        items: 1,
        dots: true,
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: true
    }).on('change.owl.carousel', function(event) {
        var indexNum = event.item.index + 1;
        //alert(indexNum);
        //addBannerItems(indexNum);

    });
    $(".banner__slider").owlCarousel({
        loop: true,
        margin: 0,
        items: 1,
        dots: true,
        smartSpeed: 3800,
        autoHeight: false,
        autoplay: true
    }).on('change.owl.carousel', function(event) {
        var indexNum = event.item.index + 1;
        //alert(indexNum);
        addBannerItems(indexNum);

    });
    /*------------------
    DATABASE
    -------------------*/
      var bannerArray = [];
      async function createTrendingBannerDB(){
        const [movies, series] = await Promise.all([
            getAllData('movies'),
            getAllData('series')
        ]);

        // Sort by latest update
        series.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        movies.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        if (series && movies) {
            movies.forEach((movie,index) => {
                if(index <= 4){
                  bannerArray.push(movie);
                }
              });
              series.forEach((movie,index) => {
                if(index <= 4){
                  bannerArray.push(movie);
                }
              });

        }
      }

    async function addBannerItems(num) {
        var bSliders = document.querySelectorAll('.item');
        createTrendingBannerDB();
        const cachedURL = await loadMoviePoster(changeImageSize(bannerArray[num].poster,800));
        /*if(typeof cachedURL === 'string'){
          smImg.src = cachedURL;
        }else{
          smImg.src = URL.createObjectURL(cachedURL); 
        }*/
        if(bannerArray.length > 0){
            bSliders[num].innerHTML = `
            <img class="thinAds-image-slider" src="images.jpeg" alt="">
            <a href="specific.html?id=${bannerArray[num].id}&type=${bannerArray[num].type}" class="download-link"  >
            <img class="movie-image-slider" src="${typeof cachedURL === 'string'? cachedURL : URL.createObjectURL(cachedURL)}" alt="">
            <div class="banner__text">
                <div class="movie-label" style="display:flex;justify-content: space-between;">${bannerArray[num].title} [${bannerArray[num].year}]
                <div class="benner__stars">
                <div class="rating">
                    ${renderStars(bannerArray[num].rating)}
                </div>
                <div class="rating-value benner-stars-text-label">(${bannerArray[num].votes})</div>
                </div>
                </div>
            </div></a>
            `; 
          }
    }

    /*--------------------------
        Product Details Slider
    ----------------------------*/
    $(".product__details__pic__slider").owlCarousel({
        loop: false,
        margin: 0,
        items: 1,
        dots: false,
        nav: true,
        navText: ["<i class='arrow_carrot-left'></i>","<i class='arrow_carrot-right'></i>"],
        smartSpeed: 1200,
        autoHeight: false,
        autoplay: false,
        mouseDrag: false,
        startPosition: 'URLHash'
    }).on('changed.owl.carousel', function(event) {
        var indexNum = event.item.index + 1;
        product_thumbs(indexNum);
    });

    function product_thumbs (num) {
        var thumbs = document.querySelectorAll('.product__thumb a');
        thumbs.forEach(function (e) {
            e.classList.remove("active");
            if(e.hash.split("-")[1] == num) {
                e.classList.add("active");
            }
        })
    }


    /*------------------
		Magnific
    --------------------*/
    $('.image-popup').magnificPopup({
        type: 'image'
    });


    $(".nice-scroll").niceScroll({
        cursorborder:"",
        cursorcolor:"#dddddd",
        boxzoom:false,
        cursorwidth: 5,
        background: 'rgba(0, 0, 0, 0.2)',
        cursorborderradius:50,
        horizrailenabled: false
    });

    /*------------------
        CountDown
    --------------------*/
    // For demo preview start
    var today = new Date();
    var dd = String(today.getDate()).padStart(2, '0');
    var mm = String(today.getMonth() + 1).padStart(2, '0'); //January is 0!
    var yyyy = today.getFullYear();

    if(mm == 12) {
        mm = '01';
        yyyy = yyyy + 1;
    } else {
        mm = parseInt(mm) + 1;
        mm = String(mm).padStart(2, '0');
    }
    var timerdate = mm + '/' + dd + '/' + yyyy;
    // For demo preview end


    // Uncomment below and use your date //

    /*var timerdate = "2020/12/30" */

	$("#countdown-time").countdown(timerdate, function(event) {
        $(this).html(event.strftime("<div class='countdown__item'><span>%D</span> <p>Day</p> </div>" + "<div class='countdown__item'><span>%H</span> <p>Hour</p> </div>" + "<div class='countdown__item'><span>%M</span> <p>Min</p> </div>" + "<div class='countdown__item'><span>%S</span> <p>Sec</p> </div>"));
    });

    /*-------------------
		Range Slider
	--------------------- */
	var rangeSlider = $(".price-range"),
    minamount = $("#minamount"),
    maxamount = $("#maxamount"),
    minPrice = rangeSlider.data('min'),
    maxPrice = rangeSlider.data('max');
    rangeSlider.slider({
    range: true,
    min: minPrice,
    max: maxPrice,
    values: [minPrice, maxPrice],
    slide: function (event, ui) {
        minamount.val('$' + ui.values[0]);
        maxamount.val('$' + ui.values[1]);
        }
    });
    minamount.val('$' + rangeSlider.slider("values", 0));
    maxamount.val('$' + rangeSlider.slider("values", 1));

    /*------------------
		Single Product
	--------------------*/
	$('.product__thumb .pt').on('click', function(){
		var imgurl = $(this).data('imgbigurl');
		var bigImg = $('.product__big__img').attr('src');
		if(imgurl != bigImg) {
			$('.product__big__img').attr({src: imgurl});
		}
    });

    /*-------------------
		Quantity change
	--------------------- */
    var proQty = $('.pro-qty');
	proQty.prepend('<span class="dec qtybtn">-</span>');
	proQty.append('<span class="inc qtybtn">+</span>');
	proQty.on('click', '.qtybtn', function () {
		var $button = $(this);
		var oldValue = $button.parent().find('input').val();
		if ($button.hasClass('inc')) {
			var newVal = parseFloat(oldValue) + 1;
		} else {
			// Don't allow decrementing below zero
			if (oldValue > 0) {
				var newVal = parseFloat(oldValue) - 1;
			} else {
				newVal = 0;
			}
		}
		$button.parent().find('input').val(newVal);
    });

    /*-------------------
		Radio Btn
	--------------------- */
    $(".size__btn label").on('click', function () {
        $(".size__btn label").removeClass('active');
        $(this).addClass('active');
    });

})(jQuery);
