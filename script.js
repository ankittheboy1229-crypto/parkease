// ---------- DATA (sample lots) ----------
// each lot: id, name, locality, lat, lng, twoFree, twoRate, fourFree, fourRate, hours
var lots = [
  { id: 1, name: "Grand Mall Parking", locality: "Shopping District", lat: 31.2262, lng: 75.7708, twoFree: 50, twoRate: 10, fourFree: 50, fourRate: 40, hours: "09:00 - 23:00" },
  { id: 2, name: "Fashion Street Lot", locality: "Shopping District", lat: 31.2275, lng: 75.7735, twoFree: 2, twoRate: 10, fourFree: 1, fourRate: 50, hours: "10:00 - 22:00" },
  { id: 3, name: "Station East Parking", locality: "Railway Station", lat: 31.2215, lng: 75.7690, twoFree: 90, twoRate: 15, fourFree: 4, fourRate: 60, hours: "24 hours" },
  { id: 4, name: "Station Long-Stay Yard", locality: "Railway Station", lat: 31.2200, lng: 75.7665, twoFree: 150, twoRate: 8, fourFree: 90, fourRate: 30, hours: "24 hours" },
  { id: 5, name: "Court Complex Parking", locality: "Court Complex", lat: 31.2300, lng: 75.7780, twoFree: 2, twoRate: 5, fourFree: 0, fourRate: 20, hours: "08:00 - 18:00" },
  { id: 6, name: "Central Market Multi-Level", locality: "Central Market", lat: 31.2240, lng: 75.7750, twoFree: 40, twoRate: 8, fourFree: 5, fourRate: 35, hours: "07:00 - 21:00" },
  { id: 7, name: "Mandi Gate Parking (two-wheelers only)", locality: "Central Market", lat: 31.2250, lng: 75.7770, twoFree: 100, twoRate: 5, fourFree: -1, fourRate: 0, hours: "06:00 - 20:00" },
  { id: 8, name: "Business Tower Basement", locality: "Commercial Business District", lat: 31.2285, lng: 75.7690, twoFree: 50, twoRate: 12, fourFree: 5, fourRate: 70, hours: "07:00 - 22:00" },
  { id: 9, name: "Civil Lines Overflow", locality: "Court Complex", lat: 31.2295, lng: 75.7770, twoFree: 70, twoRate: 5, fourFree: 45, fourRate: 20, hours: "08:00 - 19:00" },
  { id: 10, name: "CBD Open Plaza Lot", locality: "Commercial Business District", lat: 31.2290, lng: 75.7700, twoFree: 60, twoRate: 10, fourFree: 60, fourRate: 45, hours: "08:00 - 23:00" }
];
// fourFree = -1 means the lot does not offer that vehicle type

var localities = ["All localities", "Shopping District", "Railway Station", "Court Complex", "Central Market", "Commercial Business District"];

// ---------- AVAILABILITY STATUS ----------
function statusText(free) {
  if (free < 0) return "<span class='red'>Not offered</span>";
  if (free == 0) return "<span class='red'>Full</span>";
  if (free <= 5) return "<span class='orange'>Limited (" + free + " free)</span>";
  return "<span class='green'>Available (" + free + " free)</span>";
}

// ---------- FIND PARKING ----------
function showLots() {
  var text = document.getElementById("search").value.toLowerCase();
  var place = document.getElementById("locality").value;
  var type = document.getElementById("vehicle").value;
  var output = "";
  var count = 0;

  for (var i = 0; i < lots.length; i++) {
    var l = lots[i];
    if (text != "" && l.name.toLowerCase().indexOf(text) == -1) continue;
    if (place != "All localities" && l.locality != place) continue;
    if (type == "two" && l.twoFree < 0) continue;
    if (type == "four" && l.fourFree < 0) continue;

    count++;
    output += "<div class='box'>";
    output += "<h3>" + l.name + "</h3>";
    output += "<p>" + l.locality + " | Open: " + l.hours + "</p>";
    output += "<p>Two-wheeler: " + statusText(l.twoFree) + " at Rs. " + l.twoRate + "/hr</p>";
    output += "<p>Four-wheeler: " + statusText(l.fourFree) + " at Rs. " + l.fourRate + "/hr</p>";
    output += "<button onclick='saveLot(" + l.id + ")'>Save</button>";
    output += "<button class='cta' onclick='parkHere(" + l.id + ")'>Park here</button>";
    output += "<button onclick='showOnMap(" + l.id + ", true)'>View on map</button>";
    output += "<button onclick='directions(" + l.id + ")'>Get directions</button>";
    output += "</div>";
  }
  if (count == 0) output = "<p>No parking lots match your search.</p>";
  document.getElementById("lotList").innerHTML = output;
}

function getLot(id) {
  for (var i = 0; i < lots.length; i++) {
    if (lots[i].id == id) return lots[i];
  }
}

function directions(id) {
  var l = getLot(id);
  window.open("https://www.google.com/maps/dir/?api=1&destination=" + l.lat + "," + l.lng);
}

// ---------- SAVED PARKING (localStorage) ----------
function saveLot(id) {
  var list = JSON.parse(localStorage.getItem("peSaved") || "[]");
  if (list.indexOf(id) == -1) list.push(id);
  localStorage.setItem("peSaved", JSON.stringify(list));
  showSaved();
}

function removeLot(id) {
  var list = JSON.parse(localStorage.getItem("peSaved") || "[]");
  var newList = [];
  for (var i = 0; i < list.length; i++) {
    if (list[i] != id) newList.push(list[i]);
  }
  localStorage.setItem("peSaved", JSON.stringify(newList));
  showSaved();
}

function showSaved() {
  var list = JSON.parse(localStorage.getItem("peSaved") || "[]");
  var output = "";
  for (var i = 0; i < list.length; i++) {
    var l = getLot(list[i]);
    output += "<div class='box'><b>" + l.name + "</b> (" + l.locality + ") ";
    output += "<button onclick='removeLot(" + l.id + ")'>Remove</button></div>";
  }
  if (output == "") output = "<p>No saved lots yet. Use the Save button on any lot.</p>";
  document.getElementById("savedList").innerHTML = output;
}

// ---------- FEE CALCULATOR ----------
function calculateFee() {
  var id = document.getElementById("calcLot").value;
  var type = document.getElementById("calcType").value;
  var hours = Number(document.getElementById("calcHours").value);
  var l = getLot(id);
  var rate = 0;

  if (hours <= 0 || isNaN(hours)) {
    document.getElementById("calcError").innerHTML = "Enter hours greater than zero.";
    return;
  }
  if (type == "two") {
    if (l.twoFree < 0) { document.getElementById("calcError").innerHTML = "This lot has no two-wheeler parking."; return; }
    rate = l.twoRate;
  } else {
    if (l.fourFree < 0) { document.getElementById("calcError").innerHTML = "This lot has no four-wheeler parking."; return; }
    rate = l.fourRate;
  }
  document.getElementById("calcError").innerHTML = "";

  var total = rate * hours;
  var out = "<p>" + l.name + ": Rs. " + rate + " x " + hours + " hours</p>";
  out += "<h3>Total: Rs. " + total + "</h3>";
  out += "<button class='cta' onclick='pay(" + l.id + "," + total + "," + hours + ")'>Pay Rs. " + total + " (demo)</button>";
  out += "<p>Demo payment only. No real money is used.</p>";
  document.getElementById("calcResult").innerHTML = out;
}

// ---------- PAYMENT AND EXIT PASSWORD ----------
function makePassword() {
  var letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var code = "PE-";
  for (var i = 0; i < 4; i++) {
    code += letters.charAt(Math.floor(Math.random() * letters.length));
  }
  return code;
}

function pay(id, total, hours) {
  var l = getLot(id);
  var code = makePassword();
  var validUntil = new Date().getTime() + hours * 3600000 + 30 * 60000; // paid time + 30 minutes
  var pass = { code: code, lot: l.name, validUntil: validUntil, used: false };

  var list = JSON.parse(localStorage.getItem("pePasses") || "[]");
  list.push(pass);
  localStorage.setItem("pePasses", JSON.stringify(list));

  document.getElementById("passBox").innerHTML =
    "<p>Payment of Rs. " + total + " received (demo) for " + l.name + ".</p>" +
    "<p>Your one-time exit password:</p><p><span class='code'>" + code + "</span></p>" +
    "<p>Valid until " + new Date(validUntil).toLocaleString() + ". It works only once.</p>";
  document.getElementById("exit").scrollIntoView();
}

function checkExit() {
  var code = document.getElementById("exitCode").value.toUpperCase();
  var list = JSON.parse(localStorage.getItem("pePasses") || "[]");
  var msg = document.getElementById("exitMsg");

  for (var i = 0; i < list.length; i++) {
    if (list[i].code == code) {
      if (list[i].used) { msg.innerHTML = "<span class='error'>This password was already used.</span>"; return; }
      if (new Date().getTime() > list[i].validUntil) { msg.innerHTML = "<span class='error'>This password has expired.</span>"; return; }
      list[i].used = true;
      localStorage.setItem("pePasses", JSON.stringify(list));
      msg.innerHTML = "<span class='green'>Password accepted. Gate open. Thank you!</span>";
      return;
    }
  }
  msg.innerHTML = "<span class='error'>Invalid password.</span>";
}

// ---------- MAP ----------
// builds the Google Maps embed address with a marker on the lot
function mapUrl(l) {
  return "https://www.google.com/maps?q=" + l.lat + "," + l.lng + "&z=16&output=embed";
}

function showOnMap(id, scroll) {
  var l = getLot(id);
  document.getElementById("mapLot").value = id;
  document.getElementById("mapName").innerHTML = "Showing: <b>" + l.name + "</b> (" + l.locality + ")";
  document.getElementById("mapFrame").src = mapUrl(l);
  document.getElementById("mapLink").href = "https://www.google.com/maps/search/?api=1&query=" + l.lat + "," + l.lng;
  if (scroll) document.getElementById("map").scrollIntoView();
}

// ---------- MY VEHICLE ----------
function parkHere(id) {
  var l = getLot(id);
  localStorage.setItem("peParked", id);
  showParked();
  document.getElementById("mine").scrollIntoView();
}

function showParked() {
  var id = localStorage.getItem("peParked");
  if (id == null) {
    document.getElementById("parkedInfo").innerHTML = "No parked vehicle saved yet.";
    document.getElementById("mapArea").innerHTML = "";
    return;
  }
  var l = getLot(id);
  document.getElementById("parkedInfo").innerHTML = "Your vehicle is parked at <b>" + l.name + "</b>.";
  // Google Map shown inside an iframe, with a marker on the lot
  document.getElementById("mapArea").innerHTML =
    "<iframe src='" + mapUrl(l) + "'></iframe>" +
    "<button onclick='directions(" + l.id + ")'>Walking directions to my vehicle</button>";
}

function clearParked() {
  localStorage.removeItem("peParked");
  showParked();
}

// ---------- START ----------
// fill the drop-down lists
for (var i = 0; i < localities.length; i++) {
  document.getElementById("locality").innerHTML += "<option>" + localities[i] + "</option>";
}
for (var j = 0; j < lots.length; j++) {
  document.getElementById("calcLot").innerHTML += "<option value='" + lots[j].id + "'>" + lots[j].name + "</option>";
  document.getElementById("mapLot").innerHTML += "<option value='" + lots[j].id + "'>" + lots[j].name + "</option>";
}
showOnMap(lots[0].id, false);
// show the page content
showLots();
showSaved();
showParked();
