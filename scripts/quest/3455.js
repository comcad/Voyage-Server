// The Endangered Lives of Grays (Alien Gray), with a Wave Translator that does not work

const TALK = [
    "You... you're back. My human friend, it's nice to see you again but I really don't have time to chat. Perhaps next time? \r\n#L0# #b(Activate the Wave Translator.)#k",
    "You can ask about Zeno all you want but I don't have anything to say. The seniors are in charge of Zeno, so I don't know anything.(Oh no, my palate is getting accustomed to human food. Everything about me is becoming more and more human.) \r\n#L0# #b(Wave Translator activated)#k",
    "More importantly, what happened to you, my human friend? You're not cooperating with the hypocrites in the Omega Sector, are you?(Even my standards for attractiveness is becoming human too. Agent Marco is probably the most handsome human ever.) \r\n#L0# #b(Wave Translator activated)#k",
    "The Grays do not want to hurt the humans. We want to get closer. Don't you know? (No, forget it! If Prince finds out, he'll be furious!) \r\n#L0# #b(Wave Translator activated)#k",
    "Don't be afraid of our guidance. Grays are on humans' side. We will lead the humans to their glory.(Let's think of more practical things... like washing my chute and drying food... I'm going to get alien's eczema soon.) \r\n#L0# #b(Wave Translator activated )#k"
];
const WAVE_TRANSLATOR = 4031927;

var status = -1;

function start(mode, type, selection) {
    if (mode < 0 || mode == 0 && status < TALK.length) {
        qm.dispose();
        return;
    }
    if (mode == 0) {
        qm.sendOk("Too bad. Well, I guess I'll see you around.");
        qm.dispose();
        return;
    }
    status++;
    if (status < TALK.length) {
        qm.sendSimple(TALK[status]);
    } else if (status == TALK.length) {
        qm.sendYesNo("So... would you like to cooperate with us now?");
    } else {
        if (qm.haveItem(WAVE_TRANSLATOR)) {
            qm.gainItem(WAVE_TRANSLATOR, -1);
            qm.forceStartQuest();
            qm.sendOk("You must have decided to side with the Grays! Here, sign this contract to pledge your loyalty!");
        }
        qm.dispose();
    }
}
