// The lobby's music player: each record has its music
function act() {
    const songs = ["Bgm08/ForTheGlory", "Bgm11/Aquarium", "Bgm06/WelcomeToTheHell", "Bgm06/FantasticThinking", "Bgm02/EvilEyes", "Bgm10/TheWayGrotesque", "Bgm01/MoonlightShadow"];
    rm.changeMusic(songs[rm.getReactor().getState() - 1]);
}
