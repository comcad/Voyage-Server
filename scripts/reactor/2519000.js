// A door of the ship: once closed no Mr. Alli comes any more
function act() {
    rm.mapMessage(5, "The door to the Pirate Ship has closed.");
    rm.getMap().setMobGen(9300120, false);
}
