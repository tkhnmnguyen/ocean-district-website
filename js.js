const load = document.getElementById("loader");
document.getElementById("button").addEventListener("mouseover", function() {
    load.removeAttribute("hidden");
})
document.getElementById("button").addEventListener("mouseout", function() {
    load.hidden = true;
})