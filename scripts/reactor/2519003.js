// A door of the ship: once closed no Ginseng Jar comes any more
function act() {
    rm.mapMessage(5, "The door to the Pirate Ship has closed.");
    rm.getMap().setMobGen(9300126, false);
}
