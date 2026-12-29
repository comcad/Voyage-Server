// the thorns are cleared; "gasi6" goes on to Castle Wall Edge after 9 seconds
function start(ms) {
    ms.lockUI();
    ["gasi1", "gasi2", "gasi22", "gasi3", "gasi4", "gasi5", "gasi6", "gasi7", "gasi8"]
        .forEach(part => ms.showIntro("Effect/Direction2.img/gasi/" + part));
}
