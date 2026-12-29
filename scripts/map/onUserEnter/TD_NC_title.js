function start(ms) {
    var place = Math.floor(ms.getMapId() / 100) % 10;   // 240070000 is Tera Forest, 240070100 to 240070600 the years of Neo City
    ms.mapEffect("temaD/enter/" + (place == 0 ? "teraForest" : "neoCity" + place));
}
