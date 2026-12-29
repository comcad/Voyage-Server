// the opening scene; its "out" goes on to Mushroom Forest Field after 13 seconds
function start(ms) {
    ms.lockUI();
    ["back0", "back1", "light", "pepeKing", "line", "violeta0", "violeta1", "frame", "chat", "out"]
        .forEach(part => ms.showIntro("Effect/Direction2.img/open/" + part));
}
