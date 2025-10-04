const userTab = document.querySelector("[data-userWeather]");
const searchTab = document.querySelector("[data-searchWeather]");
const userContainer = document.querySelector(".weather-container");
const grantAccessContainer = document.querySelector(".grant-location-container");
const searchForm = document.querySelector("[data-searchForm]");
const loadingScreen = document.querySelector(".loading-container");
const userInfoContainer = document.querySelector(".user-info-container");
const errorDiv = document.getElementById("errorDiv");

//initially vairables need?
let currentTab = userTab;
const API = "0e0eb3774cd1db81e0bc4cf16b3a691a";
currentTab.classList.add("current-tab");
getfromSessionStorage();


function switchTab(clickedTab){

    if (clickedTab !== currentTab){
        currentTab.classList.remove("current-tab");
        currentTab = clickedTab;
        currentTab.classList.add("current-tab");
    }

    if (searchForm.classList.contains("hidden")){
        // agr search form active nahi hai to search form ko active karo
        // Show search form
        searchForm.classList.remove("hidden");
        // Hide user info
        userInfoContainer.classList.add("hidden");
        // Hide grant access container
        grantAccessContainer.classList.add("hidden");
        errorDiv.classList.add("hidden");
    }

    else{
        // main pehle search wale tab pe thi ab yourWeather wala tab visible karna hai
        searchForm.classList.add("hidden");
        userInfoContainer.classList.add("hidden");
        errorDiv.classList.add("hidden");
        // ab main yourWeather wale tab mein aa gayi toh weather bhi display krna pdega
        //so let's check local storage first for coordinates, if we have saved them there 
        getfromSessionStorage();
    }
}

userTab.addEventListener("click", () => {
    switchTab(userTab);
})

searchTab.addEventListener("click", () => {
    switchTab(searchTab);
})


function getfromSessionStorage(){
    const localCoordinates = sessionStorage.getItem("user-coordinates");
    if (!localCoordinates){
        //agr local coordinates nahi mile
        grantAccessContainer.classList.remove("hidden");
    }
    else{
        const coordinates = JSON.parse(localCoordinates);
        fetchUserWeatherInfo(coordinates);
    }
}

async function fetchUserWeatherInfo(coordinates){
    const {lat, lon} = coordinates;

    //now hume jab lat, lon fetch karna hai tab hume grantAccessConatiner ko invisible krna hoga 
    //or loading sign ko visible karna hoga

    grantAccessContainer.classList.add("hidden");
    loadingScreen.classList.remove("hidden");
    errorDiv.classList.add("hidden");

    //API call
    try{
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API}&units=metric`);
        const data = await response.json();
        loadingScreen.classList.add("hidden");
        userInfoContainer.classList.remove("hidden");
        errorDiv.classList.add("hidden");
        renderWeatherInfo(data);
    }
    catch (err){
        loadingScreen.classList.add("hidden")
        errorDiv.classList.add("hidden");
        alert(err);
    }
}

function renderWeatherInfo(data){
    const cityName = document.querySelector("[data-cityName]");
    const countryIcon = document.querySelector("[data-countryIcon]");
    const desc= document.querySelector("[data-weatherDesc]");
    const weatherIcon = document.querySelector("[data-weatherIcon]");
    const temp = document.querySelector("[data-temp]");
    const windspeed = document.querySelector("[data-windspeed]");
    const humidity = document.querySelector("[data-humidity]");
    const cloudiness = document.querySelector("[data-cloudiness]");

    cityName.innerText = data?.name;
    countryIcon.src = `https://flagcdn.com/144x108/${data?.sys?.country.toLowerCase()}.png`;
    desc.innerText = data?.weather?.[0]?.description;
    weatherIcon.src = `http://openweathermap.org/img/w/${data?.weather?.[0]?.icon}.png`;
    temp.innerText = `${data?.main?.temp} °C`;
    windspeed.innerText = `${data?.wind?.speed} m/s`;
    humidity.innerText = `${data?.main?.humidity} %`;
    cloudiness.innerText = `${data?.clouds?.all} %`;
}


function getLocation(){
    if(navigator.geolocation){
        grantAccessButton.disabled = true;
        navigator.geolocation.getCurrentPosition(showPosition, handleLocationError);
    }
    else{
        alert("Geolocation is not supported by this browser.");
    }
}

function handleLocationError() {
    grantAccessButton.disabled = false; // re-enable if error
    alert("Unable to retrieve your location.");
}

function showPosition (position) {
    const userCoordinates = {
        lat: position.coords.latitude,
        lon: position.coords.longitude,
    }

    sessionStorage.setItem("user-coordinates", JSON.stringify(userCoordinates));
    fetchUserWeatherInfo(userCoordinates);
}


const grantAccessButton = document.querySelector("[data-grantAccess]");
grantAccessButton.addEventListener("click", getLocation);


//Search function
let searchInput = document.querySelector("[data-searchInput]");
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();

    let cityName = searchInput.value;

    if(cityName === "") return;
    else fetchSearchWeatherInfo(cityName);

});



async function fetchSearchWeatherInfo(city) {
    loadingScreen.classList.remove("hidden");
    userInfoContainer.classList.add("hidden");
    grantAccessContainer.classList.add("hidden");
    errorDiv.classList.add("hidden");

     //API call
    try{
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API}&units=metric`);
        const data = await response.json();
        loadingScreen.classList.add("hidden");

        if (data.cod === "404") {
            // 🛑 City not found
            errorDiv.classList.remove("hidden");
            return;
        }
        else {
        errorDiv.classList.add("hidden");
        userInfoContainer.classList.remove("hidden");
        renderWeatherInfo(data);
        }
    }
    catch (err){
        loadingScreen.classList.add("hidden")
        errorImg.classList.remove("hidden")
    }
}
